import Foundation

/// Tiến độ học – cùng cấu trúc JSON với `S` của bản Web (localStorage `poker-gto-trainer-v1`),
/// nên có thể nhập/xuất dữ liệu qua lại giữa Web và iOS.
public struct UserProgress: Codable, Equatable {
    public struct ErrorEntry: Codable, Equatable { public var t: Double; public var cat: String; public var mod: String }
    public struct DailyRecord: Codable, Equatable { public var score: Double; public var correct: Double; public var total: Double; public var time: Double; public var at: Double
        public init(score: Double, correct: Double, total: Double, time: Double, at: Double) { self.score = score; self.correct = correct; self.total = total; self.time = time; self.at = at } }
    public struct HN: Codable, Equatable { public var saved: [String: Double] = [:]; public var notes: [String: String] = [:]; public init() {} }

    public var name = "Người chơi"
    public var xp = 0.0
    public var lessons: [String: Double] = [:]
    public var answered = 0.0
    public var correct = 0.0
    public var mods: [String: [String: Double]] = [:]
    public var errors: [ErrorEntry] = []
    public var dec: [Double] = []
    public var days: [String: [String: Double]] = [:]
    public var ach: [String: Double] = [:]
    public var daily: [String: DailyRecord] = [:]
    public var qSeen: [Double] = []
    public var range: [Double] = []
    public var tags: [String: Double] = [:]
    public var bonus: [String: Double] = [:]
    public var two = false
    public var maxStreak = 0.0
    public var hn = HN()
    public var lang: String? = "vi"

    public init() {}

    enum K: String, CodingKey { case name, xp, lessons, answered, correct, mods, errors, dec, days, ach, daily, qSeen, range, tags, bonus, two, maxStreak, hn, lang }
    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: K.self)
        func v<T: Decodable>(_ k: K, _ d: T) -> T { (try? c.decodeIfPresent(T.self, forKey: k)) ?? d }
        name = v(.name, "Người chơi"); xp = v(.xp, 0); lessons = v(.lessons, [:]); answered = v(.answered, 0); correct = v(.correct, 0)
        mods = v(.mods, [:]); errors = v(.errors, []); dec = v(.dec, []); days = v(.days, [:]); ach = v(.ach, [:]); daily = v(.daily, [:])
        qSeen = v(.qSeen, []); range = v(.range, []); tags = v(.tags, [:]); bonus = v(.bonus, [:]); two = v(.two, false); maxStreak = v(.maxStreak, 0)
        hn = v(.hn, HN()); lang = v(.lang, "vi")
    }

    // MARK: ngày

    public static func key(_ d: Date, calendar: Calendar = .current) -> String {
        let c = calendar.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
    public func dayStat(_ k: String) -> [String: Double] { days[k] ?? [:] }
    public func isActive(_ k: String) -> Bool { let d = days[k] ?? [:]; return (d["a"] ?? 0) > 0 || (d["xp"] ?? 0) > 0 }

    public func streak(now: Date = Date(), calendar: Calendar = .current) -> Int {
        var d = now, n = 0
        if !isActive(Self.key(d, calendar: calendar)) { d = calendar.date(byAdding: .day, value: -1, to: d)! }
        while isActive(Self.key(d, calendar: calendar)) { n += 1; d = calendar.date(byAdding: .day, value: -1, to: d)! }
        return n
    }

    public mutating func bump(_ field: String, now: Date = Date()) {
        let k = Self.key(now)
        days[k, default: [:]][field, default: 0] += 1
    }

    // MARK: hạng & điểm

    public static let ranks: [(String, Double)] = [("Rookie", 0), ("Beginner", 200), ("Intermediate", 600), ("Advanced", 1500), ("Expert", 3000), ("GTO Master", 6000)]
    public struct Rank: Equatable { public let index: Int; public let name: String; public let next: String?; public let need: Double; public let progress: Double }
    public static func rank(_ xp: Double) -> Rank {
        var i = 0
        for k in ranks.indices where xp >= ranks[k].1 { i = k }
        let cur = ranks[i].1, nxt: Double? = i + 1 < ranks.count ? ranks[i + 1].1 : nil
        return Rank(index: i, name: ranks[i].0, next: i + 1 < ranks.count ? ranks[i + 1].0 : nil, need: nxt.map { $0 - xp } ?? 0, progress: nxt.map { (xp - cur) / ($0 - cur) } ?? 1)
    }
    public var rank: Rank { Self.rank(xp) }
    public var gtoScore: Int? {
        let d = dec.suffix(60)
        return d.isEmpty ? nil : Int((d.reduce(0, +) / Double(d.count) * 100).rounded(.toNearestOrAwayFromZero))
    }
    public var accuracy: Double? { answered > 0 ? correct / answered : nil }

    // MARK: ghi nhận

    /// Cộng XP; trả về các thông báo (toast) cần hiện
    @discardableResult
    public mutating func addXP(_ n: Double, _ why: String, lessonIDs: [String], now: Date = Date()) -> [String] {
        var msgs: [String] = []
        let before = rank.index
        xp += n
        let k = Self.key(now)
        days[k, default: [:]]["xp", default: 0] += n
        msgs.append("+\(VN.num(n, 0)) XP · \(why)")
        let after = rank
        if after.index > before { msgs.append("Lên hạng: \(after.name)!") }
        let s = streak(now: now)
        if Double(s) > maxStreak { maxStreak = Double(s) }
        if s > 0 && s % 7 == 0 && bonus[k] == nil {
            bonus[k] = 1; xp += 200; days[k, default: [:]]["xp", default: 0] += 200
            msgs.append("Chuỗi \(s) ngày liên tiếp: +200 XP thưởng")
        }
        msgs += checkAchievements(lessonIDs: lessonIDs, now: now)
        return msgs
    }

    /// Ghi nhận một câu trả lời / quyết định (`record` của Web)
    @discardableResult
    public mutating func record(mod: String, ok: Bool, score: Double, err: String? = nil, tag: String? = nil, lessonIDs: [String], now: Date = Date()) -> [String] {
        answered += 1; if ok { correct += 1 }
        var m = mods[mod] ?? ["a": 0, "c": 0]
        m["a", default: 0] += 1; if ok { m["c", default: 0] += 1 }
        mods[mod] = m
        let k = Self.key(now)
        days[k, default: [:]]["a", default: 0] += 1
        if ok { days[k, default: [:]]["c", default: 0] += 1 }
        dec.append((max(0, min(1, score)) * 100).rounded(.toNearestOrAwayFromZero) / 100)
        if dec.count > 300 { dec.removeFirst() }
        if let err { errors.append(ErrorEntry(t: now.timeIntervalSince1970 * 1000, cat: err, mod: mod)); if errors.count > 2000 { errors.removeFirst() } }
        if let tag, ok { tags[tag, default: 0] += 1 }
        let s = streak(now: now); if Double(s) > maxStreak { maxStreak = Double(s) }
        if ok { return addXP(10, "Quyết định đúng", lessonIDs: lessonIDs, now: now) }
        return checkAchievements(lessonIDs: lessonIDs, now: now)
    }

    // MARK: thành tựu

    public struct Achievement: Identifiable { public let id: String; public let name: String; public let desc: String; public let mark: String
        public let progress: (UserProgress, [String]) -> (Double, Double) }
    public static let achievements: [Achievement] = [
        Achievement(id: "q100", name: "First 100 Questions", desc: "Trả lời 100 câu hỏi / tình huống", mark: "100") { p, _ in (p.answered, 100) },
        Achievement(id: "range", name: "Range Master", desc: "5 bài đọc Range đạt từ 80% trở lên", mark: "▦") { p, _ in (Double(p.range.filter { $0 >= 80 }.count), 5) },
        Achievement(id: "pot", name: "Pot Odds Expert", desc: "20 câu Pot Odds trả lời đúng", mark: "%") { p, _ in (p.tags["potodds"] ?? 0, 20) },
        Achievement(id: "curr", name: "Range Scholar", desc: "Hoàn thành toàn bộ giáo trình Range", mark: "♠") { p, ids in (Double(ids.filter { p.lessons[$0] != nil }.count), Double(ids.count)) },
        Achievement(id: "combo", name: "Combo Counter", desc: "20 câu đếm combo / % range đúng", mark: "#") { p, _ in (p.tags["combo"] ?? 0, 20) },
        Achievement(id: "s7", name: "7-Day Streak", desc: "Học 7 ngày liên tiếp", mark: "7") { p, _ in (p.maxStreak, 7) },
        Achievement(id: "s30", name: "30-Day Streak", desc: "Học 30 ngày liên tiếp", mark: "30") { p, _ in (p.maxStreak, 30) }
    ]
    public mutating func checkAchievements(lessonIDs: [String], now: Date = Date()) -> [String] {
        var msgs: [String] = []
        for a in Self.achievements where ach[a.id] == nil {
            let (v, t) = a.progress(self, lessonIDs)
            if v >= t && t > 0 { ach[a.id] = now.timeIntervalSince1970 * 1000; msgs.append("Thành tựu mới: \(a.name)") }
        }
        return msgs
    }

    // MARK: lỗi chiến lược

    public static let errorCategories = ["Overfold", "Overcall", "Overbluff", "Underbluff", "Missed Value", "Poor Bet Sizing", "Poor Range Construction", "Poor Pot Odds", "Poor Position Awareness", "Tilt Decision"]
    public static let errorVI: [String: String] = ["Overfold": "Fold quá nhiều", "Overcall": "Call quá nhiều", "Overbluff": "Bluff quá nhiều", "Underbluff": "Bluff quá ít", "Missed Value": "Bỏ lỡ value", "Poor Bet Sizing": "Chọn sizing kém", "Poor Range Construction": "Xây dựng range kém", "Poor Pot Odds": "Tính pot odds sai", "Poor Position Awareness": "Không tận dụng vị trí", "Tilt Decision": "Quyết định cảm xúc"]
    /// lỗi → (bài học, màn hình luyện, tên bài, tên màn hình)
    public static let errorFix: [String: (lesson: String, screen: String, lessonName: String, screenName: String)] = [
        "Overfold": ("r11", "range", "Đối mặt 3-bet", "Range Matrix"), "Overcall": ("r12", "range", "Range call all-in", "Range Matrix"),
        "Overbluff": ("r10", "range", "3-bet: linear, polarized, merged", "Range Matrix"), "Underbluff": ("r15", "range", "Blocker và removal effect", "Range Matrix"),
        "Missed Value": ("r18", "range", "Range & nut advantage", "Range Matrix"), "Poor Bet Sizing": ("r18", "range", "Range & nut advantage", "Range Matrix"),
        "Poor Range Construction": ("r06", "range", "Hình dạng range", "Range Matrix"), "Poor Pot Odds": ("r09", "pot-odds", "Pot odds và phòng thủ BB", "Pot Odds Calculator"),
        "Poor Position Awareness": ("r05", "preflop", "Độ rộng range theo vị trí", "Range Trainer"), "Tilt Decision": ("r21", "academy", "Điều chỉnh range theo đối thủ", "Giáo trình Range")
    ]
    public static let moduleVI: [String: String] = ["preflop": "Range Trainer", "postflop": "Postflop", "quiz": "Range Quiz", "math": "Toán Poker", "range": "Đọc Range", "daily": "Daily Challenge", "academy": "Academy", "coach": "AI Coach"]

    public func errorCounts(_ list: [ErrorEntry]? = nil) -> [(String, Int)] {
        var c: [String: Int] = [:], order: [String] = []
        for e in list ?? errors { if c[e.cat] == nil { order.append(e.cat) }; c[e.cat, default: 0] += 1 }
        return order.enumerated().sorted { l, r in c[l.element]! != c[r.element]! ? c[l.element]! > c[r.element]! : l.offset < r.offset }.map { ($0.element, c[$0.element]!) }
    }
}
