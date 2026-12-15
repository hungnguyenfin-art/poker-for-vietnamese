import Foundation

/// Phân tích range – port của các hàm trong app2.js / app10.js / data.js.
public enum RangeAnalysis {
    static var lib: ChartLibrary { ChartLibrary.shared }

    /// topRange: lấy top `pct`% combo theo thứ tự, mép trộn ±edge
    public static func topRange(_ order: [String], _ pct: Double, skip: [String: Double]? = nil, edge: Double = 0.8) -> [String: Double] {
        var m: [String: Double] = [:]
        var cum = 0.0
        for h in order {
            if let s = skip, (s[h] ?? 0) >= 0.99 { continue }
            let c = Double(Hands.combosCount(h)) / 13.26
            if cum + c <= pct - edge { m[h] = 1 } else if cum < pct + edge { m[h] = 0.5 } else { break }
            cum += c * m[h]!
        }
        return m
    }

    /// mode: "cont" (không fold), "agg" (raise/3bet/4bet/allin) hoặc tên action
    public static func rangeOf(_ ch: Chart, _ mode: String = "cont") -> [String: Double] {
        var m: [String: Double] = [:]
        for h in Hands.all {
            let f = ch.freq(h)
            let v: Double = mode == "cont" ? 1 - f["fold"] : mode == "agg" ? f["raise"] + f["3bet"] + f["4bet"] + f["allin"] : f[mode]
            if v > 0.001 { m[h] = v }
        }
        return m
    }

    public static func aggLabel(_ ch: Chart) -> String {
        ch.grp == "RFI" ? (ch.st == 12 ? "All-in" : "Open") : ch.st == 12 ? "Call" : (Stacks.isJam(ch.st) || ch.grp == "vs3bet") ? "All-in" : "3-Bet"
    }

    public struct OppRange { public let map: [String: Double]; public let label: String }

    /// Range đối thủ mà quyết định của chart này đối mặt
    public static func oppRange(_ ch: Chart) -> OppRange {
        if ch.grp == "vsOpen", let r = lib.chart("\(ch.t)-\(ch.st)-\(ch.vil)-rfi") {
            return OppRange(map: rangeOf(r, "agg"), label: "Range \(ch.st == 12 ? "all-in" : "open") của \(ch.vil)")
        }
        if ch.grp == "vs3bet" {
            if let r = lib.chart("\(ch.t)-\(ch.st)-\(ch.vil)-vs-\(ch.hero)") { return OppRange(map: rangeOf(r, "agg"), label: "Range 3-bet của \(ch.vil) vs \(ch.hero)") }
            return OppRange(map: topRange(lib.tables.ordStrong, 8, edge: 0.5), label: "Range 3-bet ước tính của \(ch.vil) (top 8%)")
        }
        let d = lib.chart("\(ch.t)-\(ch.st)-BB-vs-\(ch.hero)") ?? (ch.hero != "SB" ? lib.chart("\(ch.t)-\(ch.st)-BB-vs-BTN") : lib.chart("\(ch.t)-\(ch.st)-BB-vs-SB"))
        if let d { return OppRange(map: ch.st == 12 ? rangeOf(d, "call") : rangeOf(d, "cont"), label: "Range \(ch.st == 12 ? "call all-in" : "tiếp tục") của BB vs \(d.vil)") }
        return OppRange(map: topRange(lib.tables.ordOpen, 40), label: "Range ngẫu nhiên top 40%")
    }

    public static let categories: [(String, (String) -> Bool)] = [
        ("Pocket pair", { Hands.isPair($0) }),
        ("Ax suited", { $0.first == "A" && Hands.isSuited($0) }),
        ("Broadway suited", { h in let a = Array(h); return Hands.isSuited(h) && "KQJT".contains(a[0]) && "KQJT".contains(a[1]) }),
        ("Suited connector/gapper", { h in let a = Array(h); return Hands.isSuited(h) && Cards.rankIndex(a[0])! - Cards.rankIndex(a[1])! <= 2 }),
        ("Suited khác", { Hands.isSuited($0) }),
        ("Ax offsuit", { $0.first == "A" }),
        ("Broadway offsuit", { h in let a = Array(h); return "KQJT".contains(a[0]) && "KQJT".contains(a[1]) }),
        ("Offsuit khác", { _ in true })
    ]
    public static var categoryNames: [String] { categories.map(\.0) }
    public static func category(of h: String) -> String { categories.first { $0.1(h) }!.0 }

    public struct Composition { public let out: [String: Double]; public let total: Double
        public func share(_ k: String) -> Double { (out[k] ?? 0) / (total == 0 ? 1 : total) } }

    public static func composition(_ m: [String: Double]) -> Composition {
        var out: [String: Double] = [:], tot = 0.0
        for h in Hands.all { guard let v = m[h] else { continue }; let w = Double(Hands.combosCount(h)) * v; out[category(of: h), default: 0] += w; tot += w }
        return Composition(out: out, total: tot)
    }

    /// Top X% hand theo thứ tự
    public static func pctRank(_ h: String, _ order: [String]) -> Double {
        var cum = 0.0
        for x in order { cum += Double(Hands.combosCount(x)); if x == h { return cum / 1326 * 100 } }
        return 100
    }

    public static func blockerShare(_ h: String, _ vmap: [String: Double]) -> Double {
        let hc = Hands.combos(h)[0]
        var tot = 0.0, blk = 0.0
        for x in Hands.all { guard let w = vmap[x] else { continue }
            for c in Hands.combos(x) { tot += w; if c.contains(hc[0]) || c.contains(hc[1]) { blk += w } } }
        return tot > 0 ? blk / tot : 0
    }

    public static func handEquity(_ h: String, vs vmap: [String: Double], iterations: Int = 5000) -> Double? {
        switch Equity.calc(hero: Hands.combos(h)[0], villain: .combos(Hands.rangeToCombos(vmap)), board: [], iterations: iterations) {
        case .success(let r): return r.equity
        case .failure: return nil
        }
    }

    /// Pot (bb) trước quyết định – `potOf`
    public static func pot(_ ch: Chart) -> Double {
        if ch.grp == "RFI" { return 2.5 }
        if ch.grp == "vsOpen" { return 2.5 + (ch.o ?? 0) - (ch.vil == "SB" ? 0.5 : 0) - (ch.vil == "BB" ? 1 : 0) }
        return 2.5 + 2.2 + (ch.sz ?? 0) - (ch.hero == "SB" ? 0.5 : 0) - (ch.vil == "BB" ? 1 : 0) - (ch.vil == "SB" ? 0.5 : 0)
    }

    /// Equity cần theo pot odds – `needEq`
    public static func needEquity(_ ch: Chart) -> Double? {
        if ch.grp == "vsOpen" {
            let p = pot(ch), already = ch.hero == "BB" ? 1.0 : ch.hero == "SB" ? 0.5 : 0
            let call = min(ch.o ?? 0, Double(ch.st)) - already
            return call / (p + call)
        }
        if ch.grp == "vs3bet" { let p = pot(ch), call = (ch.sz ?? 0) - 2.2; return call / (p + call) }
        return nil
    }

    public static func mixedHands(_ ch: Chart) -> [String] {
        Hands.all.filter { h in let f = ch.freq(h); return f.maxValue < 0.9 && f["fold"] < 0.99 }
    }

    public static func insights(_ ch: Chart, _ comp: Composition) -> [String] {
        var L: [String] = []
        let p = { (k: String) in comp.share(k) }
        let width = Hands.rangePct(rangeOf(ch, "cont"))
        L.append("Range tiếp tục rộng \(VN.num(width, 1))% tổng số hand (\(VN.num(width * 13.26, 0)) combo).")
        if p("Pocket pair") > 0.25 { L.append("Pocket pair chiếm \(VN.pct(p("Pocket pair"), 0)) – range nặng về pair, đặc trưng của vị trí sớm hoặc stack ngắn (giá trị showdown/all-in).") }
        let suited = ["Ax suited", "Broadway suited", "Suited connector/gapper", "Suited khác"].reduce(0.0) { $0 + p($1) }
        L.append("Hand suited chiếm \(VN.pct(suited, 0)) combo\(suited > 0.45 ? " – nhiều hand có playability postflop" : ""); offsuit chiếm \(VN.pct(p("Ax offsuit") + p("Broadway offsuit") + p("Offsuit khác"), 0)).")
        if p("Offsuit khác") > 0.15 { L.append("Có \(VN.pct(p("Offsuit khác"), 0)) offsuit không phải Ax/broadway – range rất rộng, thường thấy ở BTN/SB hoặc BB phòng thủ với pot odds tốt.") }
        let mixed = mixedHands(ch)
        if !mixed.isEmpty { L.append("\(mixed.count) hand được trộn tần suất (mixed) – đây là “rìa range”, nơi EV các action gần bằng nhau.") }
        if ch.grp != "RFI" && ch.st != 12 {
            let ag = rangeOf(ch, "agg"), agp = Hands.rangePct(ag)
            let strong = topRange(lib.tables.ordStrong, agp * 0.7, edge: 0)
            let bl = Hands.all.filter { ag[$0] != nil && strong[$0] == nil }
            L.append("\(aggLabel(ch)) \(VN.num(agp, 1))% hand; khoảng \(bl.count) loại hand trong đó là “bluff/semi-bluff” (ngoài nhóm mạnh nhất), chủ yếu \(bl.isEmpty ? "—" : bl.prefix(5).joined(separator: ", ")).")
        }
        return L
    }

    // MARK: hand features & explanations

    public struct HandFeat { public let pair: Bool, hi: Int, lo: Int, suited: Bool, gap: Int, broadway: Bool, ace: Bool }
    public static func feat(_ h: String) -> HandFeat {
        let a = Array(h), hi = Cards.rankIndex(a[0])!, lo = Cards.rankIndex(a[1])!
        return HandFeat(pair: a.count == 2, hi: hi, lo: lo, suited: Hands.isSuited(h), gap: hi - lo, broadway: hi >= 8 && lo >= 8, ace: hi == 12)
    }

    public static func handDesc(_ h: String) -> String {
        let F = feat(h)
        if F.pair { return F.hi >= 8 ? "Pocket pair cao – rất mạnh preflop, chủ yếu chơi để lấy value." : F.hi >= 4 ? "Pocket pair trung bình – có set value và showdown value, nhưng khó chơi khi xuất hiện overcard." : "Pocket pair nhỏ – giá trị chính đến từ việc trúng set (~12% trên flop), cần implied odds." }
        if F.ace && F.suited { return F.lo <= 3 ? "Axs thấp: lá A làm blocker (giảm combo AA/AK của đối thủ), có wheel straight và nut flush – ứng viên bluff 3-bet/4-bet điển hình." : F.lo >= 8 ? "Ace + broadway suited – rất mạnh, dominate nhiều hand Ax và broadway yếu hơn." : "Axs – có nut flush potential, nhưng kicker trung bình dễ bị dominate khi trúng lá A." }
        if F.broadway { return F.suited ? "Broadway suited – equity cao, playability tốt (straight, flush, top pair kicker mạnh)." : "Broadway offsuit – khá mạnh, nhưng trước range chặt dễ bị dominate (reverse implied odds)." }
        if F.ace { return F.lo >= 6 ? "Ax offsuit kicker khá – đủ tốt ở vị trí muộn, dễ bị dominate ở vị trí sớm." : "Ax offsuit kicker yếu – trúng A thường gặp A kicker tốt hơn; chỉ chơi ở vị trí muộn hoặc blind." }
        if F.suited && F.gap <= 2 { return "Suited connector / gapper – playability tốt (straight + flush), ít khi bị dominate, hợp với pot có vị trí." }
        if F.suited { return "Suited không kết nối – thêm khoảng 3% equity nhờ flush, nhưng hiếm khi trúng mạnh." }
        if F.gap <= 1 && F.hi >= 5 { return "Offsuit connector – có khả năng straight nhưng thiếu flush, hiện thực hóa equity kém khi out of position." }
        return "Offsuit, không kết nối – rất khó hiện thực hóa equity và dễ bị dominate."
    }

    public static func decisionLine(_ f: Freq) -> String {
        let ks = f.sortedKeys
        let mx = f[ks.first ?? "fold"]
        if f["fold"] >= 0.999 { return "Hand nằm ngoài range: EV của việc tiếp tục thấp hơn Fold (Fold = 0 EV)." }
        if mx < 0.75 {
            let parts = ks.filter { f[$0] > 0.01 }.map { "\(Int((f[$0] * 100).rounded(.toNearestOrAwayFromZero)))% \(Act.label($0))" }
            return "Hand nằm ở rìa range nên chiến lược tham khảo trộn: \(parts.joined(separator: ", ")). Các lựa chọn có EV gần nhau – trộn tần suất giúp range khó bị khai thác."
        }
        return "Hành động chính: \(Act.label(ks[0])) (\(Int((mx * 100).rounded(.toNearestOrAwayFromZero)))%)."
    }

    public static func whyNot(_ ch: Chart, _ h: String, _ f: Freq, _ a: String) -> String {
        let F = feat(h)
        let behind = Positions.list(ch.t).count - 1 - (Positions.list(ch.t).firstIndex(of: ch.hero) ?? 0)
        if a == "fold" { return "Fold bỏ đi EV dương: hand này nằm trong range tiếp tục của tình huống." }
        if a == "raise" || (a == "allin" && ch.grp == "RFI") { return "\(a == "allin" ? "Shove" : "Open") hand này từ \(ch.hero) có EV thấp hơn Fold: còn \(behind) người phía sau có thể có hand mạnh hơn\(a == "allin" ? " và sẽ call all-in" : "")." }
        if a == "call" && ch.st == 12 { return "Equity của hand này so với range all-in của \(ch.vil) thấp hơn pot odds – call all-in có EV âm (và còn đặt cả tournament life vào rủi ro)." }
        if a == "call" {
            if f["3bet"] + f["4bet"] + f["allin"] > 0.5 { return "Call làm mất value – hand đủ mạnh để re-raise, xây pot và cô lập đối thủ." }
            return ch.hero == "SB" ? "Flat call ở SB vừa out of position vừa bị BB squeeze – chiến lược 3-bet/fold tốt hơn." : "Call với hand này thường bị dominate hoặc thiếu playability để hiện thực hóa equity."
        }
        if a == "3bet" || a == "4bet" || a == "allin" {
            if f["call"] > 0.5 { return "Hand phù hợp để call hơn: re-raise sẽ đẩy hand yếu hơn fold và chỉ bị hand mạnh hơn tiếp tục." }
            return F.pair || F.broadway ? "Không đủ mạnh để re-raise value trước range này." : "Không đủ mạnh để value, cũng thiếu thuộc tính của hand bluff tốt (blocker A, suited, playability)."
        }
        return ""
    }

    public struct Grade: Equatable { public let ok: Bool; public let level: String; public let score: Double; public let err: String? }

    /// Chấm một quyết định preflop – `gradePre`
    public static func grade(_ ch: Chart, _ f: Freq, _ a: String) -> Grade {
        let mx = f.maxValue, fa = f[a]
        let ok = fa >= 0.3 || fa == mx
        let level = fa == mx ? "best" : fa >= 0.3 ? "mix" : fa > 0 ? "low" : "no"
        var err: String?
        if fa < 0.1 {
            if a == "fold" { err = "Overfold" }
            else if a == "raise" || (a == "allin" && ch.grp == "RFI") { err = ["UTG", "MP"].contains(ch.hero) ? "Poor Position Awareness" : "Poor Range Construction" }
            else if a == "call" { err = "Overcall" }
            else { err = "Overbluff" }
        }
        return Grade(ok: ok, level: level, score: mx > 0 ? fa / mx : 0, err: err)
    }

    public static func neighborDiff(_ ch: Chart, _ h: String) -> Bool {
        guard let (i, j) = Hands.cell(of: h) else { return false }
        let t0 = ch.freq(h).top
        for (di, dj) in [(0, 1), (1, 0), (0, -1), (-1, 0)] {
            let a = i + di, b = j + dj
            if a < 0 || b < 0 || a > 12 || b > 12 { continue }
            if ch.freq(Hands.at(a, b)).top != t0 { return true }
        }
        return false
    }

    /// Trạng thái từng ghế trên bàn (`seatStates`)
    public static func seatStates(_ ch: Chart) -> [String: String] {
        let P = Positions.list(ch.t), hi = P.firstIndex(of: ch.hero) ?? 0
        var out: [String: String] = [:]
        for (k, p) in P.enumerated() {
            if ch.grp == "vs3bet" { out[p] = p == ch.hero ? "Open 2.2 · đến lượt" : p == ch.vil ? "3-Bet \(VN.js(ch.sz ?? 0))" : "Fold"; continue }
            if ch.grp == "vsOpen" && p == ch.vil { out[p] = ch.st == 12 ? "All-in 12" : "Raise \(VN.js(ch.o ?? 0))"; continue }
            if p == ch.hero { out[p] = "Đến lượt bạn"; continue }
            let acted = ch.grp == "RFI" ? k < hi : (k < hi && p != ch.vil)
            out[p] = acted ? "Fold" : p == "SB" ? "0.5bb" : p == "BB" ? "1bb + ante" : "Chờ"
        }
        return out
    }
}
