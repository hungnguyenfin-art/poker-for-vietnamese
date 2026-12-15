import Foundation

/// Hành động trong chart và nhãn/màu dùng chung với Web.
public enum Act {
    public static let order = ["raise", "allin", "call", "3bet", "4bet", "fold"]
    public static func label(_ a: String) -> String {
        switch a {
        case "raise": return "Raise"
        case "call": return "Call"
        case "3bet": return "3-Bet"
        case "4bet": return "4-Bet"
        case "allin": return "All-in"
        case "fold": return "Fold"
        default: return a
        }
    }
    /// Thứ tự vẽ thanh màu trong ô ma trận (cellFill)
    public static let fillOrder = ["allin", "4bet", "3bet", "raise", "call"]
}

/// Tần suất hành động của một hand – giữ thứ tự chèn như object JS.
public struct Freq: Equatable {
    public private(set) var items: [(a: String, v: Double)] = []
    public init() {}
    public init(_ pairs: [(String, Double)]) { for p in pairs { set(p.0, p.1) } }
    public subscript(_ a: String) -> Double { items.first { $0.a == a }?.v ?? 0 }
    public mutating func set(_ a: String, _ v: Double) {
        if let i = items.firstIndex(where: { $0.a == a }) { items[i].v = v } else { items.append((a, v)) }
    }
    public var keys: [String] { items.map(\.a) }
    public var maxValue: Double { items.map(\.v).max() ?? 0 }
    /// topAct: hành động có tần suất lớn nhất (lấy cái xuất hiện trước nếu bằng nhau)
    public var top: String {
        var k = "fold", v = -1.0
        for it in items where it.v > v { v = it.v; k = it.a }
        return k
    }
    /// Sắp xếp giảm dần, ổn định theo thứ tự chèn (giống Array.prototype.sort của JS)
    public var sortedKeys: [String] {
        items.enumerated().sorted { l, r in l.element.v != r.element.v ? l.element.v > r.element.v : l.offset < r.offset }.map(\.element.a)
    }
    public static func == (l: Freq, r: Freq) -> Bool {
        l.items.count == r.items.count && zip(l.items, r.items).allSatisfy { $0.a == $1.a && abs($0.v - $1.v) < 1e-9 }
    }
}

public struct ActionMap: Codable, Hashable {
    public let a: String
    public let f: [Double]
}

public struct Chart: Codable, Identifiable, Hashable {
    public let id: String
    public let t: String
    public let st: Int
    public let grp: String
    public let hero: String
    public let vil: String
    public let name: String
    public let pre: String
    public let why: String
    public let o: Double?
    public let sz: Double?
    public let options: [String]
    public let maps: [ActionMap]

    public var tableLabel: String { t == "9max" ? "9-max" : "8-max" }

    /// Port `chartFreq`
    public func freq(_ h: String) -> Freq {
        guard let i = Hands.index[h] else { return Freq([("fold", 1)]) }
        var out = Freq()
        var rem = 1.0
        for m in maps {
            let f = min(m.f[i], rem)
            if f > 0 { out.set(m.a, f); rem -= f }
        }
        if rem > 0.0001 { out.set("fold", rem) }
        return out
    }

    /// Tổng số combo theo từng action (`chartStats`)
    public func stats() -> [String: Double] {
        var tot: [String: Double] = [:]
        for h in Hands.all { let n = Double(Hands.combosCount(h)); for it in freq(h).items { tot[it.a, default: 0] += it.v * n } }
        return tot
    }
}

public struct EquityTables: Codable {
    public let eqr: [Double]
    public let eqs: [Double]
    public let ordPush: [String]
    public let ordOpen: [String]
    public let ordStrong: [String]
}

struct ChartsFile: Codable { let hands: [String]; let stacks: [Int]; let charts: [Chart] }

/// Kho chart + bảng equity, nạp một lần từ JSON được xuất từ bản Web.
public final class ChartLibrary {
    public static let shared = ChartLibrary()
    public let charts: [Chart]
    public let stacks: [Int]
    public let byId: [String: Chart]
    public let tables: EquityTables
    public let eqr: [String: Double]
    public let eqs: [String: Double]

    init() {
        let cf: ChartsFile = Resources.load("charts")
        charts = cf.charts
        stacks = cf.stacks
        byId = Dictionary(uniqueKeysWithValues: cf.charts.map { ($0.id, $0) })
        tables = Resources.load("equity")
        eqr = Dictionary(uniqueKeysWithValues: zip(Hands.all, tables.eqr))
        eqs = Dictionary(uniqueKeysWithValues: zip(Hands.all, tables.eqs))
        precondition(cf.hands == Hands.all, "Thứ tự hand trong charts.json khác với Hands.all")
    }
    public func chart(_ id: String) -> Chart? { byId[id] }
    public func filter(t: String? = nil, st: Int? = nil, grp: String? = nil, hero: String? = nil) -> [Chart] {
        charts.filter { (t == nil || $0.t == t) && (st == nil || $0.st == st) && (grp == nil || $0.grp == grp) && (hero == nil || $0.hero == hero) }
    }
}

public enum Positions {
    public static let nine = ["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    public static let eight = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    public static func list(_ t: String) -> [String] { t == "8max" ? eight : nine }
}

public enum Stacks {
    public static let all = [40, 30, 25, 20, 12]
    public static func label(_ st: Int) -> String { st == 12 ? "12bb (push/fold)" : "\(st)bb" }
    /// 3-bet ở 25bb trở xuống (trên 12bb) là 3-bet all-in
    public static func isJam(_ st: Int) -> Bool { st <= 25 && st > 12 }
}

public enum Resources {
    public static func load<T: Decodable>(_ name: String) -> T {
        guard let url = Bundle.module.url(forResource: name, withExtension: "json") else { fatalError("Thiếu \(name).json trong PokerCore") }
        do { return try JSONDecoder().decode(T.self, from: Data(contentsOf: url)) }
        catch { fatalError("Không đọc được \(name).json: \(error)") }
    }
}

/// Range mẫu cho Equity Calculator / Hand Analyzer (port `presetRange` + `presetOptions`)
public enum PresetRange {
    public struct Option: Hashable { public let key: String; public let label: String }
    public struct Group: Hashable { public let title: String; public let options: [Option] }

    public static func range(_ key: String) -> [String: Double] {
        if key == "all" { return Dictionary(uniqueKeysWithValues: Hands.all.map { ($0, 1.0) }) }
        let parts = key.split(separator: ":").map(String.init)
        guard parts.count == 2, let ch = ChartLibrary.shared.chart(parts[0]) else { return [:] }
        var m: [String: Double] = [:]
        for h in Hands.all {
            let f = ch.freq(h)
            let v = parts[1] == "cont" ? 1 - f["fold"] : parts[1] == "call" ? f["call"] : f["3bet"] + f["4bet"] + f["allin"]
            if v > 0.001 { m[h] = (v * 100).rounded(.toNearestOrAwayFromZero) / 100 }
        }
        return m
    }

    public static var groups: [Group] {
        var out: [Group] = []
        for t in ["9max", "8max"] {
            for st in Stacks.all {
                var o: [Option] = []
                for c in ChartLibrary.shared.filter(t: t, st: st) {
                    o.append(Option(key: c.id + ":cont", label: "\(c.name) – range tiếp tục"))
                    if c.grp != "RFI" && c.st != 12 {
                        o.append(Option(key: c.id + ":call", label: "\(c.name) – range Call"))
                        o.append(Option(key: c.id + ":raise", label: "\(c.name) – range \(c.grp == "vs3bet" || Stacks.isJam(c.st) ? "All-in" : "3-Bet")"))
                    }
                }
                out.append(Group(title: "\(t == "9max" ? "9-max" : "8-max") · \(st)bb", options: o))
            }
        }
        return out
    }

    public static func label(_ key: String) -> String {
        if key == "all" { return "Mọi hand (100%)" }
        if key == "custom" { return "Tự nhập range…" }
        for g in groups { if let o = g.options.first(where: { $0.key == key }) { return o.label } }
        return key
    }
}
