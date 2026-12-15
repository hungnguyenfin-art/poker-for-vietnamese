import XCTest
import PokerCore
@testable import PokerVN

@MainActor
final class AppModelTests: XCTestCase {
    func tempURL() -> URL { FileManager.default.temporaryDirectory.appendingPathComponent("pvn-test-\(UUID().uuidString).json") }

    func testProgressPersistsAcrossLaunches() {
        let url = tempURL()
        let a = AppModel(fileURL: url)
        a.record(mod: "quiz", ok: true, score: 1)
        a.addXP(50, "Bài học")
        a.flush()
        let b = AppModel(fileURL: url)
        XCTAssertEqual(b.progress.answered, 1)
        XCTAssertEqual(b.progress.correct, 1)
        XCTAssertEqual(b.progress.xp, 60)
    }

    func testExportImportRoundTrip() {
        let a = AppModel(fileURL: tempURL())
        a.update { $0.name = "Huong"; $0.hn.saved["rpt5"] = 1; return [] }
        let json = a.exportJSON()
        let b = AppModel(fileURL: tempURL())
        XCTAssertTrue(b.importJSON(json))
        XCTAssertEqual(b.progress.name, "Huong")
        XCTAssertNotNil(b.progress.hn.saved["rpt5"])
        XCTAssertFalse(b.importJSON("không phải json"))
    }

    func testNavigationHelpers() {
        let a = AppModel(fileURL: tempURL())
        a.open(webRoute: "pot-odds")
        XCTAssertEqual(a.tab, .practice)
        XCTAssertEqual(a.practicePath.count, 1)
        a.open(webRoute: "range")
        XCTAssertEqual(a.tab, .range)
        a.reset()
        XCTAssertEqual(a.progress, UserProgress())
    }

    func testFestivalEventDates() {
        XCTAssertTrue(festEventIsToday("13–15/12", festFrom: "2026-12-10", today: "2026-12-14"))
        XCTAssertTrue(festEventIsToday("15/12", festFrom: "2026-12-10", today: "2026-12-15"))
        XCTAssertFalse(festEventIsToday("13–15/12", festFrom: "2026-12-10", today: "2026-12-16"))
        XCTAssertFalse(festEventIsToday("15/12", festFrom: "2025-12-10", today: "2026-12-15"))
    }

    func testPresetRanges() {
        XCTAssertEqual(PresetRange.range("all").count, 169)
        let btn = PresetRange.range("9max-40-BTN-rfi:cont")
        XCTAssertFalse(btn.isEmpty)
        XCTAssertEqual(btn["AA"], 1)
        XCTAssertTrue(PresetRange.groups.count == 10)
        XCTAssertEqual(PresetRange.label("all"), "Mọi hand (100%)")
    }

    func testTimeFormat() {
        XCTAssertEqual(fmtTime(0), "0:00")
        XCTAssertEqual(fmtTime(75.4), "1:15")
        XCTAssertEqual(signed(1.5), "+1,5")
        XCTAssertEqual(signed(-2), "-2")
    }
}
