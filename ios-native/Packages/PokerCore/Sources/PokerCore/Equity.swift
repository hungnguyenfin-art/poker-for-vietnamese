import Foundation

public struct EquityResult: Equatable {
    public var win: Double, tie: Double, lose: Double
    public var n: Int
    public var exact: Bool
    /// Tỷ lệ từng loại hand cuối cùng của Hero (9 nhóm)
    public var cats: [Double]
    public var equity: Double { win + tie / 2 }
    public var villainEquity: Double { lose + tie / 2 }
}

public enum EquityError: Error, Equatable, LocalizedError {
    case duplicateCards, emptyRange
    case message(String)
    public var errorDescription: String? {
        switch self {
        case .duplicateCards: return "Bài trùng nhau giữa Hero, Villain và Board."
        case .emptyRange: return "Range của Villain trống sau khi loại bỏ các lá đã xuất hiện."
        case .message(let m): return m
        }
    }
}

public enum Villain {
    case cards([Card])
    case combos([Hands.WeightedCombo])
}

public enum Equity {
    /// Port của `equityCalc`: liệt kê chính xác khi villain là 1 hand và còn ≤ 2 lá; còn lại Monte Carlo.
    public static func calc<R: PokerRandom>(hero: [Card], villain: Villain, board: [Card], iterations: Int = 30_000, rng: inout R) -> Result<EquityResult, EquityError> {
        let dead = Set(hero + board)
        var combos: [Hands.WeightedCombo]
        switch villain {
        case .cards(let v):
            if v.contains(where: { dead.contains($0) }) { return .failure(.duplicateCards) }
            combos = [Hands.WeightedCombo(c: v, w: 1)]
        case .combos(let list):
            combos = list.filter { !dead.contains($0.c[0]) && !dead.contains($0.c[1]) }
            if combos.isEmpty { return .failure(.emptyRange) }
        }
        let need = 5 - board.count
        var win = 0, tie = 0, lose = 0, n = 0
        var cats = [Int](repeating: 0, count: 9)
        @inline(__always) func run(_ vc: [Card], _ b: [Card]) {
            let hs = Evaluator.eval(hero + b), vs = Evaluator.eval(vc + b)
            cats[Evaluator.category(hs)] += 1
            if hs > vs { win += 1 } else if hs < vs { lose += 1 } else { tie += 1 }
            n += 1
        }
        if combos.count == 1 && need <= 2 {
            let vc = combos[0].c
            var deck: [Card] = []
            for c in 0..<52 where !dead.contains(c) && c != vc[0] && c != vc[1] { deck.append(c) }
            if need == 0 { run(vc, board) }
            else if need == 1 { for x in deck { run(vc, board + [x]) } }
            else { for i in 0..<deck.count { for j in (i + 1)..<deck.count { run(vc, board + [deck[i], deck[j]]) } } }
            let d = Double(n)
            return .success(EquityResult(win: Double(win) / d, tie: Double(tie) / d, lose: Double(lose) / d, n: n, exact: true, cats: cats.map { Double($0) / d }))
        }
        let tot = combos.reduce(0) { $0 + $1.w }
        var cum: [Double] = []; var acc = 0.0
        for o in combos { acc += o.w; cum.append(acc) }
        var deck: [Card] = []
        for c in 0..<52 where !dead.contains(c) { deck.append(c) }
        let L = deck.count
        for _ in 0..<max(1, iterations) {
            let x = rng.next() * tot
            var lo = 0, hi = cum.count - 1
            while lo < hi { let m = (lo + hi) >> 1; if cum[m] < x { lo = m + 1 } else { hi = m } }
            let vc = combos[lo].c
            var b = board
            var k = 0
            while b.count < 5 {
                let idx = k + Int((rng.next() * Double(L - k)).rounded(.down))
                let t = deck[idx]; deck[idx] = deck[k]; deck[k] = t; k += 1
                if t == vc[0] || t == vc[1] { continue }
                b.append(t)
            }
            run(vc, b)
        }
        let d = Double(n)
        return .success(EquityResult(win: Double(win) / d, tie: Double(tie) / d, lose: Double(lose) / d, n: n, exact: false, cats: cats.map { Double($0) / d }))
    }

    public static func calc(hero: [Card], villain: Villain, board: [Card], iterations: Int = 30_000) -> Result<EquityResult, EquityError> {
        var r = SystemRandom()
        return calc(hero: hero, villain: villain, board: board, iterations: iterations, rng: &r)
    }
}
