import SwiftUI
import PokerCore

/// Ô nhập số dạng web `<input type=number>`
struct NumberField: View {
    let title: String
    @Binding var value: Double
    var disabled = false
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundStyle(Theme.mute)
            TextField(title, value: $value, format: .number)
                .keyboardType(.decimalPad)
                .textFieldStyle(.roundedBorder)
                .disabled(disabled)
                .accessibilityLabel(title)
        }
    }
}

struct Steps: View {
    let items: [String]
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            ForEach(items.indices, id: \.self) { i in
                HStack(alignment: .top, spacing: 8) {
                    Text("\(i + 1)").font(.caption.bold()).frame(width: 20, height: 20).background(Theme.panel2, in: Circle())
                    Text(md(items[i])).font(.subheadline).fixedSize(horizontal: false, vertical: true)
                }
            }
        }
    }
}

struct BigNumber: View {
    let title: String, value: String
    var color: Color = Theme.ink
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.caption).foregroundStyle(Theme.mute)
            Text(value).font(.system(size: 40, weight: .heavy)).monospacedDigit().foregroundStyle(color)
        }
    }
}

func signed(_ x: Double, _ d: Int = 2) -> String { (x >= 0 ? "+" : "") + VN.num(x, d) }

/// Thanh equity hai màu (`.eqbar`)
struct EqBar: View {
    let value: Double, color: Color, label: String
    var body: some View { SegmentBar(parts: [(min(1, max(0, value)), color, label), (max(0, 1 - value), Theme.panel2, "")], height: 22) }
}

// MARK: - Pot Odds

struct PotOddsView: View {
    @Environment(AppModel.self) private var app
    @State private var pot = 100.0
    @State private var bet = 50.0
    @State private var call = 50.0
    @State private var eq = 30.0
    @State private var callAuto = true
    @State private var outs = 9.0
    @State private var flop = true
    @State private var q: PokerMath.PotOddsDrill = { var r = SystemRandom(); return PokerMath.potOddsDrill(&r) }()
    @State private var qa: Double? = nil

    var body: some View {
        let C = callAuto ? bet : call, e = eq / 100
        let r = PokerMath.potOdds(pot: pot, bet: bet, call: C, equity: e)
        let o = PokerMath.outs(max(0, min(20, Int(outs))), flop: flop)
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Pot Odds = Số tiền Call / Tổng Pot sau khi Call. So sánh với equity để biết Call có lợi về mặt toán học hay không.").font(.caption).foregroundStyle(Theme.mute)
                Panel {
                    HStack(spacing: 10) { NumberField(title: "Pot hiện tại (trước bet)", value: $pot); NumberField(title: "Đối thủ bet", value: $bet) }
                    HStack(spacing: 10) {
                        NumberField(title: "Hero cần Call", value: callAuto ? .constant(bet) : $call, disabled: callAuto)
                        NumberField(title: "Equity của Hero (%)", value: $eq)
                    }
                    Toggle("Số tiền call = số tiền đối thủ bet", isOn: $callAuto).font(.subheadline)
                        .onChange(of: callAuto) { _, v in if !v { call = bet } }
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack {
                            ForEach(Array([(100.0, 50.0), (100, 100), (100, 33), (60, 45), (200, 300)].enumerated()), id: \.offset) { item in
                                let pb = item.element
                                Button("Pot \(VN.num(pb.0, 0)) · bet \(VN.num(pb.1, 0))") { pot = pb.0; bet = pb.1; call = pb.1 }
                                    .font(.caption.weight(.semibold)).buttonStyle(.bordered)
                            }
                        }
                    }
                    Text("Giải thích từng bước").font(.headline)
                    Steps(items: [
                        "Pot hiện tại: **\(VN.num(pot))**. Đối thủ bet: **\(VN.num(bet))**. Hero cần call: **\(VN.num(C))**.",
                        "Tổng pot sau khi Call = \(VN.num(pot)) + \(VN.num(bet)) + \(VN.num(C)) = **\(VN.num(r.total))**.",
                        "Pot Odds = \(VN.num(C)) / \(VN.num(r.total)) = **\(VN.pct(r.potOdds))** → đây là equity tối thiểu cần có.",
                        "Tỷ lệ tiền: bạn bỏ \(VN.num(C)) để thắng \(VN.num(pot + bet)) → **\(VN.num(r.ratio, 2)) : 1**.",
                        "Equity \(VN.num(e * 100))% \(e > r.potOdds ? ">" : e < r.potOdds ? "<" : "=") \(VN.pct(r.potOdds)) → \(e > r.potOdds ? "Call có EV dương" : e < r.potOdds ? "Call có EV âm" : "hòa vốn") (giả định không có hành động tiếp theo, không tính implied odds)."
                    ])
                }
                Panel {
                    BigNumber(title: "Equity tối thiểu cần có", value: VN.pct(r.potOdds))
                    EqBar(value: r.potOdds, color: Theme.bad, label: r.potOdds > 0.12 ? "Cần" : "")
                    EqBar(value: e, color: Theme.good, label: e > 0.12 ? "Có " + VN.pct(e, 0) : "")
                    Verdict(kind: e > r.potOdds ? "ok" : e < r.potOdds ? "no" : "mix", text: "Kết luận: " + (e > r.potOdds ? "CALL – có lợi về mặt toán học" : e < r.potOdds ? "FOLD – không đủ equity" : "Hòa vốn (EV = 0)"))
                    KVRow(key: "Pot odds", value: VN.pct(r.potOdds))
                    KVRow(key: "Tỷ lệ", value: "\(VN.num(r.ratio, 2)) : 1")
                    KVRow(key: "EV(Call)", value: signed(r.ev), color: r.ev >= 0 ? Theme.good : Theme.bad)
                    KVRow(key: "MDF (người phòng thủ)", value: r.mdf.map { VN.pct($0) } ?? "—")
                    Text("EV(Call) = Equity × (Pot + Bet) − (1 − Equity) × Call = \(VN.num(e, 2)) × \(VN.num(pot + bet)) − \(VN.num(1 - e, 2)) × \(VN.num(C)).").font(.caption).foregroundStyle(Theme.mute)
                }
                Panel {
                    Text("Outs → Equity (quy tắc 2 & 4)").font(.headline)
                    HStack(spacing: 10) {
                        NumberField(title: "Số outs", value: $outs)
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Đang ở").font(.caption).foregroundStyle(Theme.mute)
                            Picker("Đang ở", selection: $flop) { Text("Flop (còn 2 lá)").tag(true); Text("Turn (còn 1 lá)").tag(false) }.pickerStyle(.segmented)
                        }
                    }
                    KVRow(key: "Quy tắc \(flop ? "4" : "2") (ước lượng)", value: "\(VN.num(o.rule, 0))%")
                    KVRow(key: "Chính xác – tới lá kế tiếp", value: VN.pct(o.nextCard))
                    if let tr = o.toRiver { KVRow(key: "Chính xác – tới river (all-in)", value: VN.pct(tr)) }
                    Text("Outs thường gặp: flush draw 9 · open-ended 8 · gutshot 4 · 2 overcard 6 · flush draw + OESD 15.").font(.caption).foregroundStyle(Theme.mute)
                }
                Panel {
                    HStack { Text("Luyện nhanh").font(.headline); Spacer(); Tag(text: "+10 XP mỗi câu đúng", color: Theme.gold) }
                    Text(md("Pot **\(q.pot)**, đối thủ bet **\(q.bet)**. Equity tối thiểu để call là?"))
                    ForEach(q.options, id: \.self) { v in
                        ChoiceButton(text: VN.num(v, 1) + "%", state: qa == nil ? nil : v == q.answer ? true : v == qa ? false : nil, disabled: qa != nil) { answer(v) }
                    }
                    if qa != nil {
                        Text(md("\(q.bet) / (\(q.pot) + \(q.bet) + \(q.bet)) = \(q.bet) / \(q.pot + 2 * q.bet) = **\(VN.num(q.answer, 1))%**")).font(.subheadline)
                        Button("Câu tiếp") { var r = SystemRandom(); q = PokerMath.potOddsDrill(&r); qa = nil }.buttonStyle(PrimaryButtonStyle())
                    }
                }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
        .screenBackground()
        .navigationTitle("Pot Odds")
        .navigationBarTitleDisplayMode(.inline)
    }

    func answer(_ v: Double) {
        guard qa == nil else { return }
        qa = v
        let ok = v == q.answer
        app.bump("quiz")
        app.record(mod: "math", ok: ok, score: ok ? 1 : 0, err: ok ? nil : "Poor Pot Odds", tag: "potodds")
    }
}

// MARK: - Equity

struct RangePresetPicker: View {
    let title: String
    @Binding var key: String
    var allowCustom = true
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundStyle(Theme.mute)
            Menu {
                Button("Mọi hand (100%)") { key = "all" }
                ForEach(PresetRange.groups, id: \.self) { g in
                    Menu(g.title) { ForEach(g.options, id: \.self) { o in Button(o.label) { key = o.key } } }
                }
                if allowCustom { Button("Tự nhập range…") { key = "custom" } }
            } label: {
                HStack {
                    Text(PresetRange.label(key)).font(.subheadline).foregroundStyle(Theme.ink).multilineTextAlignment(.leading)
                    Spacer()
                    Image(systemName: "chevron.up.chevron.down").font(.caption2).foregroundStyle(Theme.mute)
                }
                .padding(.horizontal, 10).padding(.vertical, 8)
                .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 8))
            }
        }
    }
}

struct EquityView: View {
    @Environment(AppModel.self) private var app
    @State private var cards: [String: [Card]] = ["hero": Cards.parse("AsQs"), "vil": [], "board": Cards.parse("Ks7d2c")]
    @State private var active = "hero"
    @State private var rangeMode = true
    @State private var preset = "9max-40-BTN-rfi:cont"
    @State private var rtext = Hands.rangeToText(PresetRange.range("9max-40-BTN-rfi:cont"))
    @State private var result: EquityOutcome? = nil
    @State private var busy = false

    struct EquityOutcome { let r: Result<EquityResult, EquityError>; let notes: [String] }

    var groups: [CardPicker.Group] {
        rangeMode ? [.init(id: "hero", title: "Hero", max: 2), .init(id: "board", title: "Board", max: 5)]
                  : [.init(id: "hero", title: "Hero", max: 2), .init(id: "vil", title: "Villain", max: 2), .init(id: "board", title: "Board", max: 5)]
    }

    var body: some View {
        let rm = Hands.parseRange(rtext)
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Tính equity thật bằng engine đánh giá 7 lá: liệt kê chính xác khi có thể, hoặc mô phỏng Monte Carlo 40.000 lần (sai số khoảng ±0,5%).").font(.caption).foregroundStyle(Theme.mute)
                Panel {
                    HStack { Text("Villain").font(.headline); Spacer()
                        Picker("Villain", selection: $rangeMode) { Text("Hand cụ thể").tag(false); Text("Range").tag(true) }.pickerStyle(.segmented).frame(width: 220)
                    }
                    .onChange(of: rangeMode) { _, v in result = nil; if v { cards["vil"] = []; if active == "vil" { active = "hero" } } }
                    if rangeMode {
                        RangePresetPicker(title: "Range mẫu", key: $preset)
                            .onChange(of: preset) { _, v in if v != "custom" { rtext = Hands.rangeToText(PresetRange.range(v)) }; result = nil }
                        Text("Range (ký hiệu: 22+, A2s+, KTs+, AJo+, QJs@50)").font(.caption).foregroundStyle(Theme.mute)
                        TextField("Range", text: Binding(get: { rtext }, set: { rtext = $0; preset = "custom"; result = nil }), axis: .vertical)
                            .lineLimit(3...6).font(.footnote.monospaced()).textFieldStyle(.roundedBorder)
                            .autocorrectionDisabled().textInputAutocapitalization(.never)
                        Text("\(VN.num(Hands.rangePct(rm), 1))% hand · \(VN.num(Hands.rangePct(rm) * 13.26, 0)) combo (có trọng số)").font(.caption.monospacedDigit()).foregroundStyle(Theme.mute)
                    }
                    HStack { Spacer(); Button("Xóa tất cả") { cards = ["hero": [], "vil": [], "board": []]; active = "hero"; result = nil }.font(.subheadline) }
                    CardPicker(groups: groups, selection: $cards, active: $active)
                        .onChange(of: cards) { _, _ in result = nil }
                    Button(busy ? "Đang tính…" : "Tính Equity") { run(rm) }.buttonStyle(PrimaryButtonStyle()).disabled(busy)
                }
                Panel {
                    if let res = result {
                        switch res.r {
                        case .failure(let e): Verdict(kind: "no", text: e.localizedDescription)
                        case .success(let r):
                            HStack(alignment: .top) {
                                BigNumber(title: "Equity của Hero", value: VN.pct(r.equity))
                                Spacer()
                                Tag(text: r.exact ? "Chính xác · \(VN.num(Double(r.n), 0)) board" : "Monte Carlo · \(VN.num(Double(r.n), 0)) lần", color: r.exact ? Theme.gold : Theme.mute)
                            }
                            SegmentBar(parts: [(r.win, Theme.good, r.win > 0.1 ? "Hero " + VN.pct(r.win, 0) : ""), (r.tie, Theme.mute, ""), (r.lose, Theme.bad, r.lose > 0.1 ? "Villain " + VN.pct(r.lose, 0) : "")], height: 24)
                            KVRow(key: "Hero thắng", value: VN.pct(r.win))
                            KVRow(key: "Villain thắng", value: VN.pct(r.lose))
                            KVRow(key: "Hòa (tie)", value: VN.pct(r.tie))
                            KVRow(key: "Equity Villain", value: VN.pct(r.villainEquity))
                            Text("Hand cuối cùng của Hero").font(.headline)
                            ForEach(r.cats.indices, id: \.self) { i in
                                if r.cats[i] > 0.004 {
                                    HStack {
                                        Text(Evaluator.categoryNames[i]).font(.caption).frame(width: 150, alignment: .leading)
                                        ProgressBar(value: r.cats[i])
                                        Text(VN.pct(r.cats[i], 0)).font(.caption.monospacedDigit()).frame(width: 44, alignment: .trailing)
                                    }
                                }
                            }
                            Text("Phân tích").font(.headline)
                            Bullets(items: res.notes, font: .caption)
                            Note(text: (r.exact ? "Kết quả liệt kê chính xác mọi lá còn lại." : "Kết quả mô phỏng: mỗi lần chạy có thể lệch nhẹ.") + " Equity là “raw equity” – chưa tính khả năng hiện thực hóa (vị trí, bet sau đó).")
                        }
                    } else {
                        Text("Chọn Hero hand, Villain (hand hoặc range) và board, rồi bấm Tính Equity.").foregroundStyle(Theme.mute)
                    }
                }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
        .screenBackground()
        .navigationTitle("Equity")
        .navigationBarTitleDisplayMode(.inline)
    }

    func run(_ rm: [String: Double]) {
        let hero = cards["hero"] ?? [], board = cards["board"] ?? [], vil = cards["vil"] ?? []
        func fail(_ s: String) { result = EquityOutcome(r: .failure(.message(s)), notes: []) }
        if hero.count < 2 { return fail("Chọn đủ 2 lá cho Hero.") }
        if board.count > 0 && board.count < 3 { return fail("Board cần 0, 3, 4 hoặc 5 lá.") }
        let villain: Villain, desc: String
        if !rangeMode {
            if vil.count < 2 { return fail("Chọn đủ 2 lá cho Villain.") }
            villain = .cards(vil); desc = Cards.prettyList(vil)
        } else {
            if rm.isEmpty { return fail("Range trống hoặc sai cú pháp.") }
            villain = .combos(Hands.rangeToCombos(rm)); desc = "range đối thủ (\(VN.num(Hands.rangePct(rm), 0))% hand)"
        }
        busy = true
        Task.detached(priority: .userInitiated) {
            let r = Equity.calc(hero: hero, villain: villain, board: board, iterations: 40_000)
            let notes = (try? r.get()).map { PokerMath.equityNotes(hero: hero, board: board, result: $0, villainDesc: desc) } ?? []
            await MainActor.run { result = EquityOutcome(r: r, notes: notes); busy = false; app.bump("ev") }
        }
    }
}

// MARK: - EV & Bluff

struct EVView: View {
    @Environment(AppModel.self) private var app
    @State private var tab = "ev"
    @State private var mode = "call"
    @State private var pot = 100.0
    @State private var bet = 50.0
    @State private var eq = 30.0
    @State private var bpot = 100.0
    @State private var bsize = 75.0
    @State private var fe = 40.0
    @State private var beq = 30.0
    @State private var blPot = 100.0
    @State private var blB = 75.0
    @State private var blF = 50.0
    @State private var counted = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Tính Expected Value cho Call, Bet/Semi-bluff và Bluff thuần. Mọi công thức được giải thích từng bước.").font(.caption).foregroundStyle(Theme.mute)
                Picker("Công cụ", selection: $tab) { Text("EV Calculator").tag("ev"); Text("Bluff Calculator").tag("bluff") }.pickerStyle(.segmented)
                if tab == "ev" { evPage } else { bluffPage }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
        .screenBackground()
        .navigationTitle("EV & Bluff")
        .navigationBarTitleDisplayMode(.inline)
        .onChange(of: [pot, bet, eq, bpot, bsize, fe, beq, blPot, blB, blF]) { _, _ in if !counted { counted = true; app.bump("ev") } }
    }

    @ViewBuilder var evPage: some View {
        Picker("Loại", selection: $mode) { Text("Call").tag("call"); Text("Bet / Semi-bluff").tag("bet") }.pickerStyle(.segmented)
        if mode == "call" {
            let e = eq / 100, r = PokerMath.callEV(pot: pot, bet: bet, equity: e)
            Panel {
                HStack(spacing: 10) { NumberField(title: "Pot (trước bet)", value: $pot); NumberField(title: "Đối thủ bet (= số tiền Call)", value: $bet) }
                NumberField(title: "Equity của Hero (%)", value: $eq)
                Text("Cách tính").font(.headline)
                Steps(items: [
                    "Khi thắng (\(VN.pct(e, 0))): nhận Pot + Bet = \(VN.num(pot + bet)) → \(VN.num(e, 2)) × \(VN.num(pot + bet)) = **\(VN.num(r.win, 2))**",
                    "Khi thua (\(VN.pct(1 - e, 0))): mất số tiền Call \(VN.num(bet)) → \(VN.num(1 - e, 2)) × \(VN.num(bet)) = **\(VN.num(r.lose, 2))**",
                    "EV(Call) = \(VN.num(r.win, 2)) − \(VN.num(r.lose, 2)) = **\(VN.num(r.ev, 2))**. EV(Fold) = 0.",
                    "Equity hòa vốn = \(VN.num(bet)) / (\(VN.num(pot)) + 2 × \(VN.num(bet))) = **\(VN.pct(r.need))**"
                ])
            }
            Panel {
                BigNumber(title: "EV(Call)", value: signed(r.ev), color: r.ev >= 0 ? Theme.good : Theme.bad)
                Verdict(kind: r.ev > 0 ? "ok" : r.ev < 0 ? "no" : "mix", text: r.ev > 0 ? "Call tốt hơn Fold" : r.ev < 0 ? "Fold tốt hơn Call" : "Call và Fold như nhau")
                KVRow(key: "EV(Fold)", value: "0")
                KVRow(key: "Equity cần", value: VN.pct(r.need))
                KVRow(key: "Equity hiện có", value: VN.pct(e))
                Note(text: "Giả định: không còn hành động sau đó (all-in hoặc river). Implied odds có thể làm call có lợi hơn ở flop/turn.")
            }
        } else {
            let r = PokerMath.betEV(pot: bpot, bet: bsize, foldEquity: fe / 100, equity: beq / 100)
            let f = fe / 100, e = beq / 100
            Panel {
                HStack(spacing: 10) { NumberField(title: "Pot", value: $bpot); NumberField(title: "Bet", value: $bsize) }
                HStack(spacing: 10) { NumberField(title: "Fold Equity – % đối thủ fold", value: $fe); NumberField(title: "Equity khi bị Call (%)", value: $beq) }
                Text("Cách tính").font(.headline)
                Steps(items: [
                    "Đối thủ fold (\(VN.pct(f, 0))): thắng Pot → \(VN.num(f, 2)) × \(VN.num(bpot)) = **\(VN.num(r.evFold, 2))**",
                    "Bị call: pot cuối = \(VN.num(bpot)) + 2 × \(VN.num(bsize)) = \(VN.num(bpot + 2 * bsize)). EV khi bị call = \(VN.num(e, 2)) × \(VN.num(bpot + 2 * bsize)) − \(VN.num(bsize)) = \(VN.num(r.called, 2))",
                    "Nhân xác suất bị call: \(VN.num(1 - f, 2)) × \(VN.num(r.called, 2)) = **\(VN.num(r.evCall, 2))**",
                    "EV(Bet) = \(VN.num(r.evFold, 2)) + \(VN.num(r.evCall, 2)) = **\(VN.num(r.ev, 2))**"
                ])
            }
            Panel {
                BigNumber(title: "EV(Bet)", value: signed(r.ev), color: r.ev >= 0 ? Theme.good : Theme.bad)
                KVRow(key: "Phần từ fold equity", value: VN.num(r.evFold, 2))
                KVRow(key: "Phần khi bị call", value: VN.num(r.evCall, 2))
                KVRow(key: "EV(Check) ước lượng*", value: VN.num(r.evCheck, 2))
                KVRow(key: "Fold cần để bluff thuần hòa vốn", value: VN.pct(r.alpha))
                Verdict(kind: r.ev > r.evCheck ? "ok" : "mix", text: r.ev > r.evCheck ? "Bet có EV cao hơn Check (theo giả định)" : "Check có EV ngang hoặc cao hơn Bet")
                Note(text: "* EV(Check) giả định hai bên check tới showdown và Hero nhận Equity × Pot. Mô hình không tính việc bị raise.")
            }
        }
    }

    @ViewBuilder var bluffPage: some View {
        let fr = blF / 100, r = PokerMath.bluff(pot: blPot, bet: blB, fold: fr)
        Panel {
            HStack(spacing: 10) { NumberField(title: "Pot", value: $blPot); NumberField(title: "Số tiền Bluff", value: $blB) }
            NumberField(title: "Tỷ lệ Fold của đối thủ (%)", value: $blF)
            Steps(items: [
                "Break-even fold % = Bluff / (Pot + Bluff) = \(VN.num(blB)) / \(VN.num(blPot + blB)) = **\(VN.pct(r.breakEven))**",
                "EV(Bluff) = Fold% × Pot − (1 − Fold%) × Bluff = \(VN.num(fr, 2)) × \(VN.num(blPot)) − \(VN.num(1 - fr, 2)) × \(VN.num(blB)) = **\(VN.num(r.ev, 2))**",
                "Điều kiện để bluff có EV dương: đối thủ fold **nhiều hơn \(VN.pct(r.breakEven))**."
            ])
            Text("Bảng sizing tham khảo").font(.headline)
            Grid(alignment: .trailing, horizontalSpacing: 10, verticalSpacing: 6) {
                GridRow { Text("Sizing").gridColumnAlignment(.leading); Text("Fold cần"); Text("Bluff % cân bằng (river)"); Text("MDF") }.font(.caption.bold()).foregroundStyle(Theme.mute)
                ForEach(PokerMath.bluffSizes, id: \.self) { s in
                    let hi = blPot > 0 && abs(blB / blPot - s) < 0.04
                    GridRow {
                        Text("\(VN.num(s * 100, 0))% pot").gridColumnAlignment(.leading)
                        Text(VN.pct(s / (1 + s))); Text(VN.pct(s / (1 + 2 * s))); Text(VN.pct(1 / (1 + s)))
                    }
                    .font(.caption.monospacedDigit().weight(hi ? .bold : .regular)).foregroundStyle(hi ? Theme.gold : Theme.ink)
                }
            }
        }
        Panel {
            BigNumber(title: "Break-even fold percentage", value: VN.pct(r.breakEven))
            EqBar(value: r.breakEven, color: Theme.gold, label: r.breakEven > 0.15 ? "Cần " + VN.pct(r.breakEven, 0) : "")
            EqBar(value: fr, color: fr > r.breakEven ? Theme.good : Theme.bad, label: fr > 0.15 ? "Fold " + VN.pct(fr, 0) : "")
            BigNumber(title: "EV(Bluff)", value: signed(r.ev), color: r.ev >= 0 ? Theme.good : Theme.bad)
            Verdict(kind: r.ev > 0 ? "ok" : r.ev < 0 ? "no" : "mix", text: r.ev > 0 ? "Bluff có lợi" : r.ev < 0 ? "Bluff không có lợi – đối thủ fold chưa đủ" : "Hòa vốn")
            Note(text: "Áp dụng cho bluff thuần (không còn equity khi bị call). Với semi-bluff, dùng tab EV Calculator → Bet.")
        }
    }
}

// MARK: - Hand Analyzer

struct AnalyzerView: View {
    @Environment(AppModel.self) private var app
    @State private var hpos = "BTN"
    @State private var vpos = "BB"
    @State private var preset = "9max-40-BB-vs-BTN:call"
    @State private var pot = 5.9
    @State private var bet = 0.0
    @State private var stack = 36.8
    @State private var cards: [String: [Card]] = ["hero": Cards.parse("AhJh"), "board": Cards.parse("Jd8h4c")]
    @State private var active = "hero"
    @State private var res: Result<PokerMath.Analysis, EquityError>? = nil
    @State private var resCards: ([Card], [Card]) = ([], [])
    @State private var busy = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Nhập hand, board và range đối thủ (range tournament 9-max/8-max). Hệ thống tính equity thật, pot odds, SPR, draw và đưa ra gợi ý theo nguyên lý GTO (ChipEV).").font(.caption).foregroundStyle(Theme.mute)
                Tag(text: "Phân tích lý thuyết – không phải solver output", color: Theme.warn)
                Panel {
                    HStack(spacing: 10) {
                        LabeledPicker(title: "Vị trí Hero", selection: $hpos, options: Positions.nine.map { ($0, $0) })
                        LabeledPicker(title: "Vị trí Villain", selection: $vpos, options: Positions.nine.map { ($0, $0) })
                    }
                    RangePresetPicker(title: "Range Villain (dựa trên action preflop)", key: $preset, allowCustom: false)
                    HStack(spacing: 10) {
                        NumberField(title: "Pot hiện tại (bb)", value: $pot)
                        NumberField(title: "Villain bet (0 nếu chưa bet)", value: $bet)
                        NumberField(title: "Effective stack (bb)", value: $stack)
                    }
                    HStack { Spacer(); Button("Xóa") { cards = ["hero": [], "board": []]; active = "hero" }.font(.subheadline) }
                    CardPicker(groups: [.init(id: "hero", title: "Hero hand", max: 2), .init(id: "board", title: "Board (3–5 lá)", max: 5)], selection: $cards, active: $active)
                    Button(busy ? "Đang phân tích…" : "Phân tích hand") { run() }.buttonStyle(PrimaryButtonStyle()).disabled(busy)
                }
                .onChange(of: [hpos, vpos, preset]) { _, _ in res = nil }
                .onChange(of: [pot, bet, stack]) { _, _ in res = nil }
                .onChange(of: cards) { _, _ in res = nil }
                Panel {
                    switch res {
                    case .none:
                        Text("Ví dụ điền sẵn (MTT 9-max, 40bb): A♥J♥ (top pair + backdoor flush draw) trên J♦8♥4♣ vs range BB call. Bấm “Phân tích hand”.").foregroundStyle(Theme.mute)
                    case .failure(let e)?:
                        Verdict(kind: "no", text: e.localizedDescription)
                    case .success(let r)?:
                        HStack { CardRow(cards: resCards.0, size: .lg); Spacer(); CardRow(cards: resCards.1, size: .sm) }
                        HStack(spacing: 10) {
                            StatTile(title: "Equity vs range", value: VN.pct(r.equity, 0), sub: r.exact ? "chính xác" : "Monte Carlo")
                            StatTile(title: r.bet > 0 ? "Equity cần để call" : "SPR", value: r.bet > 0 ? VN.pct(r.need, 0) : VN.num(r.spr, 1), sub: r.bet > 0 ? "call \(VN.num(r.bet)) vào pot \(VN.num(r.pot + 2 * r.bet))" : "stack / pot")
                        }
                        Text("Tóm tắt").font(.headline)
                        KVRow(key: "Hand hiện tại", value: r.made)
                        KVRow(key: "Draw", value: r.draws.isEmpty ? "Không" : r.draws.joined(separator: ", "))
                        KVRow(key: "Board", value: r.texture)
                        KVRow(key: "Vị trí", value: r.inPosition ? "Hero in position" : "Hero out of position")
                        KVRow(key: "Range Villain", value: "\(VN.num(r.rangePct, 0))% hand")
                        Verdict(kind: r.verdict, text: "Gợi ý: " + r.recommendation)
                        Bullets(items: r.reasons, font: .caption)
                        Note(text: "Gợi ý dựa trên equity thật và các nguyên lý GTO chung (pot odds, range/nut advantage, SPR). Không thay thế dữ liệu solver.")
                    }
                }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
        .screenBackground()
        .navigationTitle("Hand Analyzer")
        .navigationBarTitleDisplayMode(.inline)
    }

    func run() {
        let hero = cards["hero"] ?? [], board = cards["board"] ?? []
        guard hero.count == 2, board.count >= 3 else { res = .failure(.message("Chọn 2 lá cho Hero và ít nhất 3 lá board.")); return }
        busy = true
        let m = PresetRange.range(preset), hp = hpos, vp = vpos, P = pot, B = bet, S = stack
        Task.detached(priority: .userInitiated) {
            let er = Equity.calc(hero: hero, villain: .combos(Hands.rangeToCombos(m)), board: board, iterations: 30_000)
            let out = er.map { PokerMath.analyze(hero: hero, board: board, range: m, heroPos: hp, vilPos: vp, pot: P, bet: B, stack: S, equity: $0) }
            await MainActor.run { resCards = (hero, board); res = out; busy = false; if case .success = out { app.bump("ev") } }
        }
    }
}
