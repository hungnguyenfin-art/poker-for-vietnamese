import SwiftUI
import PokerCore

struct ClubTag: View {
    let id: String
    var body: some View { Tag(text: TournamentData.shared.club(id)?.short ?? id, color: Theme.club(id)) }
}

/// Thẻ một giải trong ngày (`hnTCard`)
struct TourneyCard: View {
    let club: String
    let row: TourRow
    let isToday: Bool
    let date: String
    let now: Date

    var body: some View {
        let nm = Calendar.current.component(.hour, from: now) * 60 + Calendar.current.component(.minute, from: now)
        let stl = Tourney.state(row, isToday: isToday, nowMinutes: nm)
        let st = stl.0, label = stl.1
        let x = row.x
        let stColor: Color = st == .run ? Theme.good : st == .up ? Theme.gold : Theme.mute
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline) {
                Text(row.t.isEmpty ? "—" : row.t).font(.title2.bold().monospacedDigit())
                Text((isToday ? "Hôm nay, " : "") + Tourney.vnDate(date)).font(.caption).foregroundStyle(Theme.mute)
                Spacer()
                HStack(spacing: 5) { Circle().fill(stColor).frame(width: 8, height: 8); Text(label).font(.caption.weight(.semibold)).foregroundStyle(stColor) }
            }
            HStack(spacing: 6) { ClubTag(id: club); if !row.no.isEmpty { Tag(text: row.no) } else { Tag(text: "Satellite") } }
            Text(row.n).font(.headline).fixedSize(horizontal: false, vertical: true)
            if let x, !x.pl.isEmpty || !x.lv.isEmpty {
                HStack {
                    if !x.pl.isEmpty {
                        let p = x.pl.split(separator: "/", maxSplits: 1).map(String.init)
                        (Text(p[0]).bold() + Text(p.count > 1 ? "/\(p[1]) người chơi" : " người chơi").foregroundColor(Theme.mute)).font(.subheadline)
                    }
                    Spacer()
                    if !x.lv.isEmpty { Text(x.lv).font(.caption.weight(.semibold)).foregroundStyle(Theme.gold) }
                }
            }
            Grid(alignment: .leading, horizontalSpacing: 12, verticalSpacing: 2) {
                GridRow { Text("Buy-in"); Text("GTD"); Text("Stack chip"); Text("Đóng ĐK") }.font(.caption2).foregroundStyle(Theme.mute)
                GridRow {
                    Text(Tourney.buyInShort(row.b)).bold()
                    Text(row.g.isEmpty ? "—" : row.g).bold().foregroundStyle(Theme.gold)
                    Text(x?.stack.isEmpty == false ? x!.stack : "—").bold()
                    Text(row.regClose).bold()
                }
                .font(.subheadline.monospacedDigit())
            }
            let foot = footItems(x)
            if !foot.isEmpty || x?.url.isEmpty == false {
                FlowLayout(spacing: 10) {
                    ForEach(foot, id: \.self) { Text(md($0)).font(.caption).foregroundStyle(Theme.mute) }
                    if let u = x?.url, !u.isEmpty, let url = URL(string: u) { Link("Chi tiết giải ↗", destination: url).font(.caption.weight(.semibold)) }
                }
            }
        }
        .padding(Space.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: Theme.radius))
        .overlay(RoundedRectangle(cornerRadius: Theme.radius).strokeBorder(st == .run ? Theme.good.opacity(0.6) : Theme.line))
        .opacity(st == .done ? 0.6 : 1)
        .accessibilityElement(children: .combine)
    }

    func footItems(_ x: TourExtra?) -> [String] {
        var o: [String] = []
        if let x {
            if !x.avg.isEmpty { o.append("Stack TB: **\(x.avg)**") }
            if !x.pp.isEmpty { o.append("Prize pool: **\(x.pp)**") }
            if !x.nb.isEmpty { o.append("Blind kế: \(x.nb)") }
            if x.mins > 0 { o.append("⏱\u{FE0E} \(x.mins) phút/level") }
        }
        if let l = row.regCloseLevel { o.append("Đóng đăng ký: Level \(l) lúc \(row.regClose)") }
        return o
    }
}

struct TournamentsView: View {
    @State private var section = 0
    var body: some View {
        VStack(spacing: 0) {
            Picker("Mục", selection: $section) { Text("Lịch giải").tag(0); Text("Nhà vô địch").tag(1) }
                .pickerStyle(.segmented).padding(.horizontal).padding(.vertical, 8)
            if section == 0 { ScheduleView() } else { ChampionsView() }
        }
        .screenBackground()
        .navigationTitle(section == 0 ? "Giải đấu Hà Nội" : "News – Nhà vô địch")
    }
}

struct ClubFilter: View {
    @Binding var club: String
    var exclude: Set<String> = []
    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 6) {
                ForEach([("all", "Tất cả")] + TournamentData.shared.clubs.filter { !exclude.contains($0.id) }.map { ($0.id, $0.short) }, id: \.0) { item in
                    let k = item.0, l = item.1
                    Button { club = k; Haptics.select() } label: {
                        Text(l).font(.subheadline.weight(.semibold)).padding(.horizontal, 12).padding(.vertical, 7)
                            .foregroundStyle(club == k ? Color.white : Theme.ink)
                            .background(club == k ? (k == "all" ? Theme.gold : Theme.club(k)) : Theme.panel2, in: Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

struct ScheduleView: View {
    @Environment(AppModel.self) private var app
    @State private var club = "all"
    @State private var showAll = false
    @State private var show = "up"
    @State private var clubInfo: Club? = nil
    private let data = TournamentData.shared

    var body: some View {
        TimelineView(.periodic(from: .now, by: 60)) { ctx in
            let today = UserProgress.key(ctx.date)
            ScrollView {
                VStack(alignment: .leading, spacing: Space.l) {
                    Text("Lịch thi đấu lấy từ web của Grand Loyal (grandloyal.vn), Quads (quadspoker.vn), Center Poker (centerpoker.vn), Grand Poker Hanoi (grandpokerhanoi.com), Arena Poker (arenapoker.vn) và Royal Poker Khâm Thiên (royal-poker.com).").font(.caption).foregroundStyle(Theme.mute)
                    ClubFilter(club: $club)
                    live(today: today, now: ctx.date)
                    nowPanel(today: today)
                    ForEach(data.weekly.filter { club == "all" || $0.club == club }, id: \.self) { w in weekly(w) }
                    festivals(today: today)
                    Note(text: "Dữ liệu chỉ lấy từ web chính thức của các CLB: grandloyal.vn, quadspoker.vn, centerpoker.vn, grandpokerhanoi.com, arenapoker.vn và royal-poker.com, kiểm tra lần cuối ngày \(Tourney.vnDate(data.checked)). Bản ứng dụng này đóng gói sẵn lịch tại thời điểm phát hành, không tự cập nhật. Lịch, buy-in và guarantee có thể thay đổi – luôn xác nhận với CLB trước khi đi. Tham gia giải đấu phải tuân thủ quy định pháp luật Việt Nam về độ tuổi và giấy tờ.")
                    Text("Thông tin CLB").font(.headline)
                    ForEach(data.clubs.filter { club == "all" || $0.id == club }) { c in
                        Button { clubInfo = c } label: {
                            HStack { ClubTag(id: c.id); Text(c.name).font(.subheadline).foregroundStyle(Theme.ink); Spacer(); Image(systemName: "info.circle").foregroundStyle(Theme.mute) }
                                .padding(Space.m).background(Theme.panel, in: RoundedRectangle(cornerRadius: 10))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding()
            }
        }
        .sheet(item: $clubInfo) { ClubSheet(club: $0) }
    }

    @ViewBuilder func live(today: String, now: Date) -> some View {
        let d = data.liveDate(today: today)
        let all = d.map { data.rows(on: $0) } ?? []
        let rows = all.filter { club == "all" || $0.club == club }
        let isToday = d == today
        let nm = Calendar.current.component(.hour, from: now) * 60 + Calendar.current.component(.minute, from: now)
        let shown = showAll ? rows : rows.filter { Tourney.state($0.row, isToday: isToday, nowMinutes: nm).0 != .done }
        VStack(alignment: .leading, spacing: 10) {
            Text("Giải đấu \(isToday ? "hôm nay" : "sắp tới")").font(.title3.bold())
            Text((d.map { (isToday ? "Hôm nay" : Tourney.weekdayLong[Tourney.weekday($0)]) + ", " + Tourney.vnDate($0) } ?? "Chưa có lịch trên web CLB") + " · trạng thái tính theo giờ trên thiết bị của bạn").font(.caption).foregroundStyle(Theme.mute)
            Toggle("Hiện giải đã đóng đăng ký", isOn: $showAll).font(.subheadline)
            if shown.isEmpty {
                Text(rows.isEmpty ? "Không có giải nào trong lịch đã công bố." : "Tất cả giải trong ngày đã đóng đăng ký.").foregroundStyle(Theme.mute)
            } else {
                LazyVStack(spacing: 10) { ForEach(shown) { TourneyCard(club: $0.club, row: $0.row, isToday: isToday, date: d!, now: now) } }
            }
            let hosts = rows.compactMap { data.club($0.club)?.host }.reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } }
            let snaps = data.snap.filter { k, v in v.date == d && rows.contains { $0.club == k } }.sorted { $0.key < $1.key }
            Text("Nguồn: \(hosts.isEmpty ? "web các CLB" : hosts.joined(separator: ", "))." + snaps.map { k, v in " Số người chơi và level của \(data.club(k)?.short ?? k) là ảnh chụp lúc \(v.at) ngày \(Tourney.vnDate(v.date)) – không tự cập nhật." }.joined() + " Ô nào web CLB không công bố sẽ hiện “—”.").font(.caption2).foregroundStyle(Theme.mute)
        }
    }

    @ViewBuilder func nowPanel(today: String) -> some View {
        let live = data.festivals.filter { Tourney.status($0, today: today) == .live }
        let next = data.festivals.filter { Tourney.status($0, today: today) == .upcoming }.sorted { $0.from < $1.from }.first
        if !live.isEmpty || next != nil {
            Panel {
                ForEach(live) { f in
                    NavigationLink(value: Route.festival(f.id)) {
                        HStack { Tag(text: "Đang diễn ra", color: Theme.good); VStack(alignment: .leading) { Text(f.name).font(.subheadline.bold()); Text("\(data.club(f.club)?.short ?? "") · \(Tourney.vnDate(f.from)) – \(Tourney.vnDate(f.to))").font(.caption).foregroundStyle(Theme.mute) }; Spacer(); Image(systemName: "chevron.right").foregroundStyle(Theme.mute) }
                    }.buttonStyle(.plain)
                }
                if let f = next {
                    NavigationLink(value: Route.festival(f.id)) {
                        HStack { Tag(text: "Sắp tới", color: Theme.gold); VStack(alignment: .leading) { Text(f.name).font(.subheadline.bold()); Text("\(data.club(f.club)?.short ?? "") · còn \(Tourney.daysUntil(f.from, today: today)) ngày (\(Tourney.vnDate(f.from)))").font(.caption).foregroundStyle(Theme.mute) }; Spacer(); Image(systemName: "chevron.right").foregroundStyle(Theme.mute) }
                    }.buttonStyle(.plain)
                }
            }
        }
    }

    func weekly(_ w: WeeklySchedule) -> some View {
        Panel {
            HStack { Text(w.title).font(.headline); Spacer(); ClubTag(id: w.club) }
            Text("Theo lịch tuần \(w.week) trên web CLB – các giải lặp lại hằng tuần, có thể thay đổi.").font(.caption).foregroundStyle(Theme.mute)
            ForEach(w.rows, id: \.self) { r in
                HStack(alignment: .top) {
                    Text(r.t).font(.subheadline.monospacedDigit()).frame(width: 50, alignment: .leading)
                    VStack(alignment: .leading, spacing: 2) { Text(r.n).font(.subheadline.bold()); Text(r.d).font(.caption).foregroundStyle(Theme.mute) }
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) { Text(Tourney.buyInFull(r.b)).font(.caption.monospacedDigit()); Text(Tourney.gtdLong(r.g)).font(.caption.monospacedDigit()).foregroundStyle(Theme.gold) }
                }
                Divider()
            }
            if let u = URL(string: w.src) { Link("Xem lịch tuần trên \(data.club(w.club)?.web.replacingOccurrences(of: "https://", with: "") ?? "web CLB")", destination: u).font(.subheadline) }
        }
    }

    func festList(today: String, saved: [String: Double]) -> [Festival] {
        var list = data.festivals.filter { club == "all" || $0.club == club }
        switch show {
        case "up": list = list.filter { Tourney.status($0, today: today) != .ended }
        case "end": list = list.filter { Tourney.status($0, today: today) == .ended }
        default: list = list.filter { saved[$0.id] != nil }
        }
        return list.sorted { show == "end" ? $0.from > $1.from : $0.from < $1.from }
    }

    @ViewBuilder func festivals(today: String) -> some View {
        let saved = app.progress.hn.saved
        let list = festList(today: today, saved: saved)
        Text("Series / festival").font(.title3.bold())
        Picker("Hiển thị", selection: $show) { Text("Đang & sắp diễn ra").tag("up"); Text("Đã lưu").tag("saved"); Text("Đã kết thúc").tag("end") }.pickerStyle(.segmented)
        if list.isEmpty { Text("Không có festival phù hợp.").foregroundStyle(Theme.mute) }
        ForEach(list) { f in
            NavigationLink(value: Route.festival(f.id)) { FestivalRow(f: f, today: today, saved: saved[f.id] != nil) }.buttonStyle(.plain)
        }
    }
}

struct FestivalBadge: View {
    let f: Festival, today: String
    var body: some View {
        switch Tourney.status(f, today: today) {
        case .live: Tag(text: "Đang diễn ra", color: Theme.good)
        case .upcoming: Tag(text: "Còn \(Tourney.daysUntil(f.from, today: today)) ngày", color: Theme.gold)
        case .ended: Tag(text: "Đã kết thúc")
        }
    }
}

struct FestivalRow: View {
    let f: Festival, today: String, saved: Bool
    var body: some View {
        HStack(alignment: .top) {
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) { FestivalBadge(f: f, today: today); ClubTag(id: f.club) }
                Text(f.name).font(.headline).foregroundStyle(Theme.ink).multilineTextAlignment(.leading)
                Text("\(Tourney.vnDate(f.from)) – \(Tourney.vnDate(f.to))" + (f.gtd.isEmpty ? "" : " · " + f.gtd)).font(.caption).foregroundStyle(Theme.mute)
            }
            Spacer()
            if saved { Image(systemName: "star.fill").foregroundStyle(Theme.gold) }
            Image(systemName: "chevron.right").foregroundStyle(Theme.mute)
        }
        .padding(Space.m)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: Theme.radius))
    }
}

/// "13–15/12" có chứa hôm nay không (`hnToday`)
func festEventIsToday(_ d: String, festFrom: String, today: String) -> Bool {
    let parts = d.split(separator: "/")
    guard parts.count == 2, let mo = Int(parts[1]) else { return false }
    let range = parts[0].split(separator: "–")
    guard let a = range.first.flatMap({ Int($0) }) else { return false }
    let b = range.count > 1 ? (Int(range[1]) ?? a) : a
    let t = today.split(separator: "-").compactMap { Int($0) }
    guard t.count == 3, let y = Int(festFrom.prefix(4)) else { return false }
    return t[0] == y && t[1] == mo && t[2] >= a && t[2] <= b
}

struct FestivalView: View {
    let festivalID: String
    @Environment(AppModel.self) private var app
    @Environment(\.openURL) private var openURL
    @State private var day: String? = nil
    @State private var sat = false
    @State private var note = ""
    private let data = TournamentData.shared

    var body: some View {
        if let f = data.festivals.first(where: { $0.id == festivalID }), let c = data.club(f.club) {
            let today = AppModel.todayKey()
            let saved = app.progress.hn.saved[f.id] != nil
            ScrollView {
                VStack(alignment: .leading, spacing: Space.l) {
                    VStack(alignment: .leading, spacing: 6) {
                        HStack(spacing: 6) { FestivalBadge(f: f, today: today); ClubTag(id: f.club) }
                        Text(f.name).font(.title2.bold())
                        Text("\(Tourney.vnDate(f.from)) – \(Tourney.vnDate(f.to))" + (f.gtd.isEmpty ? "" : " · " + f.gtd)).font(.subheadline).foregroundStyle(Theme.mute)
                    }
                    HStack {
                        Button(saved ? "★ Đã lưu" : "☆ Lưu") { toggleSave(f.id) }.buttonStyle(PrimaryButtonStyle(color: saved ? Theme.gold : Theme.mute))
                        if Tourney.status(f, today: today) != .ended, let u = Tourney.calendarURL(f, club: c) {
                            Button("Thêm vào Google Calendar") { openURL(u) }.buttonStyle(SecondaryButtonStyle())
                        }
                    }
                    HStack(spacing: 16) {
                        if let u = URL(string: f.src) { Link("Nguồn lịch ↗", destination: u) }
                        if let u = URL(string: c.web) { Link("Website CLB ↗", destination: u) }
                    }
                    .font(.subheadline)
                    if !f.ev.isEmpty {
                        Panel {
                            Text("Event chính").font(.headline)
                            ForEach(f.ev, id: \.self) { e in
                                let isT = festEventIsToday(e.d, festFrom: f.from, today: today)
                                HStack(alignment: .top) {
                                    VStack(alignment: .leading) { Text(e.d).font(.subheadline.monospacedDigit()); if isT { Text("Hôm nay").font(.caption2.bold()).foregroundStyle(Theme.good) } }.frame(width: 64, alignment: .leading)
                                    VStack(alignment: .leading, spacing: 2) { Text(e.n).font(.subheadline.bold()); if !e.fl.isEmpty { Text(e.fl).font(.caption).foregroundStyle(Theme.mute) } }
                                    Spacer()
                                    VStack(alignment: .trailing, spacing: 2) { Text(Tourney.buyInFull(e.b)).font(.caption.monospacedDigit()); Text(Tourney.gtdLong(e.g)).font(.caption.monospacedDigit()).foregroundStyle(Theme.gold) }
                                }
                                .padding(6)
                                .background(isT ? Theme.goldBg : .clear, in: RoundedRectangle(cornerRadius: 8))
                            }
                            let days = data.days(of: f)
                            Text("Event chính của series." + (days.isEmpty ? " Lịch đầy đủ xem ở nguồn bên dưới." : " Lịch từng ngày ở bên dưới.")).font(.caption).foregroundStyle(Theme.mute)
                        }
                    } else {
                        Text("Chi tiết event xem ở nguồn lịch của CLB.").font(.caption).foregroundStyle(Theme.mute)
                    }
                    dayTable(f, today: today)
                    Panel {
                        Text("Ghi chú của bạn").font(.headline)
                        TextField("VD: đặt phòng gần CLB, chơi Kick Off flight ngày 13/12…", text: $note, axis: .vertical)
                            .lineLimit(2...6).textFieldStyle(.roundedBorder)
                            .onChange(of: note) { _, v in saveNote(f.id, v) }
                    }
                }
                .padding()
            }
            .scrollDismissesKeyboard(.interactively)
            .screenBackground()
            .navigationTitle(c.short)
            .navigationBarTitleDisplayMode(.inline)
            .onAppear { note = app.progress.hn.notes[f.id] ?? "" }
        } else {
            ContentUnavailableView("Không tìm thấy festival", systemImage: "calendar.badge.exclamationmark")
        }
    }

    @ViewBuilder func dayTable(_ f: Festival, today: String) -> some View {
        let days = data.days(of: f)
        if !days.isEmpty {
            let ds = days.keys.sorted()
            let d = day ?? (ds.contains(today) ? today : ds.first { $0 > today } ?? ds[0])
            let rows = (days[d] ?? []).filter { sat || !$0.no.isEmpty }
            Panel {
                Text("Lịch từng ngày").font(.headline)
                ScrollViewReader { proxy in
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 6) {
                            ForEach(ds, id: \.self) { x in
                                Button { day = x } label: {
                                    VStack(spacing: 1) {
                                        Text(Tourney.weekdayShort[Tourney.weekday(x)]).font(.caption2)
                                        Text("\(x.suffix(2))/\(x.dropFirst(5).prefix(2))").font(.subheadline.bold())
                                        if x == today { Text("hôm nay").font(.system(size: 9)).foregroundStyle(Theme.good) }
                                    }
                                    .padding(.horizontal, 10).padding(.vertical, 6)
                                    .foregroundStyle(x == d ? Color.white : Theme.ink)
                                    .background(x == d ? Theme.gold : Theme.panel2, in: RoundedRectangle(cornerRadius: 8))
                                }
                                .buttonStyle(.plain).id(x)
                            }
                        }
                    }
                    .onAppear { proxy.scrollTo(d, anchor: .center) }
                }
                Toggle("Hiện satellite", isOn: $sat).font(.subheadline)
                if rows.isEmpty { Text("Không có giải trong ngày này.").foregroundStyle(Theme.mute) }
                ForEach(Array(rows.enumerated()), id: \.offset) { item in
                    let r = item.element
                    HStack(alignment: .top) {
                        Text(r.t.isEmpty ? "—" : r.t).font(.subheadline.monospacedDigit()).frame(width: 50, alignment: .leading)
                        VStack(alignment: .leading, spacing: 2) {
                            if r.no.isEmpty { Tag(text: "Satellite") } else { Text(r.no).font(.caption).foregroundStyle(Theme.mute) }
                            Text(r.n).font(.subheadline.bold())
                        }
                        Spacer()
                        VStack(alignment: .trailing, spacing: 2) { Text(Tourney.buyInFull(r.b)).font(.caption.monospacedDigit()); Text(Tourney.gtdLong(r.g)).font(.caption.monospacedDigit()).foregroundStyle(Theme.gold) }
                    }
                    .padding(6)
                    .background(Tourney.isHighlight(r) ? Theme.goldBg : .clear, in: RoundedRectangle(cornerRadius: 8))
                }
            }
        }
    }

    func toggleSave(_ id: String) {
        app.update { p in if p.hn.saved[id] != nil { p.hn.saved[id] = nil } else { p.hn.saved[id] = Date().timeIntervalSince1970 * 1000 }; return [] }
        Haptics.tap()
    }

    func saveNote(_ id: String, _ v: String) {
        let s = String(v.prefix(1000))
        app.update { p in p.hn.notes[id] = s.isEmpty ? nil : s; return [] }
    }
}

struct ClubSheet: View {
    let club: Club
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            List {
                Section {
                    KVRow(key: "Địa chỉ", value: club.addr)
                    if !club.phone.isEmpty { KVRow(key: "Điện thoại", value: club.phone) }
                    if !club.hours.isEmpty { KVRow(key: "Giờ mở cửa", value: club.hours) }
                }
                if !club.notes.isEmpty { Section("Ghi chú") { ForEach(club.notes, id: \.self) { Text($0).font(.subheadline) } } }
                Section {
                    if let u = URL(string: club.web) { Link("Website: \(club.host)", destination: u) }
                    if !club.fb.isEmpty, let u = URL(string: club.fb) { Link("Facebook", destination: u) }
                    if !club.map.isEmpty, let u = URL(string: club.map) { Link("Mở bản đồ", destination: u) }
                    if !club.phone.isEmpty, let u = URL(string: "tel:" + club.phone.filter { $0.isNumber || $0 == "+" }) { Link("Gọi \(club.phone)", destination: u) }
                }
            }
            .navigationTitle(club.name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Xong") { dismiss() } } }
        }
        .presentationDetents([.medium, .large])
    }
}

struct ChampionsView: View {
    @State private var club = "all"
    @State private var big = false
    @State private var query = ""
    @State private var limit = 40
    private let data = ChampionData.shared

    var body: some View {
        let rows = data.filter(club: club, bigOnly: big, query: query)
        let st = ChampionData.stats(rows), multi = st.filter { $0.titles > 1 }
        let top = rows.filter { $0.pz > 0 }.max { $0.pz < $1.pz }
        let per = TournamentData.shared.clubs.map { c in (c.id, data.rows.filter { $0.c == c.id }.count) }.filter { $0.1 > 0 }
        let mx = max(1, per.map(\.1).max() ?? 1)
        let news = data.news.filter { club == "all" || $0.c == club }
        ScrollView {
            VStack(alignment: .leading, spacing: Space.l) {
                Text("Thống kê người vô địch các giải của CLB poker Hà Nội. Dữ liệu chỉ lấy từ web chính thức: centerpoker.vn, arenapoker.vn (bảng Payouts), quadspoker.vn (trang series & tin), grandpokerhanoi.com (News), royal-poker.com (Last Series Champions).").font(.caption).foregroundStyle(Theme.mute)
                ClubFilter(club: $club, exclude: ["gl"]).onChange(of: club) { _, _ in limit = 40 }
                HStack {
                    Toggle("Chỉ giải lớn", isOn: $big).fixedSize()
                    TextField("Tìm người chơi / giải…", text: $query).textFieldStyle(.roundedBorder).autocorrectionDisabled()
                }
                .font(.subheadline)
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                    StatTile(title: "Danh hiệu", value: "\(rows.count)")
                    StatTile(title: "Nhà vô địch khác nhau", value: "\(st.count)")
                    StatTile(title: "Vô địch ≥ 2 lần", value: "\(multi.count)")
                    StatTile(title: "Giải nhất cao nhất", value: top.map { ChampionData.money($0.pz) } ?? "—", sub: top.map { "\($0.w) · \($0.n)" })
                }
                Panel {
                    Text("Bảng xếp hạng danh hiệu").font(.headline)
                    Text("Gộp theo tên hiển thị trên web CLB (tên trùng có thể là người khác nhau).").font(.caption).foregroundStyle(Theme.mute)
                    if st.isEmpty { Text("Không có dữ liệu.").foregroundStyle(Theme.mute) }
                    ForEach(Array(st.prefix(10).enumerated()), id: \.element.id) { item in
                        let i = item.offset, s = item.element
                        HStack {
                            Text("\(i + 1)").font(.subheadline.monospacedDigit()).frame(width: 22, alignment: .leading)
                            VStack(alignment: .leading, spacing: 3) {
                                Text(s.name).font(.subheadline.bold())
                                HStack(spacing: 4) { ForEach(s.clubs, id: \.self) { ClubTag(id: $0) } }
                            }
                            Spacer()
                            VStack(alignment: .trailing) { Text("\(s.titles) cúp").font(.subheadline.bold()); Text(ChampionData.money(s.prize)).font(.caption.monospacedDigit()).foregroundStyle(Theme.mute) }
                        }
                    }
                    Text("Cột tiền: tổng tiền giải nhất, chỉ tính các web có công bố (Center Poker, Arena).").font(.caption2).foregroundStyle(Theme.mute)
                }
                Panel {
                    Text("Danh hiệu theo CLB").font(.headline)
                    ForEach(per, id: \.0) { item in
                        let k = item.0, n = item.1
                        HStack { Text(TournamentData.shared.club(k)?.short ?? k).font(.subheadline).frame(width: 100, alignment: .leading); ProgressBar(value: Double(n) / Double(mx)); Text("\(n)").font(.subheadline.monospacedDigit()).frame(width: 36, alignment: .trailing) }
                    }
                    Text("Tin vô địch mới").font(.headline).padding(.top, 6)
                    if news.isEmpty { Text("Không có tin.").font(.caption).foregroundStyle(Theme.mute) }
                    ForEach(news) { n in
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 3) {
                                HStack(spacing: 6) { ClubTag(id: n.c); Text(Tourney.vnDate(n.d)).font(.caption).foregroundStyle(Theme.mute) }
                                Text(n.t).font(.subheadline)
                            }
                            Spacer()
                            if let u = URL(string: n.url) { Link("Đọc ↗", destination: u).font(.caption.weight(.semibold)) }
                        }
                    }
                }
                Panel {
                    HStack { Text("Danh sách nhà vô địch").font(.headline); Spacer(); Text("\(min(rows.count, limit))/\(rows.count)").font(.caption).foregroundStyle(Theme.mute) }
                    LazyVStack(alignment: .leading, spacing: 10) {
                        ForEach(rows.prefix(limit)) { r in ChampionRowView(r: r); Divider() }
                    }
                    if rows.count > limit { Button("Xem thêm") { limit += 60 }.buttonStyle(SecondaryButtonStyle()) }
                }
                Note(text: "Center Poker: các giải buy-in từ 3.3M (bảng Payouts trên centerpoker.vn, 20/09 – 28/11/2026). Arena: giải từ 854K trên arenapoker.vn. Quads: QPC Circuit 2026 (giải nhất không công bố, hiện GTD). Grand Poker: Opening Series 13–15/11/2026. Royal Poker: RPT Championship IV (12–22/09) và RPT V – Grand Final (từ 30/11), prize pool theo lịch trên royal-poker.com. Grand Loyal chưa đăng kết quả vô địch có thể đọc được trên grandloyal.vn nên chưa có trong bảng. Cập nhật ngày \(Tourney.vnDate(data.checked)).")
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
    }
}

struct ChampionRowView: View {
    let r: ChampionRow
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 6) { Text(Tourney.vnDate(r.d)).font(.caption.monospacedDigit()).foregroundStyle(Theme.mute); ClubTag(id: r.c); Spacer(); if let u = URL(string: r.url) { Link("Nguồn ↗", destination: u).font(.caption) } }
            Text(r.n).font(.subheadline.bold())
            if !r.series.isEmpty { Text(r.series).font(.caption).foregroundStyle(Theme.mute) }
            (Text("♛ ") + Text(r.w).bold() + Text(r.cc.isEmpty ? "" : "  " + r.cc).foregroundColor(Theme.mute)).font(.subheadline)
            HStack(spacing: 14) {
                if r.b > 0 { Text("Buy-in \(ChampionData.money(r.b))") }
                if r.pz > 0 { Text("Giải nhất \(ChampionData.money(r.pz))").foregroundStyle(Theme.gold) }
                if r.e > 0 { Text("\(VN.enInt(Double(r.e))) entries") }
                if r.pool > 0 { Text("Pool \(ChampionData.money(r.pool))") }
                if r.gtd > 0 { Text("GTD \(ChampionData.money(r.gtd))") }
            }
            .font(.caption.monospacedDigit())
        }
    }
}
