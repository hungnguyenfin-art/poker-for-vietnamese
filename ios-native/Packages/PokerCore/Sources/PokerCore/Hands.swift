import Foundation

/// Tên loại hand (169 loại) dạng "AA", "AKs", "AKo" – giống bản Web.
public enum Hands {
    /// Ô (i, j) của ma trận: đường chéo = pair, trên phải = suited, dưới trái = offsuit.
    public static func at(_ i: Int, _ j: Int) -> String {
        let a = Cards.rk[i], b = Cards.rk[j]
        if i == j { return String([a, b]) }
        if i < j { return String([a, b]) + "s" }
        return String([b, a]) + "o"
    }
    public static let all: [String] = (0..<13).flatMap { i in (0..<13).map { j in at(i, j) } }
    public static let index: [String: Int] = Dictionary(uniqueKeysWithValues: all.enumerated().map { ($1, $0) })
    public static func cell(of h: String) -> (Int, Int)? { index[h].map { ($0 / 13, $0 % 13) } }

    public static func isPair(_ h: String) -> Bool { h.count == 2 }
    public static func isSuited(_ h: String) -> Bool { h.count == 3 && h.last == "s" }
    public static func isOffsuit(_ h: String) -> Bool { h.count == 3 && h.last == "o" }
    static func ch(_ h: String, _ i: Int) -> Character { Array(h)[i] }

    public static func combosCount(_ h: String) -> Int { isPair(h) ? 6 : isSuited(h) ? 4 : 12 }

    public static func combos(_ h: String) -> [[Card]] {
        let a = Array(h)
        guard a.count >= 2, let r1 = Cards.rankIndex(a[0]), let r2 = Cards.rankIndex(a[1]) else { return [] }
        var out: [[Card]] = []
        for x in 0..<4 { for y in 0..<4 {
            if a.count == 2 { if y > x { out.append([r1 * 4 + x, r2 * 4 + y]) } }
            else if a[2] == "s" { if x == y { out.append([r1 * 4 + x, r2 * 4 + y]) } }
            else if x != y { out.append([r1 * 4 + x, r2 * 4 + y]) }
        } }
        return out
    }

    public static func classOf(_ c1: Card, _ c2: Card) -> String {
        var r1 = c1 >> 2, r2 = c2 >> 2
        if r1 < r2 { swap(&r1, &r2) }
        if r1 == r2 { return String([Cards.ranks[r1], Cards.ranks[r2]]) }
        return String([Cards.ranks[r1], Cards.ranks[r2]]) + ((c1 & 3) == (c2 & 3) ? "s" : "o")
    }

    /// Ký hiệu range: "22+, A2s+, KTs+, ATo+, T9s, A5s-A2s, TT-77, AK, QJs@50"
    public static func parseRange(_ text: String) -> [String: Double] {
        var map: [String: Double] = [:]
        func addNonPair(_ hi: Character, _ lo: Character, _ sfx: String, _ f: Double) {
            guard let h = Cards.rankIndex(hi), let l = Cards.rankIndex(lo), h != l else { return }
            if sfx != "o" { map[String([hi, lo]) + "s"] = f }
            if sfx != "s" { map[String([hi, lo]) + "o"] = f }
        }
        func up(_ s: String) -> String { String(s.prefix(2)).uppercased() + String(s.dropFirst(2)).lowercased() }
        let tokens = text.components(separatedBy: CharacterSet(charactersIn: ", \t\n\r")).filter { !$0.isEmpty }
        for tok0 in tokens {
            var tok = tok0.trimmingCharacters(in: .whitespaces)
            var f = 1.0
            if let at = tok.firstIndex(of: "@") {
                let v = Double(tok[tok.index(after: at)...]) ?? 0
                f = max(0, min(100, v)) / 100
                tok = String(tok[..<at])
            }
            tok = tok.replacingOccurrences(of: "10", with: "T")
            if tok.contains("-") {
                let parts = tok.split(separator: "-", omittingEmptySubsequences: false).map { up(String($0)) }
                guard parts.count >= 2 else { continue }
                let a = Array(parts[0]), b = Array(parts[1])
                guard a.count >= 2, b.count >= 2 else { continue }
                if a.count == 2 && a[0] == a[1] {
                    guard var hi = Cards.rankIndex(a[0]), var lo = Cards.rankIndex(b[0]) else { continue }
                    if hi < lo { swap(&hi, &lo) }
                    for r in lo...hi { map[String([Cards.ranks[r], Cards.ranks[r]])] = f }
                } else {
                    let top = a[0], sfx = String(a.dropFirst(2))
                    guard var k1 = Cards.rankIndex(a[1]), var k2 = Cards.rankIndex(b[1]) else { continue }
                    if k1 < k2 { swap(&k1, &k2) }
                    for k in k2...k1 { addNonPair(top, Cards.ranks[k], sfx, f) }
                }
                continue
            }
            let plus = tok.hasSuffix("+")
            if plus { tok = String(tok.dropLast()) }
            tok = up(tok)
            let t = Array(tok)
            if t.count < 2 { continue }
            if t[0] == t[1] {
                guard let r = Cards.rankIndex(t[0]) else { continue }
                if plus { for x in r..<13 { map[String([Cards.ranks[x], Cards.ranks[x]])] = f } }
                else { map[tok] = f }
                continue
            }
            var hi = t[0], lo = t[1]
            guard let hiI = Cards.rankIndex(hi), let loI = Cards.rankIndex(lo) else { continue }
            if hiI < loI { swap(&hi, &lo) }
            let sfx = String(t.dropFirst(2))
            if plus {
                let a = Cards.rankIndex(lo)!, b = Cards.rankIndex(hi)!
                if a < b { for k in a..<b { addNonPair(hi, Cards.ranks[k], sfx, f) } }
            } else { addNonPair(hi, lo, sfx, f) }
        }
        return map
    }

    public struct WeightedCombo: Hashable { public let c: [Card]; public let w: Double }

    /// Duyệt theo thứ tự ma trận để kết quả ổn định.
    public static func rangeToCombos(_ map: [String: Double], dead: [Card] = []) -> [WeightedCombo] {
        let d = Set(dead)
        var out: [WeightedCombo] = []
        for h in all {
            guard let w = map[h], w > 0 else { continue }
            for c in combos(h) where !d.contains(c[0]) && !d.contains(c[1]) { out.append(WeightedCombo(c: c, w: w)) }
        }
        return out
    }

    /// % số combo (có trọng số) trên 1.326
    public static func rangePct(_ map: [String: Double]) -> Double {
        var s = 0.0
        for h in all { if let v = map[h] { s += Double(combosCount(h)) * v } }
        return s / 1326 * 100
    }

    public static func rangeToText(_ map: [String: Double]) -> String {
        all.compactMap { h in
            guard let f = map[h], f > 0 else { return nil }
            return f >= 0.999 ? h : "\(h)@\(Int((f * 100).rounded()))"
        }.joined(separator: ", ")
    }
}
