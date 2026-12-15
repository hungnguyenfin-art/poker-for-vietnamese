import Foundation

public struct BoardTexture: Equatable {
    public let ranks: [Int]
    public let high: Int
    public let paired: Bool
    public let trips: Bool
    public let maxSuit: Int
    public let maxWin: Int
    public let flushStatus: String
    public let straightComplete: Bool
    public let wet: Int
    public let level: String
    public let broadways: Int
    public let n: Int
}

public enum Board {
    public static func texture(_ board: [Card]) -> BoardTexture {
        let ranks = board.map { $0 >> 2 }.sorted(by: >)
        var sc = [0, 0, 0, 0]; board.forEach { sc[$0 & 3] += 1 }
        let maxSuit = sc.max() ?? 0
        var uniq: [Int] = []; for r in ranks where !uniq.contains(r) { uniq.append(r) }
        let paired = uniq.count < ranks.count
        let trips = ranks.contains { r in ranks.filter { $0 == r }.count >= 3 }
        var maxWin = 0
        var rl = uniq; if uniq.contains(12) { rl.append(-1) }
        for lo in -1...8 { let c = rl.filter { $0 >= lo && $0 <= lo + 4 }.count; maxWin = max(maxWin, c) }
        let n = board.count
        let flushStatus = maxSuit >= 3 ? (n == 3 ? "Monotone (3 lá cùng chất)" : maxSuit >= 4 ? "4 lá cùng chất" : "Có thể đã có Flush") : maxSuit == 2 ? "Two-tone (2 lá cùng chất – có Flush Draw)" : "Rainbow (không cùng chất)"
        var wet = 0
        if maxSuit == 2 { wet += 2 }
        if maxSuit >= 3 { wet += 3 }
        if maxWin >= 3 { wet += 3 } else if maxWin == 2 {
            var close = false
            for i in 0..<uniq.count { for j in (i + 1)..<max(i + 1, uniq.count) where abs(uniq[i] - uniq[j]) <= 2 { close = true } }
            if close { wet += 1 }
        }
        if paired { wet -= 1 }
        let level = wet <= 1 ? "Khô (Dry)" : wet <= 3 ? "Trung tính (Semi-wet)" : "Ướt (Wet)"
        return BoardTexture(ranks: ranks, high: ranks.first ?? 0, paired: paired, trips: trips, maxSuit: maxSuit, maxWin: maxWin, flushStatus: flushStatus, straightComplete: maxWin >= 3, wet: wet, level: level, broadways: ranks.filter { $0 >= 8 }.count, n: n)
    }

    /// Draw của Hero trên flop/turn (port `drawsOf`)
    public static func draws(hero: [Card], board: [Card]) -> [String] {
        var res: [String] = []
        if board.count < 3 || board.count >= 5 { return res }
        let all = hero + board
        let cat = Evaluator.category(Evaluator.eval(all))
        for s in 0..<4 {
            let n = all.filter { $0 & 3 == s }.count, hh = hero.filter { $0 & 3 == s }.count
            if n == 4 && hh > 0 && cat < 5 { res.append(hero.contains { $0 & 3 == s && $0 >> 2 == 12 } ? "Nut flush draw (9 outs)" : "Flush draw (9 outs)") }
            if board.count == 3 && n == 3 && hh == 2 { res.append("Backdoor flush draw") }
        }
        if cat < 4 {
            var rm = 0, bm = 0
            all.forEach { rm |= 1 << ($0 >> 2) }; board.forEach { bm |= 1 << ($0 >> 2) }
            var k = 0
            for r in 0..<13 {
                if rm & (1 << r) != 0 { continue }
                if Evaluator.straightHigh(rm | (1 << r)) >= 0 && Evaluator.straightHigh(bm | (1 << r)) < 0 { k += 1 }
            }
            if k >= 2 { res.append("Open-ended / double gutshot (8 outs)") } else if k == 1 { res.append("Gutshot (4 outs)") }
        }
        return res
    }

    /// Mô tả hand đã thành (port `madeDesc`)
    public static func madeDesc(hero: [Card], board: [Card]) -> String {
        if board.count < 3 { return "Preflop" }
        let cat = Evaluator.category(Evaluator.eval(hero + board))
        let br = board.map { $0 >> 2 }.sorted(by: >), hr = hero.map { $0 >> 2 }
        if cat == 1 {
            var cnt: [Int: Int] = [:]; (hr + br).forEach { cnt[$0, default: 0] += 1 }
            // JS: Object.keys trả các khoá số theo thứ tự tăng dần
            guard let pr = cnt.keys.sorted().first(where: { cnt[$0] == 2 }) else { return Evaluator.categoryNames[cat] }
            let R = { (r: Int) in String(Cards.ranks[r]) }
            if !hr.contains(pr) { return "Board có đôi – Hero chỉ có mậu thầu" }
            if hr[0] == hr[1] { return hr[0] > br[0] ? "Overpair (\(R(pr))\(R(pr)))" : "Pocket pair dưới board (underpair)" }
            if pr == br[0] { return "Top pair (\(R(pr))), kicker \(R(hr.first { $0 != pr } ?? pr))" }
            if br.count > 1 && pr == br[1] { return "Second pair (\(R(pr)))" }
            return "Pair yếu (\(R(pr)))"
        }
        return Evaluator.categoryNames[cat]
    }
}
