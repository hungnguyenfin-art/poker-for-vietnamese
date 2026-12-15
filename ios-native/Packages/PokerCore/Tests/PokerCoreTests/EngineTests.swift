import XCTest
@testable import PokerCore

final class EngineTests: XCTestCase {
    func testEvaluatorMatchesWeb() throws {
        let list = try fixture("evals") as! [[String: Any]]
        XCTAssertEqual(list.count, 400)
        for o in list { XCTAssertEqual(Evaluator.eval(ints(o["c"])), (o["v"] as! NSNumber).intValue, "cards \(ints(o["c"]))") }
    }

    func testHandBasics() {
        XCTAssertEqual(Hands.all.count, 169)
        XCTAssertEqual(Hands.all[0], "AA"); XCTAssertEqual(Hands.all[1], "AKs"); XCTAssertEqual(Hands.all[13], "AKo"); XCTAssertEqual(Hands.all[168], "22")
        XCTAssertEqual(Hands.all.reduce(0) { $0 + Hands.combosCount($1) }, 1326)
        XCTAssertEqual(Hands.combos("AKs").count, 4); XCTAssertEqual(Hands.combos("QQ").count, 6); XCTAssertEqual(Hands.combos("T9o").count, 12)
        XCTAssertEqual(Hands.classOf(Cards.id("As")!, Cards.id("Kd")!), "AKo")
        XCTAssertEqual(Cards.parse("A♠ 10♥ Kd kd"), [Cards.id("As")!, Cards.id("Th")!, Cards.id("Kd")!])
        XCTAssertEqual(Cards.pretty(Cards.id("Th")!), "10♥")
    }

    func testParseRangeMatchesWeb() throws {
        let list = try fixture("ranges") as! [[String: Any]]
        for o in list {
            let s = o["s"] as! String
            let expected = (o["map"] as! [String: NSNumber]).mapValues(\.doubleValue)
            XCTAssertEqual(Hands.parseRange(s), expected, s)
            XCTAssertEqual(Hands.rangePct(Hands.parseRange(s)), dbl(o["pct"]), accuracy: 1e-9, s)
        }
    }

    func testMulberryAndHashMatchWeb() throws {
        let seq = (try fixture("mseq") as! [NSNumber]).map(\.doubleValue)
        var r = Mulberry32(seed: hashStr("pgt-2026-12-15"))
        // so sánh giá trị UInt32 gốc (JSONSerialization trên Linux có thể lệch chữ số thập phân cuối)
        for v in seq { XCTAssertEqual(r.next() * 4_294_967_296, (v * 4_294_967_296).rounded()) }
        for o in try fixture("hashes") as! [[String: Any]] { XCTAssertEqual(hashStr(o["s"] as! String), UInt32((o["h"] as! NSNumber).uint32Value)) }
    }

    func testNumberFormatMatchesWeb() throws {
        for o in try fixture("fmts") as! [[String: Any]] {
            let x = dbl(o["x"])
            XCTAssertEqual(VN.num(x, 1), o["d1"] as? String, "\(x)")
            XCTAssertEqual(VN.num(x, 0), o["d0"] as? String, "\(x)")
            XCTAssertEqual(VN.num(x, 2), o["d2"] as? String, "\(x)")
        }
    }

    func testEquityExactAndMonteCarlo() {
        // AA vs KK preflop ≈ 81–82%
        var rng = Mulberry32(seed: 42)
        let aa = [Cards.id("As")!, Cards.id("Ah")!], kk = [Cards.id("Ks")!, Cards.id("Kh")!]
        guard case .success(let r) = Equity.calc(hero: aa, villain: .cards(kk), board: [], iterations: 40_000, rng: &rng) else { return XCTFail() }
        XCTAssertEqual(r.equity, 0.82, accuracy: 0.015)
        // River: liệt kê chính xác, kết quả xác định
        let board = Cards.parse("2c7d9hJsQd")
        guard case .success(let e) = Equity.calc(hero: aa, villain: .cards(kk), board: board, rng: &rng) else { return XCTFail() }
        XCTAssertTrue(e.exact); XCTAssertEqual(e.win, 1); XCTAssertEqual(e.n, 1)
        // Turn: 44 lá river
        guard case .success(let t) = Equity.calc(hero: aa, villain: .cards(kk), board: Array(board.prefix(4)), rng: &rng) else { return XCTFail() }
        XCTAssertEqual(t.n, 44); XCTAssertEqual(t.lose, 2.0 / 44, accuracy: 1e-12)
        XCTAssertEqual(Equity.calc(hero: aa, villain: .cards([aa[0], kk[0]]), board: []).failureValue, .duplicateCards)
    }

    func testBoardTextureDrawsAndMade() throws {
        for o in try fixture("boards") as! [[String: Any]] {
            let t = Board.texture(ints(o["b"]))
            XCTAssertEqual(t.level, o["level"] as? String); XCTAssertEqual(t.flushStatus, o["flush"] as? String)
            XCTAssertEqual(t.wet, (o["wet"] as! NSNumber).intValue); XCTAssertEqual(t.maxWin, (o["maxWin"] as! NSNumber).intValue)
        }
        for o in try fixture("draws") as! [[String: Any]] {
            XCTAssertEqual(Board.draws(hero: ints(o["h"]), board: ints(o["b"])), o["draws"] as? [String])
            XCTAssertEqual(Board.madeDesc(hero: ints(o["h"]), board: ints(o["b"])), o["made"] as? String)
        }
        for o in try fixture("buckets") as! [[String: Any]] {
            XCTAssertEqual(BoardRange.bucket(ints(o["c"]), ints(o["b"])), (o["k"] as! NSNumber).intValue, "\(ints(o["c"])) \(ints(o["b"]))")
        }
    }
}

extension Result {
    var failureValue: Failure? { if case .failure(let e) = self { return e }; return nil }
}
