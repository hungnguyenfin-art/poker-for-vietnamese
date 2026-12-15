import SwiftUI
import PokerCore

/// Tab "Range": 4 chế độ giống Web – phân tích, so sánh, trên board, luyện đọc
struct RangeHubView: View {
    @Environment(AppModel.self) private var app
    @State private var mode = 0
    @State private var analysis = RangeAnalysisState()

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                Picker("Chế độ", selection: $mode) {
                    Text("Phân tích").tag(0); Text("So sánh").tag(1); Text("Trên board").tag(2); Text("Luyện đọc").tag(3)
                }
                .pickerStyle(.segmented)
                .padding(.horizontal).padding(.vertical, 8)
                switch mode {
                case 0: RangeMatrixScreen(state: $analysis)
                case 1: RangeCompareView()
                case 2: BoardRangeView()
                default: RangeReadView()
                }
            }
            .screenBackground()
            .navigationTitle("Range Matrix 13×13")
            .navigationBarTitleDisplayMode(.inline)
        }
        .onAppear(perform: consumeFocus)
        .onChange(of: app.rangeFocus) { _, _ in consumeFocus() }
    }

    func consumeFocus() {
        guard let f = app.rangeFocus, let ch = ChartLibrary.shared.chart(f.chart) else { return }
        if f.tab == 3 { mode = 3 } else {
            analysis.table = ch.t; analysis.stack = ch.st; analysis.pos = "all"; analysis.grp = "all"
            analysis.chartID = ch.id; analysis.selected = f.hand; mode = 0
        }
        app.rangeFocus = nil
    }
}

struct RangeAnalysisState {
    var table = "9max"
    var stack = 40
    var pos = "all"
    var grp = "all"
    var highlight = "all"
    var chartID = "9max-40-BTN-rfi"
    var selected: String?
}

struct RangeMatrixScreen: View {
    @Binding var state: RangeAnalysisState
    @State private var rvr: [String: RVR] = [:]
    @State private var computing = false
    private let lib = ChartLibrary.shared
    struct RVR { let eq: Double, hi: Double, lo: Double }

    var list: [Chart] { lib.charts.filter { $0.t == state.table && $0.st == state.stack && (state.pos == "all" || $0.hero == state.pos) && (state.grp == "all" || $0.grp == state.grp) } }
    var chart: Chart {
        if let c = lib.chart(state.chartID), list.contains(c) { return c }
        return list.first ?? lib.chart(state.chartID) ?? lib.charts[0]
    }

    var body: some View {
        let ch = chart
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                filters
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(list) { c in
                            Button(c.name) { state.chartID = c.id; state.selected = nil; Haptics.select() }
                                .font(.caption.weight(.semibold)).padding(.horizontal, 10).padding(.vertical, 7)
                                .background(c.id == ch.id ? Theme.gold : Theme.panel2, in: Capsule())
                                .foregroundStyle(c.id == ch.id ? Color.white : Theme.ink)
                        }
                    }
                }
                if list.isEmpty { Text("Không có range cho bộ lọc này.").font(.subheadline).foregroundStyle(Theme.mute) }
                Panel {
                    HStack { Text(ch.name).font(.headline); Spacer(); DemoBadge() }
                    MatrixView(style: MatrixView.chartStyle(ch, highlight: state.highlight), selected: state.selected) { h in state.selected = h }
                    ChartLegend(chart: ch)
                    Text("Chạm vào một ô để phân tích sâu hand đó.").font(.caption).foregroundStyle(Theme.mute)
                }
                Panel {
                    Text("Tình huống").font(.headline)
                    Text("\(ch.tableLabel) · \(ch.st)bb · \(ch.pre)").font(.subheadline)
                    Text(ch.why).font(.caption).foregroundStyle(Theme.mute)
                }
                overview(ch)
                Note(text: "Range tham khảo cho tournament (ChipEV, BB ante 1bb, open 2.2bb ở 40bb, 2.1bb ở 30bb, 2bb ở 25bb và 20bb; 3-bet ở 25bb và 20bb là all-in), được tạo từ thứ tự sức mạnh hand tính bằng engine equity và tỷ lệ range theo vị trí. Đây là dữ liệu huấn luyện minh họa, không phải output của solver, và chưa tính ICM.")
            }
            .padding()
        }
        .sheet(item: Binding(get: { state.selected.map { SelectedHand(h: $0) } }, set: { state.selected = $0?.h })) { sel in
            HandAnalysisSheet(chart: ch, hand: sel.h)
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
    }

    struct SelectedHand: Identifiable { let h: String; var id: String { h } }

    var filters: some View {
        Panel {
            Grid(alignment: .leading, horizontalSpacing: 10, verticalSpacing: 10) {
                GridRow {
                    LabeledPicker(title: "Bàn", selection: $state.table, options: [("9max", "9-max"), ("8max", "8-max")])
                    LabeledPicker(title: "Stack depth", selection: $state.stack, options: Stacks.all.map { ($0, Stacks.label($0)) })
                }
                GridRow {
                    LabeledPicker(title: "Position", selection: $state.pos, options: [("all", "Tất cả")] + Positions.list(state.table).map { ($0, $0) })
                    LabeledPicker(title: "Facing action", selection: $state.grp, options: [("all", "Tất cả"), ("RFI", "Chưa ai vào pot"), ("vsOpen", "Đối mặt Open / All-in"), ("vs3bet", "Đối mặt 3-Bet")])
                }
                GridRow {
                    LabeledPicker(title: "Action", selection: $state.highlight, options: [("all", "Hiện tất cả")] + ["raise", "allin", "call", "3bet"].map { ($0, "Chỉ \(Act.label($0))") })
                    Color.clear.frame(height: 1)
                }
            }
        }
        .onChange(of: state.table) { _, t in if state.pos != "all" && !Positions.list(t).contains(state.pos) { state.pos = "all" }; state.selected = nil }
        .onChange(of: state.stack) { _, _ in state.selected = nil }
    }

    func overview(_ ch: Chart) -> some View {
        let comp = RangeAnalysis.composition(RangeAnalysis.rangeOf(ch))
        let P = Positions.list(ch.t)
        let curve: [(String, Chart)] = ch.grp == "RFI"
            ? P.dropLast().compactMap { p in lib.chart("\(ch.t)-\(ch.st)-\(p)-rfi").map { (p, $0) } }
            : lib.charts.filter { $0.t == ch.t && $0.st == ch.st && $0.hero == ch.hero && $0.grp == ch.grp }.map { ("vs \($0.vil)", $0) }
        let widths = curve.map { Hands.rangePct(RangeAnalysis.rangeOf($0.1)) }
        let mx = max(widths.max() ?? 1, 1)
        let edge = RangeAnalysis.mixedHands(ch)
        let opp = RangeAnalysis.oppRange(ch)
        return Panel {
            HStack { Text("Phân tích range: \(ch.name)").font(.headline); Spacer(); Tag(text: "\(ch.tableLabel) · \(ch.st)bb") }
            Text("Cấu trúc range tiếp tục").font(.subheadline.weight(.semibold))
            ForEach(RangeAnalysis.categoryNames, id: \.self) { k in
                if let v = comp.out[k], v > 0 {
                    HStack(spacing: 8) {
                        Text(k).font(.caption).frame(width: 130, alignment: .leading)
                        ProgressBar(value: v / comp.total)
                        Text("\(VN.pct(v / comp.total, 0)) · \(VN.num(v, 0))").font(.caption.monospacedDigit()).frame(width: 78, alignment: .trailing)
                    }
                }
            }
            Text("Tỷ lệ theo số combo (có trọng số tần suất).").font(.caption2).foregroundStyle(Theme.mute)
            Text(ch.grp == "RFI" ? "Độ rộng range open theo vị trí" : "Độ rộng phòng thủ của \(ch.hero) theo đối thủ").font(.subheadline.weight(.semibold)).padding(.top, 6)
            ForEach(curve.indices, id: \.self) { i in
                HStack(spacing: 8) {
                    Text(curve[i].0).font(.caption.weight(curve[i].1.id == ch.id ? .bold : .regular)).foregroundStyle(curve[i].1.id == ch.id ? Theme.gold : Theme.ink).frame(width: 64, alignment: .leading)
                    ProgressBar(value: widths[i] / mx, color: Theme.gold.opacity(curve[i].1.id == ch.id ? 1 : 0.55))
                    Text("\(VN.num(widths[i], 1))%").font(.caption.monospacedDigit()).frame(width: 48, alignment: .trailing)
                }
            }
            Text(ch.grp == "RFI" ? "Càng ít người phía sau, range càng rộng; SB rộng vì chỉ còn BB." : "Đối thủ open càng muộn (range rộng), bạn càng phòng thủ rộng.").font(.caption2).foregroundStyle(Theme.mute)
            Text("Nhận định").font(.subheadline.weight(.semibold)).padding(.top, 6)
            Bullets(items: RangeAnalysis.insights(ch, comp), font: .caption)
            Text("Hand ở rìa range (mixed) – \(edge.count)").font(.subheadline.weight(.semibold)).padding(.top, 6)
            if edge.isEmpty { Text("Không có hand trộn.").font(.caption).foregroundStyle(Theme.mute) }
            FlowLayout(spacing: 6) {
                ForEach(edge.prefix(40), id: \.self) { h in
                    let f = ch.freq(h)
                    let a = f.sortedKeys.first { $0 != "fold" }
                    Button { state.selected = h } label: {
                        (Text(h).bold() + Text(a.map { " \(Act.label($0)) \(Int((f[$0] * 100).rounded()))%" } ?? "").foregroundColor(Theme.mute)).font(.caption)
                            .padding(.horizontal, 8).padding(.vertical, 5).background(Theme.panel2, in: Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
            Text("Equity range vs range").font(.subheadline.weight(.semibold)).padding(.top, 6)
            Text("Range tiếp tục của \(ch.hero) so với: \(opp.label).").font(.caption).foregroundStyle(Theme.mute)
            if let r = rvr[ch.id] {
                HStack(spacing: 8) {
                    StatTile(title: "Equity range \(ch.hero)", value: VN.pct(r.eq, 1))
                    StatTile(title: "Hand có equity > 55%", value: VN.pct(r.hi, 0), sub: "phần “value” của range")
                    StatTile(title: "Hand có equity < 40%", value: VN.pct(r.lo, 0), sub: "sống nhờ fold equity / playability")
                }
                SegmentBar(parts: [(r.hi, Theme.good, ">55%"), (1 - r.hi - r.lo, Theme.gold, "40–55%"), (r.lo, Theme.bad, "<40%")])
            } else {
                Button(computing ? "Đang tính…" : "Tính equity range vs range") { computeRVR(ch, opp.map) }.buttonStyle(SecondaryButtonStyle()).disabled(computing)
            }
            Note(text: "Equity là raw equity preflop (Monte Carlo bằng engine của app), chưa tính vị trí và khả năng hiện thực hóa equity. Range là dữ liệu huấn luyện minh họa (ChipEV), không phải solver output.")
        }
    }

    func computeRVR(_ ch: Chart, _ opp: [String: Double]) {
        computing = true
        let id = ch.id
        Task.detached(priority: .userInitiated) {
            let hero = RangeAnalysis.rangeOf(ch), oc = Hands.rangeToCombos(opp)
            var tw = 0.0, te = 0.0, hi = 0.0, lo = 0.0
            var rng = SystemRandom()
            for h in Hands.all {
                guard let v = hero[h] else { continue }
                let w = v * Double(Hands.combosCount(h))
                guard case .success(let r) = Equity.calc(hero: Hands.combos(h)[0], villain: .combos(oc), board: [], iterations: 700, rng: &rng) else { continue }
                let e = r.equity
                tw += w; te += e * w
                if e > 0.55 { hi += w } else if e < 0.4 { lo += w }
            }
            let res = RVR(eq: te / max(tw, 1e-9), hi: hi / max(tw, 1e-9), lo: lo / max(tw, 1e-9))
            await MainActor.run { rvr[id] = res; computing = false }
        }
    }
}

/// Phân tích sâu một hand (sheet)
struct HandAnalysisSheet: View {
    let chart: Chart
    let hand: String
    @State private var eqOpp: Double? = nil
    @State private var loading = true
    private let lib = ChartLibrary.shared

    var body: some View {
        let ch = chart, h = hand, f = ch.freq(h), opp = RangeAnalysis.oppRange(ch), need = RangeAnalysis.needEquity(ch)
        let order = ch.st == 12 || ch.grp != "RFI" ? lib.tables.ordPush : lib.tables.ordOpen
        let F = RangeAnalysis.feat(h)
        let play = [F.suited ? "Có khả năng flush" + (F.ace ? " (nut flush)" : "") : "Không suited – ít flush",
                    F.pair ? "Trúng set ~12% mỗi flop" : F.gap <= 1 ? "Connector – nhiều straight" : F.gap <= 3 ? "Có khả năng straight" : "Hầu như không có straight",
                    F.broadway ? "Trúng top pair kicker tốt" : F.ace ? "Trúng Ax – coi chừng kicker" : "Top pair thường không mạnh"]
        let P = Array(Positions.list(ch.t).dropLast())
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Space.l) {
                    HStack(alignment: .center, spacing: 14) {
                        Text(h).font(.system(size: 40, weight: .heavy))
                        VStack(alignment: .leading) {
                            Text("\(Hands.combosCount(h)) combo · \(RangeAnalysis.category(of: h))").font(.subheadline)
                            Text("Top \(VN.num(RangeAnalysis.pctRank(h, order), 1))% hand (\(order == lib.tables.ordPush ? "xếp theo all-in equity" : "xếp theo khả năng open"))").font(.caption).foregroundStyle(Theme.mute)
                        }
                    }
                    Text("\(ch.tableLabel) · \(ch.st)bb · \(ch.pre)").font(.caption).foregroundStyle(Theme.mute)
                    FreqBars(freq: f, keys: ch.options.filter { $0 != "fold" } + ["fold"])
                    HStack(spacing: 8) {
                        StatTile(title: "Equity vs \(opp.label.replacingOccurrences(of: "Range ", with: "").lowercased())", value: loading ? "…" : eqOpp.map { VN.pct($0, 1) } ?? "—", sub: need.map { "Cần \(VN.pct($0, 1)) theo pot odds" } ?? "Monte Carlo 5.000 lần")
                        StatTile(title: "Equity vs hand ngẫu nhiên", value: VN.pct(lib.eqr[h] ?? 0, 1), sub: "Blocker: chặn \(VN.pct(RangeAnalysis.blockerShare(h, opp.map), 1)) combo đối thủ")
                    }
                    if let need, let e = eqOpp {
                        Text((e >= need + 0.05 ? "Equity vượt rõ ngưỡng pot odds → tiếp tục có lợi về raw equity." : e >= need - 0.03 ? "Equity sát ngưỡng pot odds → quyết định phụ thuộc vị trí, playability và khả năng hiện thực hóa equity – lý do hand này hay bị trộn." : "Equity dưới ngưỡng pot odds → chỉ tiếp tục nếu có lý do khác (blocker để 3-bet bluff, implied odds).") + (ch.st == 12 ? " Ở 12bb, quyết định gần như chỉ dựa vào equity vs range all-in." : "")).font(.subheadline)
                    }
                    Text("Đặc tính hand").font(.headline)
                    Bullets(items: play + [RangeAnalysis.handDesc(h), RangeAnalysis.decisionLine(f)])
                    Text("\(h) khi mở pot ở mọi vị trí (\(ch.tableLabel))").font(.headline)
                    ScrollView(.horizontal) {
                        Grid(alignment: .center, horizontalSpacing: 4, verticalSpacing: 4) {
                            GridRow { Text("Stack").font(.caption.bold()); ForEach(P, id: \.self) { Text($0).font(.caption.bold()) } }
                            ForEach(Stacks.all, id: \.self) { st in
                                GridRow {
                                    Text("\(st)bb").font(.caption.bold())
                                    ForEach(P, id: \.self) { p in
                                        if let c = lib.chart("\(ch.t)-\(st)-\(p)-rfi") {
                                            let fr = c.freq(h), a = fr.top
                                            Text(a == "fold" ? "Fold" : Act.label(a) + (fr[a] < 0.99 ? " \(Int((fr[a] * 100).rounded()))%" : ""))
                                                .font(.caption2).frame(minWidth: 52, minHeight: 26)
                                                .foregroundStyle(a == "fold" ? Theme.mute : Theme.ink)
                                                .background(a == "fold" ? Color.clear : Theme.action(a).opacity(fr[a] * 0.6), in: RoundedRectangle(cornerRadius: 4))
                                        } else { Text("") }
                                    }
                                }
                            }
                        }
                    }
                    Text("Đọc ngang: hand được mở rộng dần từ vị trí sớm tới muộn. Đọc dọc: stack càng ngắn càng chuyển sang push/fold.").font(.caption).foregroundStyle(Theme.mute)
                }
                .padding()
            }
            .navigationTitle("Phân tích \(h)")
            .navigationBarTitleDisplayMode(.inline)
        }
        .task(id: ch.id + h) {
            loading = true
            let m = opp.map
            let v = await Task.detached(priority: .userInitiated) { RangeAnalysis.handEquity(h, vs: m) }.value
            eqOpp = v; loading = false
        }
    }
}

/// Menu chọn kèm nhãn nhỏ phía trên
struct LabeledPicker<T: Hashable>: View {
    let title: String
    @Binding var selection: T
    let options: [(T, String)]
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundStyle(Theme.mute)
            Menu {
                Picker(title, selection: $selection) { ForEach(options.indices, id: \.self) { i in Text(options[i].1).tag(options[i].0) } }
            } label: {
                HStack {
                    Text(options.first { $0.0 == selection }?.1 ?? "").lineLimit(1).foregroundStyle(Theme.ink)
                    Spacer(minLength: 4)
                    Image(systemName: "chevron.up.chevron.down").font(.caption2).foregroundStyle(Theme.mute)
                }
                .font(.subheadline)
                .padding(.horizontal, 10).padding(.vertical, 8)
                .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 8))
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
