import Foundation

public struct LessonBlock: Codable, Hashable {
    /// p | note | ul | ol | example | table | matrix | range
    public let k: String
    public let text: String?
    public let items: [String]?
    public let head: [String]?
    public let rows: [[String]]?
    public let chart: String?
    public let range: String?
    public let caption: String?
}

public struct LessonQuiz: Codable, Hashable { public let q: String; public let o: [String]; public let a: Int; public let e: String }

public struct Lesson: Codable, Hashable, Identifiable {
    public let id: String
    public let t: String
    public let lvl: Int
    public let mod: String
    public let track: String
    public let blocks: [LessonBlock]
    public let q: LessonQuiz
    public var levelLabel: String { ["", "Level 1 · Beginner", "Level 2 · Intermediate", "Level 3 · Advanced", "Level 4 · Expert"][min(lvl, 4)] }
}

public struct LessonModule: Codable, Hashable, Identifiable {
    public let id: String
    public let track: String
    public let name: String
    public let vi: String
    public let mk: String
    public let lessons: [String]
}

public struct Track: Codable, Hashable, Identifiable { public let id: String; public let name: String; public let desc: String }

public final class Curriculum {
    public static let shared = Curriculum()
    struct File: Codable { let tracks: [Track]; let modules: [LessonModule]; let lessons: [Lesson] }
    public let tracks: [Track]
    public let modules: [LessonModule]
    public let lessons: [Lesson]
    public let byId: [String: Lesson]
    init() {
        let f: File = Resources.load("lessons")
        tracks = f.tracks; modules = f.modules; lessons = f.lessons
        byId = Dictionary(uniqueKeysWithValues: f.lessons.map { ($0.id, $0) })
    }
    public var lessonIDs: [String] { lessons.map(\.id) }
    public func lessons(track: String) -> [Lesson] { lessons.filter { $0.track == track } }
    public func modules(track: String) -> [LessonModule] { modules.filter { $0.track == track } }
    public func module(_ id: String) -> LessonModule? { modules.first { $0.id == id } }
    /// Bài kế tiếp trong cùng track
    public func neighbor(of id: String, offset: Int) -> Lesson? {
        guard let l = byId[id] else { return nil }
        let tl = lessons(track: l.track)
        guard let i = tl.firstIndex(where: { $0.id == id }), tl.indices.contains(i + offset) else { return nil }
        return tl[i + offset]
    }
}
