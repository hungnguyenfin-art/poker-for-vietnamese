import SwiftUI
import Charts
import PokerCore

struct DashboardView: View {
    @Environment(AppModel.self) private var app
    private let cur = Curriculum.shared

    var body: some View {
        let p = app.progress, r = p.rank, today = AppModel.todayKey(), d = p.dayStat(today)
        let done = cur.lessons.filter { p.lessons[$0.id] != nil }.count
        let errs = p.errorCounts()
        let totalMin = p.days.values.reduce(0) { $0 + ($1["min"] ?? 0) }
        let dl = p.daily[today]
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                welcome(p, r, dl)
                Panel {
                    HStack(spacing: Space.l) {
                        Ring(value: p.gtoScore, size: 130)
                        VStack(alignment: .leading, spacing: Space.s) {
                            StatLine(title: "Tỷ lệ đúng", value: p.accuracy.map { VN.pct($0, 0) } ?? "—")
                            StatLine(title: "Chuỗi ngày học", value: "\(p.streak()) ngày")
                            Text("Điểm GTO = mức khớp trung bình của 60 quyết định gần nhất với chiến lược tham khảo.").font(.caption).foregroundStyle(Theme.mute)
                        }
                    }
                }
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: Space.s) {
                    StatTile(title: "Cấp độ", value: r.name, sub: "Hạng \(r.index + 1)/6")
                    StatTile(title: "Tổng XP", value: VN.num(p.xp, 0), sub: "Hôm nay +\(VN.num(d["xp"] ?? 0, 0))")
                    StatTile(title: "Bài đã hoàn thành", value: "\(done)/\(cur.lessons.count)", sub: "bài học Academy")
                    StatTile(title: "Câu đã trả lời", value: VN.num(p.answered, 0), sub: "\(VN.num(p.correct, 0)) đúng")
                    StatTile(title: "Lỗi chiến lược", value: VN.num(Double(p.errors.count), 0), sub: errs.first.map { "Nhiều nhất: \($0.0)" } ?? "Chưa ghi nhận")
                    StatTile(title: "Thời gian học", value: "\(VN.num(totalMin, 0)) phút", sub: "trên thiết bị này")
                    StatTile(title: "Thành tựu", value: "\(p.ach.count)/\(UserProgress.achievements.count)", sub: "đã mở khóa")
                    StatTile(title: "Daily hôm nay", value: dl.map { "\(VN.num($0.score, 0)) điểm" } ?? "Chưa làm", sub: dl.map { "\(VN.num($0.correct, 0))/\(VN.num($0.total, 0)) đúng" } ?? "15 thử thách")
                }
                dailyTasks(d, today)
                xpChart(p)
                modules(p)
                weaknesses(errs)
            }
            .padding()
        }
        .screenBackground()
        .navigationTitle("Poker for Vietnamese")
        .navigationBarTitleDisplayMode(.inline)
    }

    func welcome(_ p: UserProgress, _ r: UserProgress.Rank, _ dl: UserProgress.DailyRecord?) -> some View {
        VStack(alignment: .leading, spacing: Space.s) {
            Text("Xin chào,").font(.subheadline).opacity(0.8)
            Text(p.name).font(.largeTitle.weight(.bold)).lineLimit(1).minimumScaleFactor(0.6)
            Text("THINK IN RANGES. PLAY WITH PURPOSE.").font(.caption.weight(.semibold)).tracking(1.5).opacity(0.85)
            HStack { Text("Hạng ") + Text(r.name).bold(); Spacer(); Text("\(VN.num(p.xp, 0)) XP").monospacedDigit() }.font(.subheadline).padding(.top, Space.s)
            ProgressBar(value: r.progress, color: Color(hex: 0xF1D48A))
            Text(r.next.map { "Còn \(VN.num(r.need, 0)) XP để lên \($0)" } ?? "Bạn đã đạt hạng cao nhất").font(.caption).opacity(0.8)
            HStack(spacing: Space.s) {
                Button(dl != nil ? "Xem Daily Challenge" : "Bắt đầu Daily Challenge") { app.openPractice(.daily) }.buttonStyle(PrimaryButtonStyle())
                Button("Luyện Range") { app.openPractice(.trainer) }.buttonStyle(PrimaryButtonStyle(color: .white.opacity(0.18)))
            }
            .padding(.top, Space.s)
        }
        .foregroundStyle(.white)
        .padding(Space.l)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(LinearGradient(colors: [Theme.felt, Theme.felt2], startPoint: .topLeading, endPoint: .bottomTrailing), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }

    func dailyTasks(_ d: [String: Double], _ today: String) -> some View {
        let tasks: [(String, Double, Double, () -> Void)] = [
            ("Trả lời 5 câu Range Quiz", d["quiz"] ?? 0, 5, { app.openPractice(.quiz) }),
            ("5 tình huống Range Trainer", d["dec"] ?? 0, 5, { app.openPractice(.trainer) }),
            ("1 bài đọc range (Range Matrix)", d["range"] ?? 0, 1, { app.openRange(chart: "9max-40-BTN-rfi", tab: 3) }),
            ("1 bài trong giáo trình Range", d["les"] ?? 0, 1, { app.homePath.append(Route.academy) })
        ]
        return Panel {
            SectionTitle(text: "Daily Training", trailing: Tourney.vnDate(today))
            Text("Mục tiêu mỗi ngày – tự động cập nhật khi bạn luyện tập.").font(.caption).foregroundStyle(Theme.mute)
            ForEach(tasks.indices, id: \.self) { i in
                let t = tasks[i]
                Button(action: t.3) {
                    HStack {
                        Image(systemName: t.1 >= t.2 ? "checkmark.circle.fill" : "circle").foregroundStyle(t.1 >= t.2 ? Theme.good : Theme.mute)
                        Text(t.0).foregroundStyle(Theme.ink)
                        Spacer()
                        Text("\(VN.num(min(t.1, t.2), 0))/\(VN.num(t.2, 0))").monospacedDigit().foregroundStyle(Theme.mute)
                        Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.mute)
                    }
                    .font(.subheadline)
                    .padding(.vertical, 4)
                }
                .buttonStyle(.plain)
            }
        }
    }

    struct DayXP: Identifiable { let id: String; let label: String; let xp: Double; let today: Bool }
    func xpChart(_ p: UserProgress) -> some View {
        let cal = Calendar.current
        let items: [DayXP] = (0..<14).reversed().map { i in
            let dt = cal.date(byAdding: .day, value: -i, to: Date())!
            let k = UserProgress.key(dt)
            return DayXP(id: k, label: "\(cal.component(.day, from: dt))", xp: p.days[k]?["xp"] ?? 0, today: i == 0)
        }
        return Panel {
            SectionTitle(text: "XP 14 ngày qua")
            Charts.Chart(items) { it in
                BarMark(x: .value("Ngày", it.label), y: .value("XP", it.xp))
                    .foregroundStyle(it.today ? Theme.gold : Theme.gold.opacity(0.55))
                    .cornerRadius(3)
            }
            .chartYAxis { AxisMarks(position: .leading) }
            .frame(height: 140)
            .accessibilityLabel("Biểu đồ XP 14 ngày")
        }
    }

    func modules(_ p: UserProgress) -> some View {
        VStack(alignment: .leading, spacing: Space.s) {
            HStack { Text("Các khóa học").font(.title3.weight(.bold)); Spacer(); NavigationLink("Mở GTO Academy", value: Route.academy).font(.subheadline) }
            ForEach(cur.modules) { m in
                let done = m.lessons.filter { p.lessons[$0] != nil }.count
                Button {
                    let first = m.lessons.first { p.lessons[$0] == nil } ?? m.lessons[0]
                    app.homePath.append(Route.academy); app.homePath.append(Route.lesson(first))
                } label: {
                    Panel {
                        HStack(alignment: .top) {
                            Text(m.mk).font(.title2).foregroundStyle(m.mk == "♥" || m.mk == "♦" ? Theme.bad : Theme.ink).frame(width: 30)
                            VStack(alignment: .leading, spacing: 4) {
                                HStack { Text(m.name).font(.headline); Spacer(); Tag(text: m.track == "beg" ? "Beginner" : "Intermediate", color: m.track == "beg" ? Theme.mute : Theme.gold) }
                                Text("\(m.vi) · \(m.lessons.count) bài").font(.caption).foregroundStyle(Theme.mute)
                                ProgressBar(value: Double(done) / Double(m.lessons.count))
                                Text("\(done)/\(m.lessons.count) hoàn thành").font(.caption).foregroundStyle(Theme.mute)
                            }
                        }
                    }
                }
                .buttonStyle(.plain)
            }
        }
    }

    func weaknesses(_ errs: [(String, Int)]) -> some View {
        Panel {
            SectionTitle(text: "Điểm yếu cần cải thiện")
            if errs.isEmpty {
                Text("Chưa có dữ liệu lỗi. Hãy làm vài tình huống trong Range Trainer – hệ thống sẽ tự phát hiện điểm yếu và gợi ý bài học.").font(.subheadline).foregroundStyle(Theme.mute)
            } else {
                ForEach(Array(errs.prefix(3).enumerated()), id: \.offset) { item in
                    let e = item.element
                    let c = e.0, n = e.1
                    if let fx = UserProgress.errorFix[c] {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(c).font(.headline)
                            Text("\(UserProgress.errorVI[c] ?? c) · \(n) lần").font(.caption).foregroundStyle(Theme.mute)
                            HStack {
                                Button("Học: \(fx.lessonName)") { app.openLesson(fx.lesson) }.buttonStyle(SecondaryButtonStyle())
                                Button(fx.screenName) { app.open(webRoute: fx.screen) }.buttonStyle(SecondaryButtonStyle())
                            }
                        }
                        .padding(Space.m)
                        .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 12))
                    }
                }
            }
        }
    }
}

struct StatLine: View {
    let title: String, value: String
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.caption).foregroundStyle(Theme.mute)
            Text(value).font(.title2.weight(.bold)).monospacedDigit()
        }
        .accessibilityElement(children: .combine)
    }
}
