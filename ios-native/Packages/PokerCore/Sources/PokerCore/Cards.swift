import Foundation

/// Lá bài = số nguyên 0…51: `rank * 4 + suit` (rank 0 = 2 … 12 = A; suit 0 = ♠, 1 = ♥, 2 = ♦, 3 = ♣) – giống engine Web.
public typealias Card = Int

public enum Cards {
    public static let ranks: [Character] = Array("23456789TJQKA")
    /// Thứ tự hàng/cột của ma trận 13×13 (A → 2)
    public static let rk: [Character] = Array("AKQJT98765432")
    public static let suits: [Character] = Array("shdc")
    public static let suitSymbols = ["♠", "♥", "♦", "♣"]

    public static func rankIndex(_ c: Character) -> Int? { ranks.firstIndex(of: c) }

    public static func id(_ text: String) -> Card? {
        var s = text.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("10") { s = "T" + s.dropFirst(2) }
        guard s.count >= 2 else { return nil }
        let chars = Array(s)
        guard let r = rankIndex(Character(chars[0].uppercased())) else { return nil }
        let sc = chars[1]
        var si: Int?
        if let i = suitSymbols.firstIndex(of: String(sc)) { si = i } else { si = suits.firstIndex(of: Character(sc.lowercased())) }
        guard let suit = si else { return nil }
        return r * 4 + suit
    }

    public static func rank(_ c: Card) -> Int { c >> 2 }
    public static func suit(_ c: Card) -> Int { c & 3 }
    public static func str(_ c: Card) -> String { String(ranks[c >> 2]) + String(suits[c & 3]) }
    public static func rankLabel(_ c: Card) -> String { ranks[c >> 2] == "T" ? "10" : String(ranks[c >> 2]) }
    public static func pretty(_ c: Card) -> String { rankLabel(c) + suitSymbols[c & 3] }
    public static func prettyList(_ cs: [Card]) -> String { cs.map(pretty).joined(separator: " ") }

    /// Đọc chuỗi kiểu "AsKd", "A♠ 10♥", bỏ lá trùng.
    public static func parse(_ text: String) -> [Card] {
        var out: [Card] = []
        let chars = Array(text)
        var i = 0
        while i < chars.count {
            var rankStr: String?
            if chars[i] == "1", i + 1 < chars.count, chars[i + 1] == "0" { rankStr = "T"; i += 2 }
            else if "23456789TJQKAtjqka".contains(chars[i]) { rankStr = String(chars[i]).uppercased(); i += 1 }
            else { i += 1; continue }
            while i < chars.count, chars[i] == " " { i += 1 }
            guard let r = rankStr, i < chars.count else { continue }
            if let c = id(r + String(chars[i])) {
                i += 1
                if !out.contains(c) { out.append(c) }
            }
        }
        return out
    }
}
