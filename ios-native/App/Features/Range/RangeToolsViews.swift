import SwiftUI
import PokerCore

/// Chọn chart theo nhóm bàn · stack
struct ChartPicker: View {
    let title: String
    @Binding var chartID: String
    private let lib = ChartLibrary.shared
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundStyle(Theme.mute)
            Menu {
                ForEach(["9max", "8max"], id: \.self) { t in
                    ForEach(Stacks.all, id: \.self) { st in
                        Menu("\(t == "9max" ? "9-max" : "8-max") · \(st)bb") {
                            ForEach(lib.filter(t: t, st: st)) { c in Button(c.name) { chartID = c.id } }
                        }
                    }
                }
            } label: {
                let c = lib.chart(chartID)
                HStack {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(c?.name ?? "—").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.ink)
                        Text(c.map { "\($0.tableLabel) · \($0.st)bb" } ?? "").font(.caption2).foregroundStyle(Theme.mute)
                    }
                    Spacer()
                    Image(systemName: "chevron.up.chevron.down").font(.caption2).foregroundStyle(Theme.mute)
                }
                .padding(.horizontal, 10).padding(.vertical, 8)
                .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 8))
            }
        }
    }
}

struct RangeCompareView: View {
    @State private var a = "9max-40-UTG-rfi"
    @State private var b = "9max-40-BTN-rfi"
    @State private var sel: String? = nil
    private let lib = ChartLibrary.shared

    var body: some View {
        let A = lib.chart(a)!, B = lib.chart(b)!, cmp = RangeComparison(A, B)
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Panel {
                    HStack(spacing: 10) { ChartPicker(title: "Range A", chartID: $a); ChartPicker(title: "Range B", chartID: $b) }
                    FlowLayout(spacing: 6) {
                        ForEach(RangeComparison.presets.indices, id: \.self) { i in
                            let p = RangeComparison.presets[i]
                            Button(p.2) { a = p.0; b = p.1; sel = nil }.font(.caption.weight(.semibold)).padding(.horizontal, 10).padding(.vertical, 6).background(Theme.panel2, in: Capsule()).buttonStyle(.plain)
                        }
                    }
                }
                Panel {
                    MatrixView(style: { h in
                        var s = CellStyle()
                        switch cmp.cell(h) {
                        case .both: s.base = Theme.action("call")
                        case .onlyA: s.base = Color(hex: 0x5B8DEF)
                        case .onlyB: s.base = Color(hex: 0xE3892E)
                        case .none: break
                        }
                        if cmp.cell(h) != .none { s.text = .white }
                        return s
                    }, selected: sel) { h in sel = h }
                    HStack(spacing: 12) {
                        LegendDot(color: Theme.action("call"), text: "Cả hai"); LegendDot(color: Color(hex: 0x5B8DEF), text: "Chỉ A"); LegendDot(color: Color(hex: 0xE3892E), text: "Chỉ B")
                    }
                    Text("Tính hand có tần suất tiếp tục ≥ 50%. Chạm một ô để xem chi tiết.").font(.caption).foregroundStyle(Theme.mute)
                }
                Panel {
                    KVRow(key: "A: \(A.name) (\(A.tableLabel) \(A.st)bb)", value: "\(VN.num(cmp.widthA, 1))%")
                    KVRow(key: "B: \(B.name) (\(B.tableLabel) \(B.st)bb)", value: "\(VN.num(cmp.widthB, 1))%")
                    KVRow(key: "Chung", value: "\(cmp.both.count) loại hand · \(VN.num(RangeComparison.comboPct(cmp.both), 1))%")
                    KVRow(key: "Chỉ có ở A", value: "\(cmp.onlyA.count) · \(VN.num(RangeComparison.comboPct(cmp.onlyA), 1))%")
                    KVRow(key: "Chỉ có ở B", value: "\(cmp.onlyB.count) · \(VN.num(RangeComparison.comboPct(cmp.onlyB), 1))%")
                    if let s = sel {
                        Text(s).font(.title3.bold()).padding(.top, 6)
                        HStack(alignment: .top, spacing: 12) {
                            VStack(alignment: .leading) { Text("A").font(.caption).foregroundStyle(Theme.mute); FreqBars(freq: A.freq(s), keys: A.options.filter { $0 != "fold" } + ["fold"]) }
                            VStack(alignment: .leading) { Text("B").font(.caption).foregroundStyle(Theme.mute); FreqBars(freq: B.freq(s), keys: B.options.filter { $0 != "fold" } + ["fold"]) }
                        }
                    }
                    Text("Hand B thêm vào so với A").font(.subheadline.weight(.semibold)).padding(.top, 6)
                    Text(cmp.onlyB.isEmpty ? "—" : cmp.onlyB.joined(separator: ", ")).font(.caption)
                    Text("Hand A có mà B bỏ").font(.subheadline.weight(.semibold))
                    Text(cmp.onlyA.isEmpty ? "—" : cmp.onlyA.joined(separator: ", ")).font(.caption)
                    Bullets(items: cmp.insights, font: .caption)
                }
            }
            .padding()
        }
    }
}

struct LegendDot: View {
    let color: Color; let text: String
    var body: some View { HStack(spacing: 5) { RoundedRectangle(cornerRadius: 3).fill(color).frame(width: 12, height: 12); Text(text).font(.caption) } }
}

struct BoardRangeView: View {
    @State private var pairID = "btn-bb"
    @State private var cards: [String: [Card]] = ["board": Cards.parse("Ks7d2c")]
    @State private var active = "board"
    @State private var eq: Double? = nil
    @State private var computing = false
    @State private var showPicker = false
    private let lib = ChartLibrary.shared

    var body: some View {
        let pr = BoardRange.pairs.first { $0.id == pairID }!
        let hch = lib.chart(pr.hero)!, vch = lib.chart(pr.vil)!
        let hm = RangeAnalysis.rangeOf(hch, pr.heroMode), vm = RangeAnalysis.rangeOf(vch, pr.vilMode)
        let board = cards["board"] ?? []
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                controls(board: board)
                if board.count >= 3 {
                    analysis(hch: hch, vch: vch, pr: pr, hm: hm, vm: vm, board: board)
                } else {
                    Panel { Text("Chọn ít nhất 3 lá board.").foregroundStyle(Theme.mute) }
                }
            }
            .padding()
        }
    }

    @ViewBuilder func controls(board: [Card]) -> some View {
        Panel {
            LabeledPicker(title: "Cặp range", selection: $pairID, options: BoardRange.pairs.map { ($0.id, "\($0.label) (9-max, 40bb)") })
            FlowLayout(spacing: 6) {
                ForEach(BoardRange.presetBoards, id: \.self) { p in
                    Button(Cards.prettyList(Cards.parse(p))) { cards["board"] = Cards.parse(p); eq = nil }
                        .font(.caption.weight(.semibold)).padding(.horizontal, 10).padding(.vertical, 6).background(Theme.panel2, in: Capsule()).buttonStyle(.plain)
                }
            }
            HStack {
                CardRow(cards: board, size: .sm)
                Spacer()
                Button(showPicker ? "Ẩn bàn chọn" : "Chọn lá bài") { withAnimation { showPicker.toggle() } }.font(.subheadline)
                Button("Xóa") { cards["board"] = []; eq = nil }.font(.subheadline).foregroundStyle(Theme.bad)
            }
            if showPicker { CardPicker(groups: [.init(id: "board", title: "Board (3–5 lá)", max: 5)], selection: $cards, active: $active) }
        }
        .onChange(of: cards) { _, _ in eq = nil }
        .onChange(of: pairID) { _, _ in eq = nil }
    }

    @ViewBuilder func analysis(hch: Chart, vch: Chart, pr: BoardRange.Pair, hm: [String: Double], vm: [String: Double], board: [Card]) -> some View {
        let H = BoardRange.onBoard(hm, board), V = BoardRange.onBoard(vm, board)
        hitPanel(hch: hch, vch: vch, pr: pr, H: H, V: V, board: board)
        edgePanel(hn: hch.hero, vn: vch.hero, H: H, V: V, hm: hm, vm: vm, board: board)
    }

    func hitPanel(hch: Chart, vch: Chart, pr: BoardRange.Pair, H: BoardRange.Split, V: BoardRange.Split, board: [Card]) -> some View {
        let T = Board.texture(board), hn = hch.hero, vn = vch.hero
        let heroLabel: String = hn + " – " + (pr.heroMode == "cont" ? "range open" : "range " + RangeAnalysis.aggLabel(hch))
        let vilLabel: String = vn + " – " + (pr.vilMode == "call" ? "range call" : "range tiếp tục")
        let rows: [(String, BoardRange.Split)] = [(heroLabel, H), (vilLabel, V)]
        return Panel {
            Text("Range trúng board thế nào").font(.headline)
            Text("\(Cards.prettyList(board)) · \(T.level) · \(T.flushStatus)").font(.caption).foregroundStyle(Theme.mute)
            ForEach(rows, id: \.0) { item in
                let label = item.0, x = item.1
                Text(label).font(.subheadline.weight(.semibold))
                SegmentBar(parts: Self.segments(x), height: 24)
            }
            FlowLayout(spacing: 8) { ForEach(BoardRange.buckets.indices, id: \.self) { i in LegendDot(color: Color(hexString: BoardRange.buckets[i].hex), text: BoardRange.buckets[i].name) } }
            Grid(alignment: .leading, horizontalSpacing: 10, verticalSpacing: 6) {
                GridRow { Text("Nhóm hand").font(.caption.bold()); Text(hn).font(.caption.bold()).gridColumnAlignment(.trailing); Text(vn).font(.caption.bold()).gridColumnAlignment(.trailing) }
                ForEach(BoardRange.buckets.indices, id: \.self) { i in
                    GridRow {
                        Text(BoardRange.buckets[i].name).font(.caption)
                        Text(VN.pct(H.b[i], 1)).font(.caption.monospacedDigit()).foregroundStyle(i < 4 && H.b[i] > V.b[i] + 0.03 ? Theme.good : Theme.ink)
                        Text(VN.pct(V.b[i], 1)).font(.caption.monospacedDigit()).foregroundStyle(i < 4 && V.b[i] > H.b[i] + 0.03 ? Theme.good : Theme.ink)
                    }
                }
            }
        }
    }

    static func segments(_ x: BoardRange.Split) -> [(Double, Color, String)] {
        var out: [(Double, Color, String)] = []
        for i in x.b.indices {
            let v: Double = x.b[i]
            out.append((v, Color(hexString: BoardRange.buckets[i].hex), v > 0.07 ? VN.pct(v, 0) : ""))
        }
        return out
    }

    func edgePanel(hn: String, vn: String, H: BoardRange.Split, V: BoardRange.Split, hm: [String: Double], vm: [String: Double], board: [Card]) -> some View {
        Panel {
            Text("Lợi thế").font(.headline)
            KVRow(key: "Nut advantage (two pair+)", value: "\(hn) \(VN.pct(H.b[0], 1)) vs \(vn) \(VN.pct(V.b[0], 1))", color: H.b[0] > V.b[0] ? Theme.good : Theme.bad)
            KVRow(key: "Hand mạnh (top pair+)", value: "\(hn) \(VN.pct(H.b[0] + H.b[1], 1)) vs \(vn) \(VN.pct(V.b[0] + V.b[1], 1))")
            KVRow(key: "Air", value: "\(hn) \(VN.pct(H.b[5], 1)) vs \(vn) \(VN.pct(V.b[5], 1))")
            HStack {
                Text("Equity range vs range").font(.subheadline).foregroundStyle(Theme.mute)
                Spacer()
                if let eq { Text("\(hn) \(VN.pct(eq, 1))").font(.subheadline.bold()) }
                else { Button(computing ? "Đang tính…" : "Tính") { compute(hm, vm, board) }.disabled(computing).buttonStyle(.bordered) }
            }
            VStack(alignment: .leading, spacing: 4) {
                Text("Đọc kết quả:").font(.subheadline.bold())
                ForEach(BoardRange.reading(heroName: hn, vilName: vn, hero: H, vil: V, eq: eq), id: \.self) { Text($0).font(.subheadline) }
            }
            .padding(Space.m).frame(maxWidth: .infinity, alignment: .leading).background(Theme.goldBg, in: RoundedRectangle(cornerRadius: 10))
            Note(text: "Phân loại theo từng combo của range (có trọng số tần suất). Equity là Monte Carlo tới river. Range là dữ liệu minh họa (ChipEV), không phải solver.")
        }
    }

    func compute(_ hm: [String: Double], _ vm: [String: Double], _ board: [Card]) {
        computing = true
        Task.detached(priority: .userInitiated) {
            var rng = SystemRandom()
            let v = BoardRange.rangeVsRange(hm, vm, board: board, rng: &rng)
            await MainActor.run { eq = v; computing = false }
        }
    }
}

struct RangeReadView: View {
    @Environment(AppModel.self) private var app
    @State private var ex: RangeReadExercise = { var r = SystemRandom(); return RangeReadExercise.random(&r) }()

    var body: some View {
        let d = ex.result, ch = ex.chart
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Panel {
                    Tag(text: ch.name, color: Theme.gold)
                    Text("Chọn tất cả hand mà \(ch.hero) sẽ \(ex.label)").font(.title3.bold())
                    Text(ch.pre).font(.subheadline)
                    Text("Tính các hand có tần suất ≥ 50% trong range tham khảo. Bàn \(ch.tableLabel), stack \(ch.st)bb, BB ante.").font(.caption).foregroundStyle(Theme.mute)
                }
                Panel {
                    HStack { Text("Tô range").font(.headline); Spacer(); Text("Đã chọn \(ex.pick.count) ô · \(VN.num(ex.pickedPct, 1))% hand").font(.caption.monospacedDigit()).foregroundStyle(Theme.mute) }
                    MatrixView(style: { h in
                        var s = CellStyle()
                        let a = ex.answer.contains(h), p = ex.pick.contains(h)
                        if d == nil { if p { s.base = Theme.gold; s.text = .white } }
                        else if a && p { s.base = Theme.action("call"); s.text = .white }
                        else if a { s.border = Theme.bad }
                        else if p { s.base = Theme.bad; s.text = .white }
                        return s
                    }, onPaint: paintHandler, isPainted: { ex.pick.contains($0) })
                    if d != nil {
                        HStack(spacing: 12) { LegendDot(color: Theme.action("call"), text: "Đúng"); LegendDot(color: Theme.bad.opacity(0.3), text: "Bỏ sót (viền đỏ)"); LegendDot(color: Theme.bad, text: "Thừa") }
                    } else { Text("Chạm hoặc kéo để tô / bỏ tô nhiều ô.").font(.caption).foregroundStyle(Theme.mute) }
                }
                if let d {
                    Panel {
                        Text("\(d.score)%").font(.system(size: 44, weight: .heavy)).monospacedDigit()
                        Text("Độ khớp (Jaccard) giữa range bạn tô và range tham khảo").font(.caption).foregroundStyle(Theme.mute)
                        KVRow(key: "Đúng", value: "\(d.hit) ô", color: Theme.good)
                        KVRow(key: "Bỏ sót", value: "\(d.miss) ô", color: Theme.bad)
                        KVRow(key: "Thừa", value: "\(d.extra) ô", color: Theme.bad)
                        Text(ex.feedback(for: d)).font(.subheadline)
                        HStack {
                            Button("Bài mới") { newEx() }.buttonStyle(PrimaryButtonStyle())
                            Button("Xem trong Range Matrix") { app.openRange(chart: ch.id) }.buttonStyle(SecondaryButtonStyle())
                        }
                    }
                } else {
                    HStack {
                        Button("Nộp bài") { submit() }.buttonStyle(PrimaryButtonStyle(color: ex.pick.isEmpty ? Theme.mute : Theme.gold)).disabled(ex.pick.isEmpty)
                        Button("Xóa") { ex.pick.removeAll() }.buttonStyle(SecondaryButtonStyle())
                        Button("Đổi bài") { newEx() }.buttonStyle(SecondaryButtonStyle())
                    }
                }
                Note(text: "Điểm ≥ 70% được tính là đúng. 5 bài ≥ 80% mở khóa thành tựu Range Master.")
            }
            .padding()
        }
    }

    var paintHandler: ((String, Bool) -> Void)? {
        guard ex.result == nil else { return nil }
        return { h, on in if on { ex.pick.insert(h) } else { ex.pick.remove(h) } }
    }

    func newEx() { var r = SystemRandom(); ex = RangeReadExercise.random(&r) }

    func submit() {
        let r = ex.submit()
        let err = ex.error(for: r)
        app.update { p in p.range.append(Double(r.score)); if p.range.count > 200 { p.range.removeFirst() }; p.bump("range"); return [] }
        app.record(mod: "range", ok: r.score >= 70, score: Double(r.score) / 100, err: err)
        if r.score >= 80 { app.addXP(20, "Đọc range xuất sắc") }
    }
}
