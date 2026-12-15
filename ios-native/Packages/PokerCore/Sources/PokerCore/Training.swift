import Foundation

/// Một tình huống preflop trong Range Trainer / Daily Challenge
public struct PreflopScenario: Equatable, Identifiable {
    public var id: String { chart.id + "|" + hand + "|" + cards.map(String.init).joined(separator: ",") }
    public let chart: Chart
    public let hand: String
    public let cards: [Card]
    public let freq: Freq
    public let difficulty: String
}

public enum Trainer {
    /// Port 1:1 `genPre` (thứ tự gọi rng giống Web để Daily Challenge cho cùng bộ đề)
    public static func generate<R: PokerRandom>(_ rng: inout R, grp: String = "all", t: String = "all", st: String = "all") -> PreflopScenario {
        let lib = ChartLibrary.shared
        var pool = lib.charts.filter { (grp == "all" || $0.grp == grp) && (t == "all" || $0.t == t) && (st == "all" || String($0.st) == st) }
        if pool.isEmpty { pool = lib.charts }
        let ch = pool[rng.int(pool.count)]
        let ws: [Double] = Hands.all.map { h in
            let f = ch.freq(h), mx = f.maxValue
            if mx < 0.9 { return 4 }
            if RangeAnalysis.neighborDiff(ch, h) { return 3 }
            return f["fold"] < 1 ? 1 : 0.2
        }
        var x = rng.next() * ws.reduce(0, +)
        var k = 0
        while k < ws.count && x > ws[k] { x -= ws[k]; k += 1 }
        let h = Hands.all[min(k, 168)]
        let a = Array(h)
        let r1 = Cards.rankIndex(a[0])!, r2 = Cards.rankIndex(a[1])!
        let s1 = rng.int(4)
        var s2 = s1
        if a.count == 2 || a[2] == "o" { s2 = (s1 + 1 + rng.int(3)) % 4 }
        let f = ch.freq(h), mx = f.maxValue
        let diff = mx < 0.75 ? "Khó" : RangeAnalysis.neighborDiff(ch, h) ? "Trung bình" : "Dễ"
        return PreflopScenario(chart: ch, hand: h, cards: [r1 * 4 + s1, r2 * 4 + s2], freq: f, difficulty: diff)
    }

    public static func grade(_ sc: PreflopScenario, _ a: String) -> RangeAnalysis.Grade { RangeAnalysis.grade(sc.chart, sc.freq, a) }

    public static func verdict(_ level: String) -> (kind: String, text: String) {
        switch level {
        case "best": return ("ok", "Tối ưu – đúng hành động chính")
        case "mix": return ("mix", "Chấp nhận được – một phần của chiến lược trộn")
        case "low": return ("no", "Tần suất rất thấp – chưa tối ưu")
        default: return ("no", "Không nằm trong chiến lược tham khảo")
        }
    }
}

/// Bài "Luyện đọc range": tô các hand có tần suất ≥ 50%
public struct RangeReadExercise: Equatable {
    public let chart: Chart
    public let target: String
    public let label: String
    public let answer: Set<String>
    public var pick: Set<String> = []
    public var result: Result?

    public struct Result: Equatable { public let hit: Int, miss: Int, extra: Int, score: Int }

    public static func random<R: PokerRandom>(_ rng: inout R) -> RangeReadExercise {
        let lib = ChartLibrary.shared
        let ch = lib.charts[rng.int(lib.charts.count)]
        var target: String, label: String
        if ch.grp == "RFI" { target = ch.options[1]; label = target == "allin" ? "open shove (all-in)" : "open raise" }
        else if ch.st == 12 { target = "call"; label = "call all-in" }
        else if rng.next() < 0.5 { target = ch.options[2]; label = target == "allin" ? "re-raise all-in" : "3-bet" }
        else { target = "cont"; label = "tiếp tục (call hoặc re-raise)" }
        let ans = Set(Hands.all.filter { h in let f = ch.freq(h); return (target == "cont" ? 1 - f["fold"] : f[target]) >= 0.5 })
        return RangeReadExercise(chart: ch, target: target, label: label, answer: ans)
    }

    public var pickedPct: Double { Double(pick.reduce(0) { $0 + Hands.combosCount($1) }) / 1326 * 100 }

    public mutating func submit() -> Result {
        var hit = 0, miss = 0, extra = 0
        for h in Hands.all { let a = answer.contains(h), p = pick.contains(h); if a && p { hit += 1 } else if a { miss += 1 } else if p { extra += 1 } }
        let score = Int((Double(hit) / Double(max(1, hit + miss + extra)) * 100).rounded(.toNearestOrAwayFromZero))
        let r = Result(hit: hit, miss: miss, extra: extra, score: score)
        result = r
        return r
    }

    /// Lỗi chiến lược ghi nhận khi điểm < 70
    public func error(for r: Result) -> String? {
        r.score < 70 ? (r.extra > r.miss ? "Poor Range Construction" : chart.grp == "RFI" ? "Poor Position Awareness" : "Overfold") : nil
    }

    public func feedback(for r: Result) -> String {
        let a = r.score >= 80 ? "Rất tốt – bạn nắm range này khá chắc." : r.score >= 60 ? "Khá – xem lại các ô bỏ sót/thừa ở rìa range." : "Cần ôn lại – mở Range Matrix để xem range đầy đủ."
        let b = r.extra > r.miss ? "Xu hướng: range của bạn quá rộng." : r.miss > r.extra ? "Xu hướng: range của bạn quá chặt." : ""
        return b.isEmpty ? a : a + " " + b
    }
}

/// So sánh hai range (tab "So sánh range")
public struct RangeComparison {
    public let a: Chart, b: Chart
    public let onlyA: [String], onlyB: [String], both: [String]
    public init(_ a: Chart, _ b: Chart) {
        self.a = a; self.b = b
        let ra = RangeAnalysis.rangeOf(a), rb = RangeAnalysis.rangeOf(b)
        let inA = { (h: String) in (ra[h] ?? 0) >= 0.5 }, inB = { (h: String) in (rb[h] ?? 0) >= 0.5 }
        onlyA = Hands.all.filter { inA($0) && !inB($0) }
        onlyB = Hands.all.filter { inB($0) && !inA($0) }
        both = Hands.all.filter { inA($0) && inB($0) }
    }
    public enum Cell { case both, onlyA, onlyB, none }
    public func cell(_ h: String) -> Cell { both.contains(h) ? .both : onlyA.contains(h) ? .onlyA : onlyB.contains(h) ? .onlyB : .none }
    public static func comboPct(_ l: [String]) -> Double { Double(l.reduce(0) { $0 + Hands.combosCount($1) }) / 13.26 }
    public var widthA: Double { Hands.rangePct(RangeAnalysis.rangeOf(a)) }
    public var widthB: Double { Hands.rangePct(RangeAnalysis.rangeOf(b)) }

    public var insights: [String] {
        var L: [String] = []
        if !onlyB.isEmpty {
            let ca = RangeAnalysis.composition(Dictionary(uniqueKeysWithValues: onlyB.map { ($0, 1.0) })).out
            // JS: Object.entries giữ thứ tự chèn (theo thứ tự ma trận) rồi sort ổn định
            var keys: [String] = []
            for h in onlyB { let c = RangeAnalysis.category(of: h); if !keys.contains(c) { keys.append(c) } }
            let top = keys.enumerated().sorted { l, r in (ca[l.element] ?? 0) != (ca[r.element] ?? 0) ? (ca[l.element] ?? 0) > (ca[r.element] ?? 0) : l.offset < r.offset }.prefix(2).map(\.element)
            L.append("Phần B mở rộng thêm chủ yếu là: \(top.joined(separator: ", ")).")
        }
        if a.st != b.st { L.append("Khi stack ngắn đi, range ưu tiên hand có equity all-in cao (pair, Ax) hơn hand cần chơi postflop (suited connector).") }
        if a.t != b.t { L.append("Bàn 8-max bớt một người phía sau so với 9-max ở cùng tên vị trí, nên range rộng hơn một chút.") }
        if a.hero != b.hero && a.grp == b.grp { L.append("Từ \(a.hero) sang \(b.hero): số người phía sau thay đổi là nguyên nhân chính làm range \(widthB > widthA ? "rộng" : "hẹp") hơn.") }
        return L
    }

    public static let presets: [(String, String, String)] = [
        ("9max-40-UTG-rfi", "9max-40-BTN-rfi", "UTG vs BTN"), ("9max-40-UTG-rfi", "8max-40-UTG-rfi", "9-max vs 8-max (UTG)"),
        ("9max-30-CO-rfi", "9max-20-CO-rfi", "30bb vs 20bb (CO)"), ("9max-40-CO-rfi", "9max-25-CO-rfi", "40bb vs 25bb (CO)"),
        ("9max-25-BTN-rfi", "9max-12-BTN-rfi", "Open 25bb vs Shove 12bb"), ("9max-40-BB-vs-UTG", "9max-40-BB-vs-BTN", "BB vs UTG / vs BTN")
    ]
}
