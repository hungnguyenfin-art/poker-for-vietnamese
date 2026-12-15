import Foundation

public struct ChampionRow: Codable, Hashable, Identifiable {
    public var id: String { "\(c)|\(d)|\(n)|\(w)" }
    public let c: String, d: String, n: String
    /// buy-in & tiền thưởng: nghìn ₫
    public let b: Double
    public let w: String, cc: String
    public let pz: Double, pool: Double, gtd: Double
    public let e: Int
    public let url: String, series: String
    public var isBig: Bool { b >= 5500 || pool >= 1e6 || gtd >= 1e6 || pz >= 300_000 || e >= 500 || n.range(of: "MAIN EVENT", options: .caseInsensitive) != nil }
}

public struct ChampionNews: Codable, Hashable, Identifiable { public var id: String { url + t }; public let c: String, d: String, t: String, url: String }

public final class ChampionData {
    public static let shared = ChampionData()
    struct File: Codable { let checked: String; let rows: [ChampionRow]; let news: [ChampionNews] }
    public let checked: String
    public let rows: [ChampionRow]
    public let news: [ChampionNews]
    init() {
        let f: File = Resources.load("champions")
        checked = f.checked
        rows = f.rows.enumerated().sorted { l, r in l.element.d != r.element.d ? l.element.d > r.element.d : l.offset < r.offset }.map(\.element)
        news = f.news.enumerated().sorted { l, r in l.element.d != r.element.d ? l.element.d > r.element.d : l.offset < r.offset }.map(\.element)
    }

    public static func key(_ w: String) -> String {
        w.precomposedStringWithCanonicalMapping.uppercased().components(separatedBy: .whitespaces).filter { !$0.isEmpty }.joined(separator: " ")
    }

    public func filter(club: String, bigOnly: Bool, query: String) -> [ChampionRow] {
        let q = query.trimmingCharacters(in: .whitespaces).uppercased()
        return rows.filter { (club == "all" || $0.c == club) && (!bigOnly || $0.isBig) && (q.isEmpty || Self.key($0.w).contains(q) || $0.n.uppercased().contains(q)) }
    }

    public struct PlayerStat: Identifiable, Hashable { public var id: String { key }; public let key: String; public let name: String; public var titles: Int; public var prize: Double; public var clubs: [String]; public var last: String }
    public static func stats(_ rows: [ChampionRow]) -> [PlayerStat] {
        var by: [String: PlayerStat] = [:], order: [String] = []
        for r in rows {
            let k = key(r.w)
            if by[k] == nil { by[k] = PlayerStat(key: k, name: r.w, titles: 0, prize: 0, clubs: [], last: ""); order.append(k) }
            by[k]!.titles += 1; by[k]!.prize += r.pz
            if !by[k]!.clubs.contains(r.c) { by[k]!.clubs.append(r.c) }
            if r.d > by[k]!.last { by[k]!.last = r.d }
        }
        let list: [PlayerStat] = order.map { by[$0]! }
        let idx: [Int] = Array(list.indices)
        let sorted: [Int] = idx.sorted { (l: Int, r: Int) -> Bool in
            let a = list[l], b = list[r]
            if a.titles != b.titles { return a.titles > b.titles }
            if a.prize != b.prize { return a.prize > b.prize }
            return l < r
        }
        return sorted.map { list[$0] }
    }

    /// nghìn ₫ → "2.9B", "49.5M", "854K" (`chMoney`)
    public static func money(_ k: Double) -> String {
        if k == 0 { return "—" }
        if k >= 1e6 {
            let v = k / 1e6
            var s = k.truncatingRemainder(dividingBy: 1e6) != 0 ? String(format: "%.2f", v) : String(format: "%.0f", v)
            if s.contains(".") { while s.hasSuffix("0") { s.removeLast() }; if s.hasSuffix(".") { s.removeLast() } }
            return s + "B"
        }
        if k >= 1000 { var s = String(format: "%.1f", k / 1000); if s.hasSuffix(".0") { s.removeLast(2) }; return s + "M" }
        return VN.js(k) + "K"
    }
}
