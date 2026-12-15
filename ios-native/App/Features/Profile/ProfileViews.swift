import SwiftUI
import UniformTypeIdentifiers
import PokerCore

struct ProgressScreen: View {
    @Environment(AppModel.self) private var app
    static let curr: [(String, String, Double)] = [
        ("LEVEL 1 – BEGINNER", "Poker Basics, Hand Rankings, Position, Pot, Bet, Call, Raise, Fold", 0),
        ("LEVEL 2 – INTERMEDIATE", "Preflop Range, Pot Odds, Equity, C-Bet, Value Bet, Bluff", 600),
        ("LEVEL 3 – ADVANCED", "Range Advantage, Nut Advantage, Board Texture, Polarized Range, Mixed Strategy", 1500),
        ("LEVEL 4 – EXPERT", "GTO Frequencies, Indifference, Exploitative Adjustments, Range Construction, Advanced River Strategy", 3000)
    ]

    var body: some View {
        let p = app.progress, r = p.rank
        let now = Date().timeIntervalSince1970 * 1000, W = 7 * 864e5
        let weeks = [3, 2, 1, 0].map { w in p.errors.filter { now - $0.t >= Double(w) * W && now - $0.t < Double(w + 1) * W } }
        let decWeeks: [(Double, Double)] = [3, 2, 1, 0].map { w in
            var a = 0.0, c = 0.0
            for (k, v) in p.days {
                guard let d = dayDate(k) else { continue }
                let age = (now - d) / W
                if age >= Double(w) && age < Double(w + 1) { a += v["a"] ?? 0; c += v["c"] ?? 0 }
            }
            return (a, c)
        }
        let mods = p.mods.sorted { ($0.value["a"] ?? 0) > ($1.value["a"] ?? 0) }
        let byMod = p.errors.reduce(into: [String: Int]()) { $0[$1.mod, default: 0] += 1 }
        let totalMin = p.days.values.reduce(0) { $0 + ($1["min"] ?? 0) }
        let errs = p.errorCounts(), totalErr = p.errors.count
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                HStack {
                    VStack(alignment: .leading) { Text(p.name).font(.title2.bold()); Text("Dữ liệu học tập lưu trên thiết bị này: XP, cấp độ, module, câu trả lời, lỗi chiến lược, thời gian học.").font(.caption).foregroundStyle(Theme.mute) }
                    Spacer()
                    Tag(text: "\(r.name) · \(VN.num(p.xp, 0)) XP", color: Theme.gold)
                }
                Panel {
                    Text("Hạng").font(.headline)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 6) {
                            ForEach(UserProgress.ranks.indices, id: \.self) { i in
                                VStack(spacing: 2) { Text(UserProgress.ranks[i].0).font(.caption.bold()); Text(VN.num(UserProgress.ranks[i].1, 0)).font(.caption2) }
                                    .padding(.horizontal, 10).padding(.vertical, 6)
                                    .foregroundStyle(i == r.index ? Color.white : i < r.index ? Theme.good : Theme.mute)
                                    .background(i == r.index ? Theme.gold : Theme.panel2, in: RoundedRectangle(cornerRadius: 8))
                            }
                        }
                    }
                    if let next = r.next { ProgressBar(value: r.progress); Text("Còn \(VN.num(r.need, 0)) XP để lên \(next)").font(.caption).foregroundStyle(Theme.mute) }
                    ForEach(Self.curr, id: \.0) { item in
                        let t = item.0, d = item.1, x = item.2
                        VStack(alignment: .leading, spacing: 4) {
                            Text(t).font(.caption.bold())
                            Text(d).font(.caption).foregroundStyle(Theme.mute)
                            Text(p.xp >= x ? "Đã mở" : "Mở ở \(VN.num(x, 0)) XP").font(.caption).foregroundStyle(p.xp >= x ? Theme.good : Theme.mute)
                        }
                        .padding(Space.m).frame(maxWidth: .infinity, alignment: .leading)
                        .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 10))
                        .opacity(p.xp >= x ? 1 : 0.55)
                    }
                }
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                    StatTile(title: "Câu đã trả lời", value: VN.num(p.answered, 0))
                    StatTile(title: "Trả lời đúng", value: VN.num(p.correct, 0))
                    StatTile(title: "Trả lời sai", value: VN.num(p.answered - p.correct, 0))
                    StatTile(title: "Thời gian học", value: VN.num(totalMin, 0) + " phút")
                }
                Panel {
                    Text("Điểm theo Module").font(.headline)
                    if mods.isEmpty { Text("Chưa có dữ liệu.").foregroundStyle(Theme.mute) }
                    ForEach(mods, id: \.key) { item in
                        let k = item.key, v = item.value
                        let a = v["a"] ?? 0, c = v["c"] ?? 0
                        HStack { Text(UserProgress.moduleVI[k] ?? k).font(.caption).frame(width: 110, alignment: .leading); ProgressBar(value: a > 0 ? c / a : 0); Text("\(VN.pct(a > 0 ? c / a : 0, 0)) · \(VN.num(a, 0))").font(.caption.monospacedDigit()).frame(width: 80, alignment: .trailing) }
                    }
                    Text("Module bài học đã hoàn thành").font(.subheadline.bold()).padding(.top, 6)
                    ForEach(Curriculum.shared.modules) { m in
                        let d = m.lessons.filter { p.lessons[$0] != nil }.count
                        HStack { Text(m.name).font(.caption).frame(width: 140, alignment: .leading); ProgressBar(value: Double(d) / Double(max(1, m.lessons.count))); Text("\(d)/\(m.lessons.count)").font(.caption.monospacedDigit()).frame(width: 44, alignment: .trailing) }
                    }
                }
                Panel {
                    Text("Tiến bộ theo tuần").font(.headline)
                    Grid(alignment: .trailing, horizontalSpacing: 12, verticalSpacing: 6) {
                        GridRow { Text("Tuần").gridColumnAlignment(.leading); Text("Quyết định"); Text("Tỷ lệ đúng"); Text("Lỗi") }.font(.caption.bold()).foregroundStyle(Theme.mute)
                        ForEach(0..<4, id: \.self) { i in
                            GridRow {
                                Text(["3 tuần trước", "2 tuần trước", "Tuần trước", "Tuần này"][i]).gridColumnAlignment(.leading)
                                Text(VN.num(decWeeks[i].0, 0))
                                Text(decWeeks[i].0 > 0 ? VN.pct(decWeeks[i].1 / decWeeks[i].0, 0) : "—")
                                Text("\(weeks[i].count)")
                            }
                            .font(.subheadline.monospacedDigit())
                        }
                    }
                }
                Panel {
                    HStack { Text("Error Tracking").font(.headline); Spacer(); Tag(text: "\(totalErr) lỗi · tỷ lệ lỗi \(p.answered > 0 ? VN.pct(Double(totalErr) / p.answered, 0) : "—")") }
                    if let top = errs.first, top.1 > 0, let fix = UserProgress.errorFix[top.0] {
                        VStack(alignment: .leading, spacing: 8) {
                            Text(md("**Lỗi phổ biến nhất: \(top.0)** (\(UserProgress.errorVI[top.0] ?? "")) – \(top.1) lần. Gợi ý: học bài “\(fix.lessonName)” rồi luyện ở \(fix.screenName)."))
                            HStack {
                                Button("Học ngay") { app.openLesson(fix.lesson) }.buttonStyle(PrimaryButtonStyle())
                                Button(fix.screenName) { app.open(webRoute: fix.screen) }.buttonStyle(SecondaryButtonStyle())
                            }
                        }
                        .font(.subheadline).padding(Space.m).background(Theme.goldBg, in: RoundedRectangle(cornerRadius: 10))
                    }
                    ForEach(UserProgress.errorCategories, id: \.self) { c in
                        let n = p.errors.filter { $0.cat == c }.count
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(c).font(.subheadline.bold())
                                Text(UserProgress.errorVI[c] ?? "").font(.caption).foregroundStyle(Theme.mute)
                                if let fix = UserProgress.errorFix[c] { Button(fix.lessonName) { app.openLesson(fix.lesson) }.font(.caption) }
                            }
                            Spacer()
                            VStack(alignment: .trailing, spacing: 2) {
                                Text("\(n) · \(totalErr > 0 ? VN.pct(Double(n) / Double(totalErr), 0) : "—")").font(.subheadline.monospacedDigit())
                                Text(weeks.map { w in "\(w.filter { $0.cat == c }.count)" }.joined(separator: " · ")).font(.caption.monospacedDigit()).foregroundStyle(Theme.mute)
                            }
                        }
                        Divider()
                    }
                    Text("Cột phải: số lần · tỷ lệ, và 4 tuần (cũ → mới).").font(.caption2).foregroundStyle(Theme.mute)
                    Text("Lỗi theo module").font(.subheadline.bold())
                    if byMod.isEmpty { Text("Chưa có lỗi nào được ghi nhận.").font(.caption).foregroundStyle(Theme.mute) }
                    FlowLayout(spacing: 6) { ForEach(byMod.sorted { $0.key < $1.key }, id: \.key) { item in Tag(text: "\(UserProgress.moduleVI[item.key] ?? item.key): \(item.value)") } }
                }
                Panel {
                    Text("Thành tựu").font(.headline)
                    ForEach(UserProgress.achievements) { a in
                        let pr = a.progress(p, app.lessonIDs), v = pr.0, t = pr.1, got = p.ach[a.id] != nil
                        HStack(spacing: 12) {
                            Text(a.mark).font(.headline).frame(width: 44, height: 44).foregroundStyle(got ? Color.white : Theme.mute).background(got ? Theme.gold : Theme.panel2, in: Circle())
                            VStack(alignment: .leading, spacing: 3) {
                                Text(a.name).font(.subheadline.bold())
                                Text(a.desc).font(.caption).foregroundStyle(Theme.mute)
                                ProgressBar(value: t > 0 ? v / t : 0, height: 6)
                                Text("\(VN.num(min(v, t), 0))/\(VN.num(t, 0))").font(.caption2.monospacedDigit()).foregroundStyle(Theme.mute)
                            }
                        }
                        .opacity(got ? 1 : 0.85)
                    }
                    Note(text: "Hệ thống XP: đúng câu hỏi +10 · hoàn thành bài học +50 · hoàn thành Daily Challenge +100 · mỗi mốc 7 ngày liên tiếp +200.")
                }
            }
            .padding()
        }
        .screenBackground()
        .navigationTitle("Tiến độ của tôi")
        .toolbar { ToolbarItem(placement: .topBarTrailing) { NavigationLink(value: Route.settings) { Image(systemName: "gearshape") }.accessibilityLabel("Cài đặt") } }
    }

    func dayDate(_ k: String) -> Double? {
        let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd'T'HH:mm:ss"
        return f.date(from: k + "T12:00:00").map { $0.timeIntervalSince1970 * 1000 }
    }
}

struct SettingsView: View {
    @Environment(AppModel.self) private var app
    @State private var name = ""
    @State private var importing = false
    @State private var confirmReset = false
    @State private var exportURL: URL? = nil
    @State private var message: String? = nil

    var body: some View {
        Form {
            Section("Hồ sơ") {
                TextField("Tên hiển thị", text: $name)
                    .onSubmit { commitName() }
                    .onChange(of: name) { _, _ in commitName() }
            }
            Section {
                Picker("Màu bộ bài", selection: Binding(get: { app.progress.two }, set: { v in app.update { $0.two = v; return [] } })) {
                    Text("4 màu").tag(false); Text("2 màu").tag(true)
                }
                .pickerStyle(.segmented)
                HStack { Spacer(); ForEach(Cards.parse("AsKhQdJc"), id: \.self) { PlayingCard(card: $0, size: .sm) }; Spacer() }
            } header: { Text("Hiển thị") } footer: { Text("4 màu: ♠ đen, ♥ đỏ, ♦ xanh dương, ♣ xanh lá – dễ phân biệt chất khi đọc board.") }
            Section {
                if let u = exportURL {
                    ShareLink(item: u) { Label("Chia sẻ file sao lưu", systemImage: "square.and.arrow.up") }
                } else {
                    Button { makeExport() } label: { Label("Tạo file sao lưu (JSON)", systemImage: "doc.badge.arrow.up") }
                }
                Button { importing = true } label: { Label("Khôi phục từ file JSON", systemImage: "square.and.arrow.down") }
                Button(role: .destructive) { confirmReset = true } label: { Label("Xóa toàn bộ tiến độ", systemImage: "trash") }
            } header: { Text("Dữ liệu") } footer: {
                Text("Tiến độ chỉ lưu trên thiết bị này, không gửi lên máy chủ. File sao lưu tương thích với bản web (localStorage).")
            }
            if let message { Section { Text(message).font(.subheadline) } }
            Section("Giới thiệu") {
                KVRow(key: "Phiên bản", value: (Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0") + " (" + (Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "1") + ")")
                KVRow(key: "Range", value: "\(ChartLibrary.shared.charts.count) chart · \(ChartLibrary.shared.stacks.map { "\($0)bb" }.joined(separator: "/"))")
                Text("Dữ liệu huấn luyện là range minh họa (ChipEV), không phải solver output. Ứng dụng phục vụ học tập, không có tính năng đánh bạc bằng tiền thật.").font(.caption).foregroundStyle(Theme.mute)
            }
        }
        .navigationTitle("Cài đặt")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { name = app.progress.name }
        .onChange(of: app.progress) { _, _ in exportURL = nil }
        .fileImporter(isPresented: $importing, allowedContentTypes: [.json, .plainText]) { res in importFile(res) }
        .confirmationDialog("Xóa toàn bộ tiến độ?", isPresented: $confirmReset, titleVisibility: .visible) {
            Button("Xóa vĩnh viễn", role: .destructive) { app.reset(); name = app.progress.name; message = "Đã xóa toàn bộ tiến độ." }
        } message: { Text("XP, bài học, lịch sử Daily Challenge, lỗi và ghi chú giải đấu sẽ bị xóa và không thể khôi phục.") }
    }

    func commitName() {
        let n = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(40))
        guard !n.isEmpty, n != app.progress.name else { return }
        app.update { $0.name = n; return [] }
    }

    func makeExport() {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("poker-vn-tien-do-\(AppModel.todayKey()).json")
        do { try app.exportJSON().write(to: url, atomically: true, encoding: .utf8); exportURL = url }
        catch { message = "Không tạo được file: \(error.localizedDescription)" }
    }

    func importFile(_ res: Result<URL, Error>) {
        switch res {
        case .failure(let e): message = "Không mở được file: \(e.localizedDescription)"
        case .success(let url):
            let ok = url.startAccessingSecurityScopedResource()
            defer { if ok { url.stopAccessingSecurityScopedResource() } }
            guard let s = try? String(contentsOf: url, encoding: .utf8) else { message = "Không đọc được file."; return }
            if app.importJSON(s) { name = app.progress.name; message = "Đã khôi phục tiến độ: \(VN.num(app.progress.xp, 0)) XP." ; Haptics.success() }
            else { message = "File không đúng định dạng sao lưu."; Haptics.error() }
        }
    }
}
