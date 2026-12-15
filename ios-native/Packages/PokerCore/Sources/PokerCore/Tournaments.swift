import Foundation

public struct Club: Codable, Hashable, Identifiable {
    public let id: String, name: String, short: String, addr: String, phone: String, hours: String, web: String, fb: String, map: String
    public let notes: [String]
    public var host: String { web.replacingOccurrences(of: "https://", with: "").components(separatedBy: "/").first ?? web }
}

public struct TourExtra: Codable, Hashable {
    public let done: Bool
    public let stack: String, pl: String, lv: String
    public let mins: Int
    public let url: String, avg: String, pp: String, nb: String
}

/// Một giải trong lịch ngày: giờ, số event, tên, buy-in (triệu ₫), GTD, đóng đăng ký
public struct TourRow: Codable, Hashable {
    public let t: String, no: String, n: String
    public let b: Double
    public let g: String, lr: String
    public let x: TourExtra?
    public var isSatellite: Bool { no.isEmpty }
    public var regClose: String { lr.isEmpty ? "—" : (lr.components(separatedBy: "·").last ?? lr).trimmingCharacters(in: .whitespaces) }
    public var regCloseLevel: Int? {
        guard lr.hasPrefix("L") else { return nil }
        return Int(lr.dropFirst().prefix { $0.isNumber })
    }
}

public struct FestEvent: Codable, Hashable { public let d: String, n: String, fl: String; public let b: Double; public let g: String }

public struct Festival: Codable, Hashable, Identifiable {
    public let id: String, club: String, name: String, from: String, to: String, gtd: String, src: String
    public let ev: [FestEvent]
    public let days: [String: [TourRow]]?
    public let sharesClubDays: Bool
}

public struct WeeklySchedule: Codable, Hashable {
    public struct Row: Codable, Hashable { public let t: String, n: String, d: String; public let b: Double; public let g: String }
    public let club: String, title: String, src: String, week: String
    public let rows: [Row]
}

public struct Snapshot: Codable, Hashable { public let date: String; public let at: String }

public final class TournamentData {
    public static let shared = TournamentData()
    struct File: Codable { let checked: String; let clubs: [Club]; let days: [String: [String: [TourRow]]]; let snap: [String: Snapshot]; let weekly: [WeeklySchedule]; let fest: [Festival] }
    public let checked: String
    public let clubs: [Club]
    public let days: [String: [String: [TourRow]]]
    public let snap: [String: Snapshot]
    public let weekly: [WeeklySchedule]
    public let festivals: [Festival]
    init() {
        let f: File = Resources.load("tournaments")
        checked = f.checked; clubs = f.clubs; days = f.days; snap = f.snap; weekly = f.weekly; festivals = f.fest
    }
    public func club(_ id: String) -> Club? { clubs.first { $0.id == id } }

    public func days(of f: Festival) -> [String: [TourRow]] { f.sharesClubDays ? (days[f.club] ?? [:]) : (f.days ?? [:]) }

    public struct Item: Hashable, Identifiable { public let club: String; public let row: TourRow; public let idx: Int; public var id: String { "\(club)-\(idx)-\(row.t)-\(row.n)" } }

    /// Tất cả giải trong một ngày, sắp theo giờ (`hnRowsOn`)
    public func rows(on date: String) -> [Item] {
        var out: [Item] = []
        var k = 0
        for c in clubs {
            for r in days[c.id]?[date] ?? [] { out.append(Item(club: c.id, row: r, idx: k)); k += 1 }
            for f in festivals where f.club == c.id && !f.sharesClubDays { for r in f.days?[date] ?? [] { out.append(Item(club: c.id, row: r, idx: k)); k += 1 } }
        }
        return out.enumerated().sorted { l, r in
            let a = Tourney.minutes(l.element.row.t) ?? -1, b = Tourney.minutes(r.element.row.t) ?? -1
            return a != b ? a < b : l.offset < r.offset
        }.map(\.element)
    }

    /// Ngày có lịch gần nhất từ hôm nay trở đi
    public func liveDate(today: String) -> String? {
        if !rows(on: today).isEmpty { return today }
        var all = Set<String>()
        days.values.forEach { $0.keys.forEach { all.insert($0) } }
        festivals.forEach { f in f.days?.keys.forEach { all.insert($0) } }
        return all.sorted().first { $0 > today }
    }
}

public enum Tourney {
    public static func minutes(_ t: String) -> Int? {
        guard let r = t.range(of: #"(\d{1,2}):(\d{2})"#, options: .regularExpression) else { return nil }
        let p = t[r].split(separator: ":")
        return Int(p[0])! * 60 + Int(p[1])!
    }
    public enum State: String { case done, up, run }
    /// Trạng thái giải (`hnState`)
    public static func state(_ r: TourRow, isToday: Bool, nowMinutes nm: Int) -> (State, String) {
        if r.x?.done == true { return (.done, "Đã kết thúc") }
        if !isToday { return (.up, "Sắp diễn ra") }
        guard let st = minutes(r.t) else { return (.run, "Trong ngày") }
        var lrEnd = minutes(r.lr)
        if let lr = lrEnd, lr < st { lrEnd = lr + 1440 }
        if nm < st { return (.up, "Sắp diễn ra") }
        if let e = lrEnd, nm >= e { return (.done, "Đã đóng đăng ký") }
        return (.run, "Đang chạy")
    }
    public enum FestStatus { case upcoming, live, ended }
    public static func status(_ f: Festival, today: String) -> FestStatus { today < f.from ? .upcoming : today > f.to ? .ended : .live }
    public static func daysUntil(_ from: String, today: String) -> Int {
        let fmt = DateFormatter(); fmt.calendar = Calendar(identifier: .gregorian); fmt.locale = Locale(identifier: "en_US_POSIX"); fmt.timeZone = TimeZone(identifier: "UTC"); fmt.dateFormat = "yyyy-MM-dd"
        guard let a = fmt.date(from: from), let b = fmt.date(from: today) else { return 0 }
        return Int((a.timeIntervalSince(b) / 86400).rounded())
    }
    /// "2026-12-02" → "02/12/2026"
    public static func vnDate(_ s: String) -> String { s.split(separator: "-").reversed().joined(separator: "/") }
    public static func weekday(_ s: String) -> Int {
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC")!
        let p = s.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3, let d = cal.date(from: DateComponents(year: p[0], month: p[1], day: p[2])) else { return 0 }
        return cal.component(.weekday, from: d) - 1 // 0 = Chủ nhật
    }
    public static let weekdayShort = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]
    public static let weekdayLong = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]

    /// Buy-in triệu ₫ → "13.2M" / "854K" (`hnK`)
    public static func buyInShort(_ m: Double) -> String {
        if m >= 1 { var s = VN.js((m * 1000).rounded() / 1000); if s.contains(".") { while s.hasSuffix("0") { s.removeLast() }; if s.hasSuffix(".") { s.removeLast() } }; return s + "M" }
        return "\(Int((m * 1000).rounded()))K"
    }
    /// "1.234.000 ₫" kiểu en-US: "1,234,000 ₫" (`hnBi`)
    public static func buyInFull(_ m: Double) -> String { VN.enInt((m * 1e6).rounded()) + " ₫" }
    /// "16B" → "16 tỷ", "800M" → "800 triệu" (`hnGtd`)
    public static func gtdLong(_ g: String) -> String {
        if g.range(of: #"^[\d.]+B$"#, options: .regularExpression) != nil { return g.dropLast().replacingOccurrences(of: ".", with: ",") + " tỷ" }
        if g.range(of: #"^[\d.]+M$"#, options: .regularExpression) != nil { return g.dropLast().replacingOccurrences(of: ".", with: ",") + " triệu" }
        return g
    }
    public static func isHighlight(_ r: TourRow) -> Bool {
        !r.no.isEmpty && (r.n.contains("Main Event") || r.n.range(of: #"Final(?!e)"#, options: .regularExpression) != nil)
    }
    /// Link Google Calendar cho cả festival
    public static func calendarURL(_ f: Festival, club: Club) -> URL? {
        let fmt = DateFormatter(); fmt.locale = Locale(identifier: "en_US_POSIX"); fmt.timeZone = TimeZone(identifier: "UTC"); fmt.dateFormat = "yyyy-MM-dd"
        guard let to = fmt.date(from: f.to) else { return nil }
        let end = fmt.string(from: to.addingTimeInterval(86400)).replacingOccurrences(of: "-", with: "")
        var c = URLComponents(string: "https://calendar.google.com/calendar/render")!
        c.queryItems = [URLQueryItem(name: "action", value: "TEMPLATE"), URLQueryItem(name: "text", value: f.name + " – " + club.name),
                        URLQueryItem(name: "dates", value: f.from.replacingOccurrences(of: "-", with: "") + "/" + end), URLQueryItem(name: "location", value: club.addr),
                        URLQueryItem(name: "details", value: (f.gtd.isEmpty ? "" : f.gtd + "\n") + "Nguồn: " + f.src)]
        return c.url
    }
}
