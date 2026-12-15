import SwiftUI
import PokerCore

struct PracticeHubView: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        let done = app.progress.daily[AppModel.todayKey()] != nil
        List {
            Section("GTO Academy") {
                NavigationLink(value: Route.trainer) { HubRow(icon: "suit.heart.fill", title: "Range Trainer", sub: "Chọn action cho từng ô của ma trận – chấm theo tần suất chart") }
                NavigationLink(value: Route.quiz) { HubRow(icon: "questionmark.circle.fill", title: "Range Quiz", sub: "\(QuizBank.all.count) câu, 3 cấp độ") }
                NavigationLink(value: Route.daily) { HubRow(icon: "scope", title: "Daily Challenge", sub: done ? "Đã hoàn thành hôm nay ✓" : "15 thử thách mỗi ngày · +100 XP") }
            }
            Section("Công cụ phân tích") {
                NavigationLink(value: Route.potOdds) { HubRow(icon: "percent", title: "Pot Odds", sub: "Equity tối thiểu để call, outs, luyện nhanh") }
                NavigationLink(value: Route.equity) { HubRow(icon: "chart.pie.fill", title: "Equity", sub: "Hand vs hand / range, liệt kê chính xác hoặc Monte Carlo") }
                NavigationLink(value: Route.ev) { HubRow(icon: "sum", title: "EV & Bluff", sub: "EV của Call, Bet/Semi-bluff và Bluff") }
                NavigationLink(value: Route.analyzer) { HubRow(icon: "magnifyingglass", title: "Hand Analyzer", sub: "Equity vs range, SPR, draw và gợi ý theo nguyên lý GTO") }
            }
        }
        .navigationTitle("Luyện tập")
    }
}

struct HubRow: View {
    let icon: String, title: String, sub: String
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icon).font(.title3).foregroundStyle(Theme.gold).frame(width: 30)
            VStack(alignment: .leading, spacing: 2) { Text(title).font(.headline); Text(sub).font(.caption).foregroundStyle(Theme.mute) }
        }
        .padding(.vertical, 4)
    }
}

/// Bàn chơi với vị trí từng ghế (`feltHTML`)
struct FeltTable: View {
    let chart: Chart
    let center: String
    var body: some View {
        let P = Positions.list(chart.t), hi = P.firstIndex(of: chart.hero) ?? 0, st = RangeAnalysis.seatStates(chart)
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            ZStack {
                Ellipse().fill(LinearGradient(colors: [Theme.felt, Theme.felt2], startPoint: .top, endPoint: .bottom))
                    .overlay(Ellipse().strokeBorder(Color(hex: 0x5A3B1E), lineWidth: 8))
                    .padding(.horizontal, w * 0.1).padding(.vertical, h * 0.14)
                VStack(spacing: 2) { Text("Pot").font(.caption).foregroundStyle(.white.opacity(0.8)); Text(center).font(.title3.bold()).foregroundStyle(.white) }
                ForEach(P.indices, id: \.self) { k in
                    let p = P[k], rel = (k - hi + P.count) % P.count
                    let ang = Double.pi / 2 + Double(rel) * 2 * .pi / Double(P.count)
                    let x = 0.5 + 0.44 * cos(ang), y = 0.5 + 0.42 * sin(ang)
                    let isHero = p == chart.hero, isVil = p == chart.vil, folded = st[p] == "Fold"
                    VStack(spacing: 1) {
                        Text(p + (isHero ? " · Bạn" : "")).font(.caption2.bold())
                        Text(st[p] ?? "").font(.system(size: 10)).lineLimit(1)
                    }
                    .padding(.horizontal, 6).padding(.vertical, 4)
                    .foregroundStyle(isHero ? Color.black : .white)
                    .background(isHero ? Theme.gold : isVil ? Theme.bad : Color.black.opacity(folded ? 0.35 : 0.6), in: RoundedRectangle(cornerRadius: 8))
                    .opacity(folded ? 0.6 : 1)
                    .position(x: x * w, y: y * h)
                }
            }
        }
        .frame(height: 220)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Bàn \(chart.tableLabel), bạn ở \(chart.hero). \(chart.pre)")
    }
}

/// Phần chấm điểm sau khi chọn action (`resultPreHTML`)
struct PreflopResult: View {
    let sc: PreflopScenario
    let answer: String
    var body: some View {
        let g = Trainer.grade(sc, answer), v = Trainer.verdict(g.level), f = sc.freq, opts = sc.chart.options
        VStack(alignment: .leading, spacing: Space.m) {
            Verdict(kind: v.kind, text: v.text)
            FreqBars(freq: f, keys: opts)
            Text("Lý do").font(.headline)
            Bullets(items: [RangeAnalysis.handDesc(sc.hand), RangeAnalysis.decisionLine(f), sc.chart.why])
            Text("Vì sao các action khác không tối ưu").font(.headline)
            let others = opts.filter { f[$0] < 0.05 }
            Bullets(items: others.isEmpty ? ["Tất cả action đều xuất hiện trong chiến lược với tần suất đáng kể."] : others.map { "**\(Act.label($0)):** \(RangeAnalysis.whyNot(sc.chart, sc.hand, f, $0))" })
            if let e = g.err { Text("Ghi nhận lỗi: ") + Text(e).bold().foregroundColor(Theme.bad) + Text(" – \(UserProgress.errorVI[e] ?? "").") }
        }
        .font(.subheadline)
    }
}

struct ActionButtons: View {
    let sc: PreflopScenario
    let answer: String?
    let pick: (String) -> Void
    var body: some View {
        HStack(spacing: 8) {
            ForEach(sc.chart.options, id: \.self) { k in
                let best = answer != nil && sc.freq[k] == sc.freq.maxValue
                Button { pick(k) } label: {
                    Text(Act.label(k)).font(.headline).frame(maxWidth: .infinity).padding(.vertical, 14)
                        .foregroundStyle(k == "fold" ? Theme.ink : .white)
                        .background(Theme.action(k).opacity(answer == nil || answer == k || best ? 1 : 0.35), in: RoundedRectangle(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(best ? Theme.good : answer == k ? Theme.ink : .clear, lineWidth: 3))
                }
                .buttonStyle(.plain)
                .disabled(answer != nil)
            }
        }
    }
}

struct TrainerView: View {
    @Environment(AppModel.self) private var app
    @State private var t = "all"
    @State private var st = "all"
    @State private var grp = "all"
    @State private var sc: PreflopScenario = { var r = SystemRandom(); return Trainer.generate(&r) }()
    @State private var answer: String? = nil
    @State private var sess = (n: 0, ok: 0, run: 0)

    var body: some View {
        let ch = sc.chart
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Luyện thuộc range theo từng ô của ma trận: tournament 9-max / 8-max, BB ante, stack 40/30/25/20/12bb. Chọn hành động – hệ thống chấm theo tần suất của chart tham khảo (ChipEV).").font(.caption).foregroundStyle(Theme.mute)
                Panel {
                    HStack(spacing: 8) {
                        LabeledPicker(title: "Bàn", selection: $t, options: [("all", "9-max & 8-max"), ("9max", "9-max"), ("8max", "8-max")])
                        LabeledPicker(title: "Stack", selection: $st, options: [("all", "Mọi stack")] + Stacks.all.map { (String($0), Stacks.label($0)) })
                    }
                    LabeledPicker(title: "Tình huống", selection: $grp, options: [("all", "Tất cả"), ("RFI", "Mở pot (Open / Shove)"), ("vsOpen", "Đối mặt Open / All-in"), ("vs3bet", "Đối mặt 3-Bet")])
                }
                .onChange(of: t) { _, _ in next() }.onChange(of: st) { _, _ in next() }.onChange(of: grp) { _, _ in next() }
                Panel {
                    HStack(spacing: 6) { Tag(text: ch.name, color: Theme.gold); Tag(text: "\(ch.tableLabel) · \(ch.st)bb"); Tag(text: "Độ khó: \(sc.difficulty)") }
                    FeltTable(chart: ch, center: "\(VN.num(RangeAnalysis.pot(ch), 1))bb")
                    HStack(spacing: 14) {
                        CardRow(cards: sc.cards, size: .lg)
                        VStack(alignment: .leading) {
                            Text("Hand của bạn").font(.caption).foregroundStyle(Theme.mute)
                            Text(sc.hand).font(.title2.bold())
                            Text("\(Hands.combosCount(sc.hand)) combo").font(.caption).foregroundStyle(Theme.mute)
                        }
                    }
                    .frame(maxWidth: .infinity)
                    KVRow(key: "Đối thủ", value: ch.vil == "—" ? "Chưa có (mọi người fold)" : ch.vil)
                    KVRow(key: "Effective stack", value: "\(ch.st)bb")
                    KVRow(key: "Blind / Ante", value: "0.5bb / 1bb · BB ante 1bb")
                    (Text("Action trước bạn: ").bold() + Text(ch.pre)).font(.subheadline)
                }
                Panel {
                    Text("Bạn sẽ làm gì?").font(.headline)
                    ActionButtons(sc: sc, answer: answer) { pick($0) }
                    if let a = answer {
                        PreflopResult(sc: sc, answer: a)
                        HStack {
                            Button("Tình huống tiếp theo") { next() }.buttonStyle(PrimaryButtonStyle())
                            Button("Xem range đầy đủ") { app.openRange(chart: ch.id, hand: sc.hand) }.buttonStyle(SecondaryButtonStyle())
                        }
                    } else {
                        Text("Phân tích đầy đủ (tần suất, lý do, vì sao action khác không tối ưu) sẽ hiện sau khi bạn chọn.").font(.caption).foregroundStyle(Theme.mute)
                    }
                    HStack(spacing: 16) {
                        Text("Phiên này: ") + Text("\(sess.ok)/\(sess.n)").bold() + Text(" đúng")
                        Text("Chuỗi đúng: ") + Text("\(sess.run)").bold()
                    }
                    .font(.caption).foregroundStyle(Theme.mute)
                }
                DemoBadge()
            }
            .padding()
        }
        .screenBackground()
        .navigationTitle("Range Trainer")
        .navigationBarTitleDisplayMode(.inline)
    }

    func next() { var r = SystemRandom(); withAnimation { sc = Trainer.generate(&r, grp: grp, t: t, st: st); answer = nil } }

    func pick(_ a: String) {
        guard answer == nil else { return }
        answer = a
        let g = Trainer.grade(sc, a)
        sess.n += 1
        if g.ok { sess.ok += 1; sess.run += 1 } else { sess.run = 0 }
        app.bump("dec")
        app.record(mod: "preflop", ok: g.ok, score: g.score, err: g.err, tag: "pre")
    }
}

struct QuizView: View {
    @Environment(AppModel.self) private var app
    @State private var level = "easy"
    @State private var run: [Int]? = nil
    @State private var i = 0
    @State private var answer: Int? = nil
    @State private var results: [Bool] = []

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("\(QuizBank.all.count) câu hỏi về Range Matrix theo 3 cấp độ: đọc ma trận, combo, ký hiệu range, range theo vị trí, 3-bet, blocker, range trên board, ICM. Mỗi câu đúng +10 XP.").font(.caption).foregroundStyle(Theme.mute)
                Picker("Cấp độ", selection: $level) { ForEach(QuizBank.levels, id: \.id) { Text($0.name).tag($0.id) } }
                    .pickerStyle(.segmented)
                    .onChange(of: level) { _, _ in run = nil }
                content
            }
            .padding()
        }
        .screenBackground()
        .navigationTitle("Range Quiz")
        .navigationBarTitleDisplayMode(.inline)
    }

    @ViewBuilder var content: some View {
        if let run {
            if i >= run.count {
                let c = results.filter { $0 }.count, n = results.count, p = n > 0 ? Double(c) / Double(n) : 0
                Panel {
                    Text("Kết quả · \(QuizBank.levels.first { $0.id == level }?.name ?? "")").font(.caption).foregroundStyle(Theme.mute)
                    Text("\(c)/\(n)").font(.system(size: 44, weight: .heavy))
                    Verdict(kind: p >= 0.8 ? "ok" : p >= 0.5 ? "mix" : "no", text: "Đánh giá năng lực: \(QuizBank.assessment(p))")
                    Text("XP nhận được: ") + Text("+\(c * 10)").bold()
                    HStack {
                        Button("Làm lượt mới") { start() }.buttonStyle(PrimaryButtonStyle())
                        Button("Mở GTO Academy") { app.tab = .home; app.homePath = NavigationPath(); app.homePath.append(Route.academy) }.buttonStyle(SecondaryButtonStyle())
                    }
                }
            } else {
                let q = QuizBank.all[run[i]]
                Panel {
                    HStack { Tag(text: "Câu \(i + 1)/\(run.count)", color: Theme.gold); Spacer(); Tag(text: QuizBank.levels.first { $0.id == q.lv }?.name ?? q.lv) }
                    ProgressBar(value: Double(i) / Double(run.count))
                    Text(q.q).font(.title3.weight(.semibold)).fixedSize(horizontal: false, vertical: true)
                    ForEach(q.o.indices, id: \.self) { k in
                        ChoiceButton(text: q.o[k], state: answer == nil ? nil : k == q.a ? true : k == answer ? false : nil, disabled: answer != nil) { pick(k, run[i], q) }
                    }
                    if let a = answer {
                        Verdict(kind: a == q.a ? "ok" : "no", text: a == q.a ? "Đúng · +10 XP" : "Sai")
                        Text(q.e).font(.subheadline)
                        if a != q.a { Text("Nhóm lỗi: \(q.err) – \(UserProgress.errorVI[q.err] ?? "")").font(.caption).foregroundStyle(Theme.mute) }
                        Button(i + 1 < run.count ? "Câu tiếp" : "Xem kết quả") { withAnimation { i += 1; answer = nil } }.buttonStyle(PrimaryButtonStyle())
                    }
                }
            }
        } else {
            let m = app.progress.mods["quiz"] ?? [:]
            Panel {
                Text("Cấp độ: \(QuizBank.levels.first { $0.id == level }?.name ?? "")").font(.headline)
                Bullets(items: QuizBank.topics(level))
                Text("Mỗi lượt 10 câu, ưu tiên câu bạn chưa gặp gần đây.").font(.caption).foregroundStyle(Theme.mute)
                Button("Bắt đầu") { start() }.buttonStyle(PrimaryButtonStyle())
            }
            Panel {
                Text("Thành tích Quiz").font(.headline)
                KVRow(key: "Đã trả lời", value: VN.num(m["a"] ?? 0, 0))
                KVRow(key: "Đúng", value: VN.num(m["c"] ?? 0, 0))
                KVRow(key: "Tỷ lệ", value: (m["a"] ?? 0) > 0 ? VN.pct((m["c"] ?? 0) / (m["a"] ?? 1), 0) : "—")
            }
        }
    }

    func start() {
        var r = SystemRandom()
        run = QuizBank.startRun(level: level, seen: app.progress.qSeen.map { Int($0) }, rng: &r)
        i = 0; answer = nil; results = []
    }

    func pick(_ k: Int, _ qi: Int, _ q: QuizQuestion) {
        guard answer == nil else { return }
        answer = k
        let ok = k == q.a
        results.append(ok)
        app.update { p in p.qSeen.append(Double(qi)); if p.qSeen.count > 100 { p.qSeen.removeFirst() }; p.bump("quiz"); return [] }
        app.record(mod: "quiz", ok: ok, score: ok ? 1 : 0, err: ok ? nil : q.err, tag: q.tag == "potodds" ? "potodds" : q.tag == "combo" ? "combo" : nil)
    }
}

struct DailyView: View {
    @Environment(AppModel.self) private var app
    @State private var items: [DailyItem] = []
    @State private var i = 0
    @State private var cur: String? = nil
    @State private var marks: [Bool] = []
    @State private var pts = 0
    @State private var lastPts = 0
    @State private var start = Date()
    @State private var finishedTime: Double? = nil
    @State private var practice = false
    @State private var running = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Mỗi ngày 15 thử thách về range, giống nhau cho cả ngày: 5 tình huống range preflop · 5 câu kiến thức range · 5 câu đếm combo / % range. Hoàn thành: +100 XP.").font(.caption).foregroundStyle(Theme.mute)
                if !running { intro } else if i >= items.count { finished } else { question(items[i]) }
            }
            .padding()
        }
        .screenBackground()
        .navigationTitle("Daily Challenge")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Tag(text: "Chuỗi \(app.progress.streak()) ngày", color: Theme.gold) } }
    }

    var intro: some View {
        let today = AppModel.todayKey(), done = app.progress.daily[today]
        let hist = app.progress.daily.sorted { $0.key > $1.key }
        let ranked = hist.map(\.value.score).sorted(by: >)
        return VStack(alignment: .leading, spacing: Space.l) {
            Panel {
                Text("Thử thách ngày \(Tourney.vnDate(today))").font(.headline)
                HStack(spacing: 8) { StatTile(title: "Range preflop", value: "5"); StatTile(title: "Kiến thức range", value: "5"); StatTile(title: "Combo & % range", value: "5") }
                if let d = done {
                    Verdict(kind: "ok", text: "Đã hoàn thành hôm nay: \(VN.num(d.score, 0))/150 điểm · \(VN.num(d.correct, 0))/\(VN.num(d.total, 0)) đúng · \(fmtTime(d.time))")
                    Text("Làm lại để luyện tập – lần làm lại không tính XP và không ghi đè kết quả.").font(.caption).foregroundStyle(Theme.mute)
                    Button("Luyện lại") { begin(practice: true) }.buttonStyle(SecondaryButtonStyle())
                } else {
                    Button("Bắt đầu – tính giờ") { begin(practice: false) }.buttonStyle(PrimaryButtonStyle())
                }
            }
            Panel {
                Text("Lịch sử cá nhân").font(.headline)
                if hist.isEmpty { Text("Chưa có lần làm nào.").foregroundStyle(Theme.mute) }
                ForEach(Array(hist.prefix(10)), id: \.key) { item in
                    let k = item.key, v = item.value
                    HStack {
                        Text(Tourney.vnDate(k)).font(.subheadline)
                        Spacer()
                        Text("\(VN.num(v.score, 0)) điểm · \(VN.num(v.correct, 0))/\(VN.num(v.total, 0)) · \(fmtTime(v.time)) · #\((ranked.firstIndex(of: v.score) ?? 0) + 1)").font(.caption.monospacedDigit()).foregroundStyle(Theme.mute)
                    }
                }
                if let best = ranked.first { Text("Điểm cao nhất: \(VN.num(best, 0))/150. Xếp hạng so với chính các lần làm trước của bạn (không có bảng xếp hạng online).").font(.caption).foregroundStyle(Theme.mute) }
            }
        }
    }

    var finished: some View {
        let c = marks.filter { $0 }.count
        return Panel {
            Text(practice ? "Luyện lại (không tính XP)" : "Hoàn thành!").font(.caption).foregroundStyle(Theme.mute)
            HStack(spacing: 24) {
                VStack(alignment: .leading) { Text("\(pts)").font(.largeTitle.bold()); Text("điểm / 150").font(.caption).foregroundStyle(Theme.mute) }
                VStack(alignment: .leading) { Text("\(c)/15").font(.largeTitle.bold()); Text("tỷ lệ đúng \(VN.pct(Double(c) / 15, 0))").font(.caption).foregroundStyle(Theme.mute) }
                VStack(alignment: .leading) { Text(fmtTime(finishedTime ?? 0)).font(.largeTitle.bold()); Text("thời gian").font(.caption).foregroundStyle(Theme.mute) }
            }
            FlowLayout(spacing: 6) {
                ForEach(marks.indices, id: \.self) { k in
                    Text("\(k + 1)").font(.caption.bold()).frame(width: 30, height: 30).foregroundStyle(.white).background(marks[k] ? Theme.good : Theme.bad, in: Circle())
                }
            }
            Button("Xong") { running = false }.buttonStyle(PrimaryButtonStyle())
        }
    }

    @ViewBuilder func question(_ it: DailyItem) -> some View {
        Panel {
            HStack {
                Tag(text: "Thử thách \(i + 1)/15\(practice ? " · luyện lại" : "")")
                Spacer()
                TimelineView(.periodic(from: start, by: 1)) { ctx in Tag(text: fmtTime(ctx.date.timeIntervalSince(start)), color: Theme.gold) }
                Tag(text: "\(pts) điểm")
            }
            ProgressBar(value: Double(i) / 15)
            switch it {
            case .preflop(let sc):
                Tag(text: "Preflop · \(sc.chart.name)", color: Theme.gold)
                FeltTable(chart: sc.chart, center: "\(VN.num(RangeAnalysis.pot(sc.chart), 1))bb")
                HStack(spacing: 12) {
                    CardRow(cards: sc.cards, size: .lg)
                    VStack(alignment: .leading) { Text(sc.chart.pre).font(.subheadline); Text("\(sc.chart.tableLabel) · \(sc.chart.st)bb effective · BB ante").font(.caption).foregroundStyle(Theme.mute) }
                }
                ActionButtons(sc: sc, answer: cur) { answer($0) }
                if cur != nil {
                    FreqBars(freq: sc.freq, keys: sc.chart.options)
                    Text(RangeAnalysis.decisionLine(sc.freq)).font(.subheadline)
                }
            case .question(let q, let cat):
                Tag(text: cat, color: Theme.gold)
                Text(q.q).font(.title3.weight(.semibold)).fixedSize(horizontal: false, vertical: true)
                ForEach(q.o, id: \.self) { o in
                    ChoiceButton(text: o, state: cur == nil ? nil : o == q.a ? true : o == cur ? false : nil, disabled: cur != nil) { answer(o) }
                }
                if cur != nil { Text(q.e).font(.subheadline) }
            }
            if cur != nil {
                Verdict(kind: marks[i] ? "ok" : "no", text: "\(marks[i] ? "Đúng" : "Chưa tối ưu") · +\(lastPts) điểm")
                Button(i < 14 ? "Thử thách tiếp" : "Xem kết quả") { nextItem() }.buttonStyle(PrimaryButtonStyle())
            }
        }
    }

    func begin(practice p: Bool) {
        items = Daily.generate(date: AppModel.todayKey())
        i = 0; cur = nil; marks = []; pts = 0; lastPts = 0; start = Date(); finishedTime = nil; practice = p; running = true
    }

    func answer(_ k: String) {
        guard cur == nil else { return }
        cur = k
        var ok = false, p = 0, err: String?, score = 0.0, tag: String?
        switch items[i] {
        case .preflop(let sc):
            let g = Trainer.grade(sc, k); ok = g.ok; p = Int((10 * g.score).rounded(.toNearestOrAwayFromZero)); err = g.err; score = g.score
        case .question(let q, _):
            ok = k == q.a; p = ok ? 10 : 0; err = ok ? nil : q.err; score = ok ? 1 : 0
            tag = q.tag == "potodds" ? "potodds" : q.tag == "combo" ? "combo" : nil
        }
        marks.append(ok); pts += p; lastPts = p
        if !practice {
            if case .question = items[i] { app.bump("quiz") } else { app.bump("dec") }
            app.record(mod: "daily", ok: ok, score: score, err: err, tag: tag)
        } else { if ok { Haptics.success() } else { Haptics.error() } }
    }

    func nextItem() {
        withAnimation { i += 1; cur = nil }
        if i >= 15 {
            let time = Date().timeIntervalSince(start)
            finishedTime = time
            let today = AppModel.todayKey()
            if !practice && app.progress.daily[today] == nil {
                let correct = Double(marks.filter { $0 }.count)
                app.update { p in
                    p.daily[today] = .init(score: Double(pts), correct: correct, total: 15, time: time, at: Date().timeIntervalSince1970 * 1000)
                    return p.addXP(100, "Hoàn thành Daily Challenge", lessonIDs: app.lessonIDs)
                }
            }
        }
    }
}

func fmtTime(_ s: Double) -> String {
    let t = Int(s.rounded())
    return "\(t / 60):\(String(format: "%02d", t % 60))"
}
