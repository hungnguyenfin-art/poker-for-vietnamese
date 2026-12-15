import Foundation

/// "Range trên board": phân nhóm combo theo độ mạnh và lợi thế range/nuts
public enum BoardRange {
    public struct Pair { public let id: String; public let hero: String; public let heroMode: String; public let vil: String; public let vilMode: String; public let label: String }
    public static let pairs: [Pair] = [
        Pair(id: "btn-bb", hero: "9max-40-BTN-rfi", heroMode: "cont", vil: "9max-40-BB-vs-BTN", vilMode: "call", label: "BTN open vs BB call"),
        Pair(id: "utg-bb", hero: "9max-40-UTG-rfi", heroMode: "cont", vil: "9max-40-BB-vs-UTG", vilMode: "call", label: "UTG open vs BB call"),
        Pair(id: "co-btn", hero: "9max-40-CO-rfi", heroMode: "cont", vil: "9max-40-BTN-vs-CO", vilMode: "call", label: "CO open vs BTN call"),
        Pair(id: "sb-bb", hero: "9max-40-SB-rfi", heroMode: "cont", vil: "9max-40-BB-vs-SB", vilMode: "call", label: "SB open vs BB call"),
        Pair(id: "bb3b-btn", hero: "9max-40-BB-vs-BTN", heroMode: "3bet", vil: "9max-40-BTN-rfi", vilMode: "cont", label: "Pot 3-bet: BB 3-bet vs BTN")
    ]
    public static let presetBoards = ["Ks7d2c", "AsKd7c", "9s8s7d", "QsJsTd", "5c5d2s", "Ts8d3c", "6h5h4c", "AhAd7s"]
    public static let buckets: [(name: String, hex: String)] = [("Nuts / rất mạnh (two pair+)", "#3aa568"), ("Overpair / top pair", "#8bc34a"), ("Pair trung bình / yếu", "#e3b341"), ("Draw mạnh (FD, OESD)", "#5b8def"), ("Gutshot / backdoor", "#8a8fd8"), ("Air (mậu thầu)", "#d9533f")]

    public static func bucket(_ c: [Card], _ board: [Card]) -> Int {
        let cat = Evaluator.category(Evaluator.eval(c + board)), bc = Evaluator.category(Evaluator.eval(board))
        let br = board.map { $0 >> 2 }, hr = c.map { $0 >> 2 }
        if cat >= 3 && cat > bc { return 0 }
        if cat == 2 && bc == 0 { return 0 }
        if cat >= 1 && cat > bc {
            let pr: Int? = hr[0] == hr[1] ? hr[0] : hr.first { br.contains($0) }
            if let pr {
                let unp = br.filter { r in br.filter { $0 == r }.count == 1 }
                let t = unp.isEmpty ? (br.max() ?? 0) : unp.max()!
                return (hr[0] == hr[1] && pr > t) || pr == t ? 1 : 2
            }
        }
        if board.count < 5 {
            let d = Board.draws(hero: c, board: board).joined(separator: " ")
            if d.contains("Flush draw") || d.contains("Open-ended") { return 3 }
            if d.contains("Gutshot") || d.contains("Backdoor") { return 4 }
        }
        return 5
    }

    public struct Split: Equatable { public let b: [Double]; public let total: Double }
    public static func onBoard(_ map: [String: Double], _ board: [Card]) -> Split {
        let dead = Set(board)
        var b = [Double](repeating: 0, count: 6), tot = 0.0
        for h in Hands.all { guard let w = map[h] else { continue }
            for c in Hands.combos(h) where !dead.contains(c[0]) && !dead.contains(c[1]) { b[bucket(c, board)] += w; tot += w } }
        return Split(b: b.map { tot > 0 ? $0 / tot : 0 }, total: tot)
    }

    /// Equity range vs range tới river (Monte Carlo)
    public static func rangeVsRange<R: PokerRandom>(_ hm: [String: Double], _ vm: [String: Double], board: [Card], iterations: Int = 9000, rng: inout R) -> Double? {
        let dead = Set(board)
        let hc = Hands.rangeToCombos(hm, dead: board), vc = Hands.rangeToCombos(vm, dead: board)
        guard !hc.isEmpty, !vc.isEmpty else { return nil }
        func pick(_ arr: [Hands.WeightedCombo]) -> [Card] {
            let tot = arr.reduce(0) { $0 + $1.w }
            var x = rng.next() * tot
            for o in arr { x -= o.w; if x <= 0 { return o.c } }
            return arr[arr.count - 1].c
        }
        var eq = 0.0, n = 0
        var deck0: [Card] = []; for i in 0..<52 where !dead.contains(i) { deck0.append(i) }
        for _ in 0..<iterations {
            let h = pick(hc), v = pick(vc)
            if h[0] == v[0] || h[0] == v[1] || h[1] == v[0] || h[1] == v[1] { continue }
            var bd = board
            let used = Set(h + v)
            while bd.count < 5 { let c = deck0[rng.int(deck0.count)]; if used.contains(c) || bd.contains(c) { continue }; bd.append(c) }
            let a = Evaluator.eval(h + bd), bb = Evaluator.eval(v + bd)
            eq += a > bb ? 1 : a == bb ? 0.5 : 0
            n += 1
        }
        return n > 0 ? eq / Double(n) : nil
    }

    public static func reading(heroName hn: String, vilName vn: String, hero: Split, vil: Split, eq: Double?) -> [String] {
        let nH = hero.b[0], nV = vil.b[0], sH = hero.b[0] + hero.b[1], sV = vil.b[0] + vil.b[1]
        var L: [String] = []
        let ra = eq != nil ? eq! - 0.5 : sH - sV
        L.append(ra > 0.04 ? "\(hn) có lợi thế range (equity/hand mạnh nhiều hơn)." : ra < -0.04 ? "\(vn) có lợi thế range trên board này." : "Hai range khá cân bằng.")
        L.append(nH > nV * 1.3 && nH - nV > 0.02 ? "\(hn) có lợi thế nuts → có thể dùng sizing lớn/polarized." : nV > nH * 1.3 && nV - nH > 0.02 ? "\(vn) có nhiều hand rất mạnh hơn → \(hn) nên thận trọng, check nhiều hơn, tránh bet nhỏ với range rộng." : "Không bên nào có lợi thế nuts rõ ràng.")
        L.append(ra > 0.04 && abs(nH - nV) < 0.03 ? "Lợi thế range nhưng không có lợi thế nuts → chiến lược điển hình: bet nhỏ (25–33%) với tần suất cao." : ra > 0.04 && nH > nV ? "Có cả lợi thế range và nuts → bet thường xuyên, có thể trộn sizing lớn." : ra < -0.04 ? "Thiếu lợi thế range → check nhiều, bet chọn lọc với hand mạnh và draw tốt." : "Chiến lược trộn: tần suất bet trung bình.")
        return L
    }
}
