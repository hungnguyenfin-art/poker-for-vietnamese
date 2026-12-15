import XCTest
@testable import PokerCore

final class RangeTests: XCTestCase {
    let lib = ChartLibrary.shared

    func testChartsLoaded() {
        XCTAssertEqual(lib.charts.count, 139)
        XCTAssertEqual(lib.stacks, [40, 30, 25, 20, 12])
        for st in lib.stacks { XCTAssertFalse(lib.filter(t: "9max", st: st).isEmpty, "\(st)bb") }
        XCTAssertNotNil(lib.chart("9max-20-BB-vs-BTN"))
        XCTAssertEqual(lib.chart("9max-20-BB-vs-BTN")?.options, ["fold", "call", "allin"])
        XCTAssertEqual(lib.chart("9max-30-BB-vs-BTN")?.options, ["fold", "call", "3bet"])
    }

    func testChartFreqMatchesWeb() throws {
        for o in try fixture("freqs") as! [[String: Any]] {
            let ch = try XCTUnwrap(lib.chart(o["id"] as! String))
            for (h, f) in o["f"] as! [String: [String: NSNumber]] {
                let got = freqDict(ch.freq(h)), exp = f.mapValues(\.doubleValue)
                XCTAssertEqual(Set(got.keys), Set(exp.keys), "\(ch.id) \(h)")
                for (k, v) in exp { XCTAssertEqual(got[k] ?? -1, v, accuracy: 1e-9, "\(ch.id) \(h) \(k)") }
            }
        }
    }

    func testGradesMatchWeb() throws {
        for o in try fixture("grades") as! [[String: Any]] {
            let ch = try XCTUnwrap(lib.chart(o["id"] as! String)), h = o["h"] as! String, a = o["a"] as! String
            let g = RangeAnalysis.grade(ch, ch.freq(h), a), e = o["g"] as! [String: Any]
            XCTAssertEqual(g.ok, e["ok"] as? Bool, "\(ch.id) \(h) \(a)"); XCTAssertEqual(g.level, e["level"] as? String)
            XCTAssertEqual(g.score, dbl(e["score"]), accuracy: 1e-9); XCTAssertEqual(g.err, e["err"] as? String)
        }
    }

    func testExplanationsMatchWeb() throws {
        for o in try fixture("texts") as! [[String: Any]] { XCTAssertEqual(RangeAnalysis.handDesc(o["h"] as! String), o["desc"] as? String) }
        for o in try fixture("whys") as! [[String: Any]] {
            let ch = try XCTUnwrap(lib.chart(o["id"] as! String)), h = o["h"] as! String, f = ch.freq(h)
            XCTAssertEqual(RangeAnalysis.decisionLine(f), o["line"] as? String, "\(ch.id) \(h)")
            XCTAssertEqual(ch.options.map { RangeAnalysis.whyNot(ch, h, f, $0) }, o["why"] as? [String], "\(ch.id) \(h)")
        }
    }

    func testCompositionInsightsAndOpponent() throws {
        for o in try fixture("comp") as! [[String: Any]] {
            let ch = try XCTUnwrap(lib.chart(o["id"] as! String))
            let c = RangeAnalysis.composition(RangeAnalysis.rangeOf(ch))
            XCTAssertEqual(c.total, dbl(o["tot"]), accuracy: 1e-9)
            for (k, v) in o["out"] as! [String: NSNumber] { XCTAssertEqual(c.out[k] ?? -1, v.doubleValue, accuracy: 1e-9, k) }
            XCTAssertEqual(RangeAnalysis.pot(ch), dbl(o["pot"]), accuracy: 1e-9)
            if let n = o["need"] as? NSNumber { XCTAssertEqual(RangeAnalysis.needEquity(ch) ?? -1, n.doubleValue, accuracy: 1e-9) } else { XCTAssertNil(RangeAnalysis.needEquity(ch)) }
            XCTAssertEqual(RangeAnalysis.oppRange(ch).label, o["opp"] as? String)
            XCTAssertEqual(RangeAnalysis.insights(ch, c), o["insights"] as? [String])
        }
    }

    func testRangeOnBoardMatchesWeb() throws {
        for o in try fixture("rob") as! [[String: Any]] {
            let ch = try XCTUnwrap(lib.chart(o["id"] as! String))
            let r = BoardRange.onBoard(RangeAnalysis.rangeOf(ch), ints(o["board"]))
            for (a, b) in zip(r.b, (o["res"] as! [NSNumber]).map(\.doubleValue)) { XCTAssertEqual(a, b, accuracy: 1e-9) }
        }
    }

    func testDailyChallengeIsIdenticalToWeb() throws {
        for day in try fixture("daily") as! [[String: Any]] {
            let date = day["d"] as! String
            let items = Daily.generate(date: date), exp = day["items"] as! [[String: Any]]
            XCTAssertEqual(items.count, 15)
            for (i, (it, e)) in zip(items, exp).enumerated() {
                switch it {
                case .preflop(let sc):
                    XCTAssertEqual(e["t"] as? String, "pre", "\(date) #\(i)")
                    XCTAssertEqual(sc.chart.id, e["chart"] as? String, "\(date) #\(i)")
                    XCTAssertEqual(sc.hand, e["h"] as? String, "\(date) #\(i)")
                    XCTAssertEqual(sc.cards, ints(e["cards"]), "\(date) #\(i)")
                    XCTAssertEqual(sc.difficulty, e["diff"] as? String)
                case .question(let q, let cat):
                    XCTAssertEqual(e["t"] as? String, "num", "\(date) #\(i)")
                    XCTAssertEqual(cat, e["cat"] as? String)
                    XCTAssertEqual(q.q, e["q"] as? String, "\(date) #\(i)")
                    XCTAssertEqual(q.o, e["o"] as? [String], "\(date) #\(i)")
                    XCTAssertEqual(q.a, e["a"] as? String); XCTAssertEqual(q.e, e["e"] as? String)
                }
            }
        }
    }

    func testRangeReadScoringAndCompare() {
        var rng = Mulberry32(seed: 7)
        var ex = RangeReadExercise.random(&rng)
        ex.pick = ex.answer
        XCTAssertEqual(ex.submit().score, 100)
        XCTAssertNil(ex.error(for: ex.result!))
        let cmp = RangeComparison(lib.chart("9max-40-UTG-rfi")!, lib.chart("9max-40-BTN-rfi")!)
        XCTAssertTrue(cmp.onlyA.isEmpty)
        XCTAssertGreaterThan(cmp.onlyB.count, 20)
        XCTAssertTrue(cmp.insights.contains { $0.hasPrefix("Từ UTG sang BTN") })
    }
}
