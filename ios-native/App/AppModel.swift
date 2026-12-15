import SwiftUI
import Observation
import PokerCore

enum AppTab: Hashable { case home, range, practice, tournaments, profile }

/// Màn hình đích trong từng tab (dùng cho NavigationStack)
enum Route: Hashable {
    case academy, lesson(String)
    case trainer, quiz, daily, potOdds, equity, ev, analyzer
    case festival(String)
    case settings
}

struct Toast: Identifiable, Equatable { let id = UUID(); let text: String }

/// Trạng thái dùng chung của app: tiến độ (lưu file JSON), điều hướng, thông báo.
@Observable
final class AppModel {
    var progress: UserProgress
    var tab: AppTab = .home
    var homePath = NavigationPath()
    var practicePath = NavigationPath()
    var tournamentPath = NavigationPath()
    var profilePath = NavigationPath()
    var toasts: [Toast] = []
    /// Yêu cầu mở Range Matrix ở chart/hand cụ thể (từ Trainer, bài học…)
    var rangeFocus: RangeFocus?
    var storageError: String?

    struct RangeFocus: Equatable { let chart: String; let hand: String?; let tab: Int }

    let lessonIDs = Curriculum.shared.lessonIDs
    private let fileURL: URL
    private var saveTask: Task<Void, Never>?

    init(fileURL: URL? = nil) {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        self.fileURL = fileURL ?? dir.appendingPathComponent("progress.json")
        if let data = try? Data(contentsOf: self.fileURL), let p = try? JSONDecoder().decode(UserProgress.self, from: data) { progress = p }
        else { progress = UserProgress() }
    }

    // MARK: lưu trữ
    func save() {
        saveTask?.cancel()
        let snapshot = progress, url = fileURL
        saveTask = Task.detached(priority: .utility) {
            try? await Task.sleep(nanoseconds: 300_000_000)
            if Task.isCancelled { return }
            do { try JSONEncoder().encode(snapshot).write(to: url, options: .atomic) }
            catch { await MainActor.run { self.storageError = "Không lưu được tiến độ: \(error.localizedDescription)" } }
        }
    }
    func flush() { saveTask?.cancel(); try? JSONEncoder().encode(progress).write(to: fileURL, options: .atomic) }

    /// Thay đổi tiến độ rồi lưu; hiện các thông báo trả về
    func update(_ f: (inout UserProgress) -> [String]) {
        let msgs = f(&progress)
        msgs.forEach(toast)
        save()
    }

    // MARK: ghi nhận học tập
    func record(mod: String, ok: Bool, score: Double, err: String? = nil, tag: String? = nil) {
        update { $0.record(mod: mod, ok: ok, score: score, err: err, tag: tag, lessonIDs: lessonIDs) }
        if ok { Haptics.success() } else { Haptics.error() }
    }
    func addXP(_ n: Double, _ why: String) { update { $0.addXP(n, why, lessonIDs: lessonIDs) } }
    func bump(_ k: String) { update { $0.bump(k); return [] } }
    func addStudyMinute() { update { p in p.days[UserProgress.key(Date()), default: [:]]["min", default: 0] += 1; return [] } }

    func toast(_ s: String) {
        let t = Toast(text: s)
        withAnimation(.spring(duration: 0.3)) { toasts.append(t); if toasts.count > 3 { toasts.removeFirst() } }
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: 2_200_000_000)
            withAnimation { self.toasts.removeAll { $0.id == t.id } }
        }
    }

    // MARK: điều hướng
    func openLesson(_ id: String) {
        tab = .home
        homePath = NavigationPath()
        homePath.append(Route.academy)
        homePath.append(Route.lesson(id))
    }
    func openRange(chart: String, hand: String? = nil, tab rangeTab: Int = 0) {
        rangeFocus = RangeFocus(chart: chart, hand: hand, tab: rangeTab)
        tab = .range
    }
    func openPractice(_ r: Route) { tab = .practice; practicePath = NavigationPath(); practicePath.append(r) }
    /// Mở theo mã màn hình của bản Web ("range", "preflop", "pot-odds", "academy"…)
    func open(webRoute: String) {
        switch webRoute {
        case "range": tab = .range
        case "preflop": openPractice(.trainer)
        case "pot-odds": openPractice(.potOdds)
        case "quiz": openPractice(.quiz)
        case "daily": openPractice(.daily)
        default: tab = .home; homePath = NavigationPath(); homePath.append(Route.academy)
        }
    }

    // MARK: sao lưu
    func exportJSON() -> String { (try? String(data: JSONEncoder().encode(progress), encoding: .utf8)) ?? "{}" }
    func importJSON(_ s: String) -> Bool {
        guard let d = s.data(using: .utf8), let obj = try? JSONSerialization.jsonObject(with: d) as? [String: Any], obj["xp"] is NSNumber,
              let p = try? JSONDecoder().decode(UserProgress.self, from: d) else { return false }
        progress = p; save(); return true
    }
    func reset() { progress = UserProgress(); save() }

    static func todayKey() -> String { UserProgress.key(Date()) }
}
