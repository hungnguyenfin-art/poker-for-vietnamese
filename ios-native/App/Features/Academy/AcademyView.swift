import SwiftUI
import PokerCore

struct AcademyView: View {
    @Environment(AppModel.self) private var app
    @State private var track = "beg"
    private let cur = Curriculum.shared

    var body: some View {
        let p = app.progress
        let tdone = { (t: String) in cur.lessons(track: t).filter { p.lessons[$0.id] != nil }.count }
        List {
            Section {
                Text("Tournament 9-max / 8-max, chia 2 cấp độ: Beginner để làm quen và đọc được range, Intermediate để phân tích và vận dụng range. Hoàn thành mỗi bài: +50 XP.")
                    .font(.subheadline).foregroundStyle(Theme.mute)
                Picker("Cấp độ", selection: $track) {
                    ForEach(cur.tracks) { t in Text("\(t.name) \(tdone(t.id))/\(cur.lessons(track: t.id).count)").tag(t.id) }
                }
                .pickerStyle(.segmented)
                if let t = cur.tracks.first(where: { $0.id == track }) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(t.desc).font(.caption).foregroundStyle(Theme.mute)
                        ProgressBar(value: Double(tdone(t.id)) / Double(max(1, cur.lessons(track: t.id).count)))
                    }
                }
                if track == "int" && tdone("beg") < cur.lessons(track: "beg").count {
                    Verdict(kind: "mix", text: "Bạn còn \(cur.lessons(track: "beg").count - tdone("beg")) bài Beginner chưa hoàn thành. Nên học xong Beginner trước, nhưng bạn vẫn có thể học Intermediate bất cứ lúc nào.")
                        .listRowInsets(EdgeInsets()).listRowBackground(Color.clear)
                }
            }
            ForEach(cur.modules(track: track)) { m in
                Section {
                    ForEach(m.lessons, id: \.self) { id in
                        if let l = cur.byId[id] {
                            NavigationLink(value: Route.lesson(id)) {
                                HStack(spacing: 10) {
                                    Image(systemName: p.lessons[id] != nil ? "checkmark.circle.fill" : "circle").foregroundStyle(p.lessons[id] != nil ? Theme.good : Theme.mute)
                                    Text(l.t).font(.subheadline)
                                }
                            }
                        }
                    }
                } header: {
                    HStack(spacing: 6) { Text(m.mk).foregroundStyle(m.mk == "♥" || m.mk == "♦" ? Theme.bad : Theme.ink); Text(m.name) }
                }
            }
        }
        .navigationTitle("Giáo trình Range")
        .onAppear {
            // mở track của bài chưa học đầu tiên
            if cur.lessons(track: "beg").allSatisfy({ p.lessons[$0.id] != nil }) { track = "int" }
        }
    }
}

struct LessonView: View {
    @Environment(AppModel.self) private var app
    @State var lessonID: String
    @State private var answer: Int? = nil
    private let cur = Curriculum.shared

    var body: some View {
        if let L = cur.byId[lessonID] {
            let done = app.progress.lessons[L.id] != nil
            let M = cur.module(L.mod)
            ScrollView {
                VStack(alignment: .leading, spacing: Space.l) {
                    HStack(spacing: 6) {
                        if let M { Tag(text: M.name) }
                        Tag(text: L.levelLabel, color: Theme.gold)
                        if done { Tag(text: "Đã hoàn thành", color: Theme.good) }
                    }
                    Text(L.t).font(.title.weight(.bold))
                    ForEach(L.blocks.indices, id: \.self) { i in LessonBlockView(block: L.blocks[i]) }
                    quiz(L)
                    Button(done ? "Đã hoàn thành" : answer == nil ? "Trả lời câu kiểm tra để hoàn thành" : "Hoàn thành bài học (+50 XP)") {
                        app.update { p in
                            guard p.lessons[L.id] == nil else { return [] }
                            p.lessons[L.id] = Date().timeIntervalSince1970 * 1000
                            p.bump("les")
                            return p.addXP(50, "Hoàn thành bài học", lessonIDs: app.lessonIDs)
                        }
                        Haptics.success()
                    }
                    .buttonStyle(PrimaryButtonStyle(color: done || answer == nil ? Theme.mute : Theme.gold))
                    .disabled(done || answer == nil)
                    HStack {
                        Button { go(-1) } label: { Label("Bài trước", systemImage: "chevron.left") }.disabled(cur.neighbor(of: L.id, offset: -1) == nil)
                        Spacer()
                        Button { go(1) } label: { Label("Bài tiếp", systemImage: "chevron.right").labelStyle(TrailingIconLabel()) }.disabled(cur.neighbor(of: L.id, offset: 1) == nil)
                    }
                    .buttonStyle(.bordered)
                }
                .padding()
            }
            .screenBackground()
            .navigationTitle(M?.name ?? "Bài học")
            .navigationBarTitleDisplayMode(.inline)
        } else {
            ContentUnavailableView("Không tìm thấy bài học", systemImage: "book.closed")
        }
    }

    func go(_ off: Int) {
        guard let n = cur.neighbor(of: lessonID, offset: off) else { return }
        withAnimation { lessonID = n.id; answer = nil }
    }

    func quiz(_ L: Lesson) -> some View {
        Panel(fill: Theme.panel2) {
            Text("Kiểm tra nhanh").font(.headline)
            Text(L.q.q).font(.subheadline)
            ForEach(L.q.o.indices, id: \.self) { i in
                ChoiceButton(text: L.q.o[i], state: answer == nil ? nil : i == L.q.a ? true : i == answer ? false : nil, disabled: answer != nil) {
                    answer = i
                    let ok = i == L.q.a
                    app.record(mod: "academy", ok: ok, score: ok ? 1 : 0)
                    app.bump("quiz")
                }
            }
            if let a = answer {
                Verdict(kind: a == L.q.a ? "ok" : "no", text: a == L.q.a ? "Chính xác!" : "Chưa đúng.")
                Text(L.q.e).font(.subheadline)
            }
        }
    }
}

struct TrailingIconLabel: LabelStyle {
    func makeBody(configuration: Configuration) -> some View { HStack(spacing: 4) { configuration.title; configuration.icon } }
}

/// Hiển thị một khối nội dung bài học (đoạn văn, danh sách, ví dụ, bảng, ma trận)
struct LessonBlockView: View {
    let block: LessonBlock
    @Environment(AppModel.self) private var app

    var body: some View {
        switch block.k {
        case "p": Text(md(block.text ?? "")).font(.body).fixedSize(horizontal: false, vertical: true)
        case "note": Note(text: block.text ?? "")
        case "ul": Bullets(items: block.items ?? [], font: .body)
        case "ol":
            VStack(alignment: .leading, spacing: 8) {
                ForEach((block.items ?? []).indices, id: \.self) { i in
                    HStack(alignment: .firstTextBaseline, spacing: 8) { Text("\(i + 1).").bold().foregroundStyle(Theme.gold); Text(md(block.items![i])).fixedSize(horizontal: false, vertical: true) }
                }
            }
        case "example":
            HStack(alignment: .top, spacing: 10) {
                RoundedRectangle(cornerRadius: 2).fill(Theme.gold).frame(width: 3)
                Text(md(block.text ?? "")).font(.subheadline).fixedSize(horizontal: false, vertical: true)
            }
            .padding(Space.m)
            .background(Theme.goldBg, in: RoundedRectangle(cornerRadius: 10))
        case "table":
            Grid(alignment: .leading, horizontalSpacing: 12, verticalSpacing: 8) {
                GridRow { ForEach(block.head ?? [], id: \.self) { Text($0).font(.caption.weight(.bold)).foregroundStyle(Theme.mute) } }
                Divider()
                ForEach((block.rows ?? []).indices, id: \.self) { r in
                    GridRow { ForEach(block.rows![r].indices, id: \.self) { c in Text(md(block.rows![r][c])).font(.subheadline) } }
                }
            }
            .padding(Space.m)
            .background(Theme.panel, in: RoundedRectangle(cornerRadius: 10))
        case "matrix":
            if let id = block.chart, let ch = ChartLibrary.shared.chart(id) {
                VStack(alignment: .leading, spacing: 8) {
                    MatrixView(style: MatrixView.chartStyle(ch), compact: true).frame(maxWidth: 360)
                    Text(ch.name).font(.subheadline.weight(.bold)) + Text(" · \(ch.tableLabel) · \(ch.st)bb").font(.subheadline)
                    ChartLegend(chart: ch)
                    Button("Mở trong Range Matrix") { app.openRange(chart: ch.id) }.font(.subheadline)
                }
                .padding(Space.m)
                .background(Theme.panel, in: RoundedRectangle(cornerRadius: 12))
            }
        case "range":
            let map = Hands.parseRange(block.range ?? ""), p = Hands.rangePct(map)
            VStack(alignment: .leading, spacing: 8) {
                MatrixView(style: { h in var s = CellStyle(); if let v = map[h] { s.fills = [(Theme.action("raise"), v)] }; return s }, compact: true).frame(maxWidth: 360)
                Text(block.caption ?? "").font(.subheadline.weight(.bold))
                Text("\(Int((p * 13.26).rounded())) combo · \(VN.num(p, 1))%").font(.caption).foregroundStyle(Theme.mute)
            }
            .padding(Space.m)
            .background(Theme.panel, in: RoundedRectangle(cornerRadius: 12))
        default: EmptyView()
        }
    }
}
