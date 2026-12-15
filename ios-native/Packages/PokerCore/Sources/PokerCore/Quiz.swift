import Foundation

public struct QuizQuestion: Codable, Hashable {
    public let lv: String      // easy | medium | hard
    public let tag: String     // combo | range | potodds
    public let err: String
    public let q: String
    public let o: [String]
    public let a: Int
    public let e: String
}

public enum QuizBank {
    public static let all: [QuizQuestion] = Resources.load("quiz")
    public static let levels: [(id: String, name: String)] = [("easy", "Easy"), ("medium", "Intermediate"), ("hard", "Advanced"), ("mix", "Tổng hợp")]
    public static func topics(_ lv: String) -> [String] {
        switch lv {
        case "easy": return ["Hand Ranking", "Pot Odds & Outs", "Position", "Basic EV"]
        case "medium": return ["Range & Combo", "C-Bet", "3-Bet", "Board Texture", "Bluff"]
        case "hard": return ["Mixed Strategy", "Indifference", "Range Construction", "Polarization", "Bluff Catching & River", "Exploitability"]
        default: return ["Trộn ngẫu nhiên mọi cấp độ"]
        }
    }
    /// Chọn 10 câu: ưu tiên câu chưa gặp trong 40 câu gần nhất
    public static func startRun<R: PokerRandom>(level: String, seen: [Int], rng: inout R) -> [Int] {
        let pool = all.indices.filter { level == "mix" || all[$0].lv == level }
        let recent = Set(seen.suffix(40))
        let fresh = shuffled(pool.filter { !recent.contains($0) }, &rng), old = shuffled(pool.filter { recent.contains($0) }, &rng)
        return Array((fresh + old).prefix(10))
    }
    public static func assessment(_ p: Double) -> String {
        p >= 0.9 ? "Xuất sắc – sẵn sàng lên cấp độ tiếp theo" : p >= 0.7 ? "Tốt – nắm vững phần lớn kiến thức" : p >= 0.5 ? "Trung bình – nên ôn lại các bài liên quan" : "Cần củng cố – học lại GTO Academy trước"
    }
}

/// Câu hỏi trắc nghiệm dạng chuỗi (Daily Challenge, luyện pot odds)
public struct NumQuestion: Equatable {
    public let q: String
    public let o: [String]
    public let a: String
    public let e: String
    public let tag: String
    public let err: String
}

public enum DailyItem: Equatable {
    case preflop(PreflopScenario)
    case question(NumQuestion, category: String)
}

public enum Daily {
    public static func seed(for date: String) -> UInt32 { hashStr("pgt-" + date) }

    /// Port 1:1 `genDaily(date)`: 5 preflop + 5 câu kiến thức + 5 câu combo
    public static func generate(date: String) -> [DailyItem] {
        var rng = Mulberry32(seed: seed(for: date))
        var items: [DailyItem] = []
        for g in ["RFI", "vsOpen", "vs3bet", "RFI", "vsOpen"] { items.append(.preflop(Trainer.generate(&rng, grp: g))) }
        for q in shuffled(QuizBank.all, &rng).prefix(5) {
            items.append(.question(NumQuestion(q: q.q, o: q.o, a: q.o[q.a], e: q.e, tag: q.tag, err: q.err), category: "Kiến thức range"))
        }
        for k in ["cb1", "cb2", "cb3", "cb2", "cb3"] { items.append(.question(comboQuestion(&rng, k), category: "Combo & % range")) }
        return items
    }

    public static func comboQuestion<R: PokerRandom>(_ rng: inout R, _ kind: String) -> NumQuestion {
        let r13 = Array("AKQJT98765432")
        let err = "Poor Range Construction"
        func uniq(_ a: [Int], _ x: Int) -> [String] {
            var o: [String] = []
            for v in a.map(String.init) where !o.contains(v) { o.append(v) }
            var k = 1
            while o.count < 4 {
                let v = x + k * (k % 2 == 1 ? 1 : -1) * 2
                let s = String(v)
                if !o.contains(s) && v > 0 { o.append(s) }
                k += 1
            }
            return Array(o.prefix(4))
        }
        if kind == "cb1" {
            let h = rng.pick(Hands.all), n = Hands.combosCount(h)
            return NumQuestion(q: "Hand \(h) có bao nhiêu combo?", o: shuffled(["4", "6", "12", "16"], &rng), a: String(n),
                               e: Hands.isPair(h) ? "Pocket pair: 4 lá chọn 2 = 6 combo." : Hands.isSuited(h) ? "Suited: một combo mỗi chất = 4 combo." : "Offsuit: 4 × 3 = 12 combo.", tag: "combo", err: err)
        }
        if kind == "cb2" {
            let v = rng.int(4)
            let x = rng.pick(["A", "K", "Q", "J"])
            let yi = r13.firstIndex(of: Character(x))! + 1 + rng.int(3)
            let y = String(r13[yi])
            let sx = rng.pick(["♠", "♥", "♦", "♣"])
            if v == 0 { return NumQuestion(q: "Bạn cầm \(x)\(sx). Đối thủ còn bao nhiêu combo \(x)\(x)?", o: shuffled(["6", "3", "1", "4"], &rng), a: "3", e: "Còn 3 lá \(x) → chọn 2 = 3 combo.", tag: "combo", err: err) }
            if v == 1 { return NumQuestion(q: "Bạn cầm \(x)\(sx). Đối thủ còn bao nhiêu combo \(x)\(y) (cả suited và offsuit)?", o: shuffled(["16", "12", "9", "8"], &rng), a: "12", e: "3 lá \(x) còn lại × 4 lá \(y) = 12 combo.", tag: "combo", err: err) }
            if v == 2 { return NumQuestion(q: "Bạn cầm \(x)\(sx). Đối thủ còn bao nhiêu combo \(x)\(y)s?", o: shuffled(["4", "3", "2", "1"], &rng), a: "3", e: "Chất \(sx) của \(x) đã bị bạn giữ → còn 3 chất = 3 combo.", tag: "combo", err: err) }
            return NumQuestion(q: "Board có một lá \(y), bạn cầm \(x)\(sx). Đối thủ còn bao nhiêu combo \(x)\(y)?", o: shuffled(["16", "12", "9", "6"], &rng), a: "9", e: "3 lá \(x) × 3 lá \(y) = 9 combo.", tag: "combo", err: err)
        }
        let p = rng.pick(["77", "88", "99", "TT", "JJ"]), a = rng.pick(["ATs", "AJs", "AQs"]), o = rng.pick(["AJo", "AQo", "AKo"])
        let kq = rng.next() < 0.5
        let notation = "\(p)+, \(a)+, \(o)+\(kq ? ", KQs" : "")"
        let map = Hands.parseRange(notation)
        let n = Int(map.reduce(0.0) { $0 + Double(Hands.combosCount($1.key)) * $1.value }.rounded())
        let asPct = rng.next() < 0.4
        if asPct {
            let base = Double(n) / 13.26
            let v = VN.num(base, 1) + "%"
            let alt = [base * 0.75, base * 1.3, base * 1.6].map { VN.num($0, 1) + "%" }
            return NumQuestion(q: "Range \(notation) chiếm khoảng bao nhiêu % tổng số combo?", o: shuffled([v] + alt, &rng), a: v, e: "\(n) combo ÷ 1.326 ≈ \(v).", tag: "combo", err: err)
        }
        let pairs = map.keys.filter { $0.count == 2 }.count, suited = map.keys.filter { Hands.isSuited($0) }.count, off = map.keys.filter { Hands.isOffsuit($0) }.count
        return NumQuestion(q: "Range \(notation) có bao nhiêu combo?", o: shuffled(uniq([n, n - 12, n + 8, n + 16], n), &rng), a: String(n),
                           e: "Pair: \(pairs) × 6; suited: \(suited) × 4; offsuit: \(off) × 12 → \(n) combo.", tag: "combo", err: err)
    }
}
