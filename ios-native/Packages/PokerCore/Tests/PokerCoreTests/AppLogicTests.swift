import XCTest
@testable import PokerCore

final class AppLogicTests: XCTestCase {
    var cal: Calendar = { var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "Asia/Ho_Chi_Minh")!; return c }()

    func testRanksMatchWeb() throws {
        for o in try fixture("ranks") as! [[String: Any]] {
            let r = UserProgress.rank(dbl(o["xp"])), e = o["r"] as! [String: Any]
            XCTAssertEqual(r.index, (e["i"] as! NSNumber).intValue); XCTAssertEqual(r.name, e["name"] as? String)
            XCTAssertEqual(r.next, e["next"] as? String); XCTAssertEqual(r.need, dbl(e["need"]), accuracy: 1e-9); XCTAssertEqual(r.progress, dbl(e["prog"]), accuracy: 1e-9)
        }
    }

    func testRecordXPStreakAndAchievements() {
        var p = UserProgress()
        let ids = Curriculum.shared.lessonIDs
        var day = cal.date(from: DateComponents(year: 2026, month: 12, day: 1, hour: 9))!
        for _ in 0..<7 {
            p.record(mod: "quiz", ok: true, score: 1, tag: "combo", lessonIDs: ids, now: day)
            day = cal.date(byAdding: .day, value: 1, to: day)!
        }
        let last = cal.date(byAdding: .day, value: -1, to: day)!
        XCTAssertEqual(p.streak(now: last, calendar: cal), 7)
        XCTAssertEqual(p.maxStreak, 7)
        XCTAssertEqual(p.xp, 7 * 10 + 200)  // thưởng mốc 7 ngày
        XCTAssertNotNil(p.ach["s7"])
        XCTAssertEqual(p.accuracy, 1); XCTAssertEqual(p.gtoScore, 100)
        p.record(mod: "preflop", ok: false, score: 0.25, err: "Overfold", lessonIDs: ids, now: last)
        XCTAssertEqual(p.errorCounts().first?.0, "Overfold")
        XCTAssertEqual(p.mods["preflop"]?["a"], 1)
    }

    func testProgressImportFromWebJSON() throws {
        let web = #"{"name":"Hương","xp":250,"lessons":{"b01":1765000000000},"answered":12,"correct":9,"mods":{"quiz":{"a":12,"c":9}},"errors":[{"t":1765000000000,"cat":"Overcall","mod":"quiz"}],"dec":[1,0.5],"days":{"2026-12-14":{"xp":40,"a":5,"c":4,"min":12,"quiz":5}},"ach":{},"daily":{"2026-12-14":{"score":120,"correct":12,"total":15,"time":301.5,"at":1765000000000}},"qSeen":[1,2,3],"range":[85],"tags":{"combo":3},"bonus":{},"coach":[],"two":true,"maxStreak":3,"pfDone":{},"hn":{"saved":{"qpcw26":1},"notes":{"qpcw26":"đi Kick Off"}},"lang":"vi"}"#
        let p = try JSONDecoder().decode(UserProgress.self, from: Data(web.utf8))
        XCTAssertEqual(p.name, "Hương"); XCTAssertEqual(p.xp, 250); XCTAssertEqual(p.rank.name, "Beginner")
        XCTAssertEqual(p.daily["2026-12-14"]?.score, 120); XCTAssertTrue(p.two); XCTAssertEqual(p.hn.notes["qpcw26"], "đi Kick Off")
        let round = try JSONDecoder().decode(UserProgress.self, from: JSONEncoder().encode(p))
        XCTAssertEqual(round, p)
        XCTAssertEqual(try JSONDecoder().decode(UserProgress.self, from: Data("{}".utf8)), UserProgress())
    }

    func testCurriculumAndQuiz() {
        let c = Curriculum.shared
        XCTAssertEqual(c.lessons.count, 24) // b01–b02 + r01–r22 (giống src/lessons.js)
        XCTAssertEqual(c.tracks.map(\.id), ["beg", "int"])
        for l in c.lessons { XCTAssertFalse(l.blocks.isEmpty, l.id); XCTAssertTrue(l.q.o.indices.contains(l.q.a), l.id)
            for b in l.blocks where b.k == "matrix" { XCTAssertNotNil(ChartLibrary.shared.chart(b.chart ?? ""), "\(l.id) \(b.chart ?? "")") } }
        XCTAssertNil(c.neighbor(of: c.lessons(track: "beg")[0].id, offset: -1))
        XCTAssertEqual(QuizBank.all.count, 41)
        var rng = Mulberry32(seed: 3)
        for lv in ["easy", "medium", "hard", "mix"] {
            let run = QuizBank.startRun(level: lv, seen: [], rng: &rng)
            XCTAssertEqual(run.count, 10, lv)
            if lv != "mix" { XCTAssertTrue(run.allSatisfy { QuizBank.all[$0].lv == lv }) }
        }
    }

    func testMath() {
        let po = PokerMath.potOdds(pot: 100, bet: 50, call: 50, equity: 0.3)
        XCTAssertEqual(po.potOdds, 0.25, accuracy: 1e-12); XCTAssertEqual(po.ratio, 3); XCTAssertEqual(po.ev, 0.3 * 150 - 0.7 * 50, accuracy: 1e-12)
        XCTAssertEqual(PokerMath.outs(9, flop: true).toRiver!, 1 - (38.0 / 47) * (37.0 / 46), accuracy: 1e-12)
        XCTAssertEqual(PokerMath.bluff(pot: 100, bet: 75, fold: 0.5).breakEven, 75.0 / 175, accuracy: 1e-12)
        var rng = Mulberry32(seed: 9)
        for _ in 0..<50 { let d = PokerMath.potOddsDrill(&rng); XCTAssertTrue(d.options.contains(d.answer)) }
    }

    func testTournamentsAndChampions() {
        let t = TournamentData.shared
        XCTAssertEqual(t.clubs.map(\.id), ["gl", "qd", "cp", "gp", "ar", "rp"])
        let rows = t.rows(on: "2026-12-07")
        XCTAssertFalse(rows.isEmpty)
        XCTAssertTrue(zip(rows, rows.dropFirst()).allSatisfy { (Tourney.minutes($0.row.t) ?? -1) <= (Tourney.minutes($1.row.t) ?? -1) })
        let r = TourRow(t: "11:00", no: "#1", n: "Main Event", b: 33, g: "25B", lr: "L11 · 18:15", x: nil)
        XCTAssertEqual(Tourney.state(r, isToday: true, nowMinutes: 10 * 60).0, .up)
        XCTAssertEqual(Tourney.state(r, isToday: true, nowMinutes: 12 * 60).0, .run)
        XCTAssertEqual(Tourney.state(r, isToday: true, nowMinutes: 19 * 60).0, .done)
        let late = TourRow(t: "23:30", no: "#2", n: "Happy Night", b: 2.3, g: "12M", lr: "L5 · 00:40", x: nil)
        XCTAssertEqual(Tourney.state(late, isToday: true, nowMinutes: 23 * 60 + 50).0, .run)
        XCTAssertEqual(Tourney.buyInShort(13.2), "13.2M"); XCTAssertEqual(Tourney.buyInShort(10), "10M"); XCTAssertEqual(Tourney.buyInShort(0.854), "854K")
        XCTAssertEqual(Tourney.gtdLong("1.2B"), "1,2 tỷ"); XCTAssertEqual(Tourney.buyInFull(1.55), "1,550,000 ₫")
        XCTAssertEqual(Tourney.weekday("2026-12-14"), 1)
        let ch = ChampionData.shared
        XCTAssertEqual(ch.rows.count, 278) // = CHAMPS.length của web khi xuất dữ liệu
        XCTAssertEqual(ch.rows.first?.d, ch.rows.map(\.d).max())
        let st = ChampionData.stats(ch.rows)
        XCTAssertGreaterThanOrEqual(st[0].titles, st[1].titles)
        XCTAssertEqual(ChampionData.money(2_900_000), "2.9B"); XCTAssertEqual(ChampionData.money(10_000_000), "10B"); XCTAssertEqual(ChampionData.money(49_500), "49.5M")
        XCTAssertFalse(ch.filter(club: "rp", bigOnly: false, query: "").isEmpty)
    }
}
