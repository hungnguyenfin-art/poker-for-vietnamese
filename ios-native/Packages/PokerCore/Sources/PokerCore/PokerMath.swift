import Foundation

/// Công thức pot odds / EV / bluff – giống các trang công cụ của Web.
public enum PokerMath {
    public struct PotOdds { public let total: Double, potOdds: Double, ratio: Double, ev: Double, mdf: Double? }
    public static func potOdds(pot P: Double, bet B: Double, call C: Double, equity e: Double) -> PotOdds {
        let total = P + B + C
        let po = total > 0 ? C / total : 0
        return PotOdds(total: total, potOdds: po, ratio: C > 0 ? (P + B) / C : 0, ev: e * (P + B) - (1 - e) * C, mdf: P + B > 0 ? P / (P + B) : nil)
    }
    /// Quy tắc 2 & 4 và xác suất chính xác
    public struct Outs { public let rule: Double, nextCard: Double, toRiver: Double? }
    public static func outs(_ n: Int, flop: Bool) -> Outs {
        let o = Double(max(0, min(20, n)))
        return Outs(rule: flop ? min(o * 4, 100) : min(o * 2, 100), nextCard: flop ? o / 47 : o / 46, toRiver: flop ? 1 - ((47 - o) / 47) * ((46 - o) / 46) : nil)
    }
    public struct CallEV { public let win: Double, lose: Double, ev: Double, need: Double }
    public static func callEV(pot P: Double, bet B: Double, equity e: Double) -> CallEV {
        let win = e * (P + B), lose = (1 - e) * B
        return CallEV(win: win, lose: lose, ev: win - lose, need: B / ((P + 2 * B) == 0 ? 1 : (P + 2 * B)))
    }
    public struct BetEV { public let evFold: Double, called: Double, evCall: Double, ev: Double, evCheck: Double, alpha: Double }
    public static func betEV(pot P: Double, bet S: Double, foldEquity fe: Double, equity e: Double) -> BetEV {
        let evFold = fe * P, called = e * (P + 2 * S) - S, evCall = (1 - fe) * called
        return BetEV(evFold: evFold, called: called, evCall: evCall, ev: evFold + evCall, evCheck: e * P, alpha: S / ((P + S) == 0 ? 1 : (P + S)))
    }
    public struct Bluff { public let breakEven: Double, ev: Double }
    public static func bluff(pot P: Double, bet B: Double, fold f: Double) -> Bluff {
        Bluff(breakEven: B / ((P + B) == 0 ? 1 : (P + B)), ev: f * P - (1 - f) * B)
    }
    public static let bluffSizes: [Double] = [0.25, 0.33, 0.5, 0.75, 1, 1.5, 2]

    /// Câu luyện nhanh pot odds (`newPOQ`)
    public struct PotOddsDrill: Equatable { public let pot: Int, bet: Int; public let answer: Double; public let options: [Double] }
    public static func potOddsDrill<R: PokerRandom>(_ rng: inout R) -> PotOddsDrill {
        let P = rng.pick([40, 60, 80, 100, 120, 150, 200])
        let fr = rng.pick([0.33, 0.5, 0.66, 0.75, 1, 1.5])
        let B = Int((Double(P) * fr).rounded(.toNearestOrAwayFromZero))
        let p = Double(P), b = Double(B)
        let ans = b / (p + 2 * b)
        let cands = [ans, b / (p + b), b / p, b / (2 * p + 2 * b), (b + 5) / (p + 2 * b + 10)].map { (min($0, 0.99) * 1000).rounded(.toNearestOrAwayFromZero) / 10 }
        var uniq: [Double] = []; for c in cands where !uniq.contains(c) { uniq.append(c) }
        return PotOddsDrill(pot: P, bet: B, answer: (ans * 1000).rounded(.toNearestOrAwayFromZero) / 10, options: shuffled(Array(uniq.prefix(4)), &rng))
    }

    /// Phân tích hand postflop (Hand Analyzer)
    public struct Analysis {
        public let equity: Double, exact: Bool, need: Double, bet: Double, pot: Double, spr: Double
        public let made: String, draws: [String], texture: String, inPosition: Bool, rangePct: Double
        public let recommendation: String, verdict: String, reasons: [String]
    }
    public static let postflopOrder = ["SB", "BB", "UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN"]

    public static func analyze(hero: [Card], board: [Card], range: [String: Double], heroPos: String, vilPos: String, pot P: Double, bet B: Double, stack: Double, equity er: EquityResult) -> Analysis {
        let eq = er.equity
        let need = B > 0 ? B / (P + 2 * B) : 0
        let draws = Board.draws(hero: hero, board: board), made = Board.madeDesc(hero: hero, board: board)
        let T = Board.texture(board)
        let ip = (postflopOrder.firstIndex(of: heroPos) ?? 0) > (postflopOrder.firstIndex(of: vilPos) ?? 0)
        var rec = "", vcls = "", why: [String] = []
        let isRiver = board.count == 5
        if B > 0 {
            why.append("Pot odds: call \(VN.num(B)) để tranh pot \(VN.num(P + 2 * B)) → cần \(VN.pct(need, 1)) equity; bạn có \(VN.pct(eq, 1)).")
            if eq >= 0.7 { rec = "Raise lấy value (hoặc call để giữ bluff của đối thủ nếu hand rất mạnh)"; vcls = "ok"; why.append("Equity rất cao so với range – raise xây pot và lấy value từ hand yếu hơn.") }
            else if eq >= need + 0.04 { rec = "Call"; vcls = "ok"; why.append("Equity vượt ngưỡng pot odds – call có EV dương.") }
            else if eq >= need - 0.04 { rec = isRiver ? "Sát ngưỡng – call/fold gần như ngang EV" : "Sát ngưỡng – call nếu có implied odds"; vcls = "mix"; why.append(!draws.isEmpty && !isRiver ? "Có draw → implied odds (thắng thêm khi trúng) có thể bù phần thiếu." : "Cân nhắc read về đối thủ: nếu họ bluff ít hơn GTO, fold; nếu bluff nhiều, call.") }
            else { rec = !draws.isEmpty && !isRiver && eq >= need * 0.75 ? "Fold hoặc raise semi-bluff (nếu có fold equity)" : "Fold"; vcls = "no"; why.append("Equity thấp hơn pot odds – call trực tiếp có EV âm.") }
        } else {
            if eq >= 0.65 { rec = "Bet value (50–75% pot)"; vcls = "ok"; why.append("Hand mạnh hơn phần lớn range – bet để lấy value và bảo vệ equity.") }
            else if eq >= 0.5 { rec = T.wet >= 3 ? "Bet vừa (33–50%) để bảo vệ hoặc check" : "Bet nhỏ (25–33%) hoặc check"; vcls = "mix"; why.append("Hand trung bình mạnh – sizing nhỏ giữ hand yếu hơn ở lại.") }
            else if !draws.isEmpty && !isRiver { rec = "Semi-bluff hoặc check"; vcls = "mix"; why.append("Có draw – bet tạo thêm fold equity, khi bị call vẫn có outs.") }
            else if eq >= 0.35 { rec = ip ? "Check back (hiện thực hóa equity)" : "Check"; vcls = "mix"; why.append("Có showdown value nhưng không đủ để bet value.") }
            else { rec = isRiver ? "Check, hoặc bluff nếu có blocker tốt" : "Check / cân nhắc bỏ cuộc"; vcls = "no"; why.append("Equity thấp – chỉ bet khi có lý do bluff rõ ràng (blocker, board có lợi cho range của bạn).") }
        }
        let spr = P > 0 ? stack / (P + B * 2) : 0
        why.append("SPR ≈ \(VN.num(spr, 1)): \(spr < 3 ? "thấp – top pair trở lên thường sẵn sàng all-in" : spr < 8 ? "trung bình – phổ biến trong tournament, cân nhắc kế hoạch stack-off" : "cao – hand trung bình nên kiểm soát pot").")
        why.append("Gần bubble hoặc bàn cuối, ICM làm việc mất chip đắt hơn thắng chip → chặt hơn khi call lớn/all-in.")
        why.append(ip ? "Có vị trí: bạn thấy hành động đối thủ trước, dễ hiện thực hóa equity hơn." : "Không có vị trí: nên đơn giản hóa, check nhiều hơn với hand trung bình.")
        why.append("Board \(T.level.lowercased())\(T.wet >= 3 ? " – equity dễ thay đổi, ưu tiên bảo vệ hand mạnh" : "").")
        return Analysis(equity: eq, exact: er.exact, need: need, bet: B, pot: P, spr: stack / max(P, 0.1), made: made, draws: draws, texture: "\(T.level), \(T.flushStatus)", inPosition: ip, rangePct: Hands.rangePct(range), recommendation: rec, verdict: vcls, reasons: why)
    }

    /// Ghi chú của Equity Calculator (`eqNotes`)
    public static func equityNotes(hero: [Card], board: [Card], result r: EquityResult, villainDesc: String) -> [String] {
        let e = r.equity
        var notes: [String] = []
        notes.append(e >= 0.65 ? "Hero là favorite rõ rệt (\(VN.pct(e, 0))) so với \(villainDesc)." : e >= 0.5 ? "Hero nhỉnh hơn (\(VN.pct(e, 0))) – lợi thế nhỏ." : e >= 0.35 ? "Hero là underdog nhẹ (\(VN.pct(e, 0))) – cần pot odds tốt hoặc fold equity." : "Hero là underdog lớn (\(VN.pct(e, 0))).")
        if board.count >= 3 && board.count < 5 {
            let dr = Board.draws(hero: hero, board: board)
            if !dr.isEmpty { notes.append("Draw hiện có: " + dr.joined(separator: ", ") + ".") }
            let T = Board.texture(board)
            notes.append("Board \(T.level.lowercased()) – \(T.wet >= 3 ? "equity sẽ thay đổi nhiều ở các street sau" : "equity tương đối ổn định qua các street").")
        }
        notes.append("So với pot odds: call bet \(e >= 0.333 ? "pot-size (cần 33%) có lãi" : e >= 0.25 ? "½ pot (cần 25%) có lãi, nhưng không đủ cho bet pot" : e >= 0.2 ? "⅓ pot (cần 20%) vẫn có lãi" : "cỡ nào cũng khó có lãi nếu không có implied odds").")
        return notes
    }
}
