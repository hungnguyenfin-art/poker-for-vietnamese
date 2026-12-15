import SwiftUI
import PokerCore

struct PlayingCard: View {
    enum Size { case sm, md, lg
        var w: CGFloat { switch self { case .sm: 34; case .md: 46; case .lg: 62 } }
        var h: CGFloat { w * 1.39 }
        var font: CGFloat { switch self { case .sm: 15; case .md: 20; case .lg: 27 } }
    }
    let card: Card?
    var size: Size = .md
    @Environment(AppModel.self) private var app

    static func color(_ suit: Int, fourColor: Bool) -> Color {
        switch suit {
        case 1: return Color(hex: 0xD0322B)
        case 2: return fourColor ? Color(hex: 0x2563C9) : Color(hex: 0xD0322B)
        case 3: return fourColor ? Color(hex: 0x1F8A43) : Color(hex: 0x1B1B1B)
        default: return Color(hex: 0x1B1B1B)
        }
    }

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size == .sm ? 5 : 7, style: .continuous)
                .fill(card == nil ? AnyShapeStyle(LinearGradient(colors: [Theme.felt, Theme.felt2], startPoint: .top, endPoint: .bottom)) : AnyShapeStyle(Color(hex: 0xFBFAF7)))
                .shadow(color: .black.opacity(0.25), radius: 3, y: 2)
            if let c = card {
                VStack(spacing: 1) {
                    Text(Cards.rankLabel(c)).font(.system(size: size.font, weight: .heavy, design: .rounded))
                    Text(Cards.suitSymbols[Cards.suit(c)]).font(.system(size: size.font * 0.9))
                }
                .foregroundStyle(Self.color(Cards.suit(c), fourColor: !app.progress.two))
                .minimumScaleFactor(0.5)
            }
        }
        .frame(width: size.w, height: size.h)
        .accessibilityLabel(card.map { Cards.pretty($0) } ?? "Lá úp")
    }
}

struct CardRow: View {
    let cards: [Card]
    var size: PlayingCard.Size = .md
    var body: some View { HStack(spacing: 4) { ForEach(cards, id: \.self) { PlayingCard(card: $0, size: size) } } }
}

/// Chọn lá bài theo nhóm (Hero / Villain / Board) – port `makeCP`
struct CardPicker: View {
    struct Group: Identifiable { let id: String; let title: String; let max: Int }
    let groups: [Group]
    @Binding var selection: [String: [Card]]
    @Binding var active: String
    @Environment(AppModel.self) private var app

    var used: Set<Card> { Set(selection.values.flatMap { $0 }) }

    var body: some View {
        VStack(alignment: .leading, spacing: Space.m) {
            ForEach(groups) { g in
                VStack(alignment: .leading, spacing: 6) {
                    Text(g.title).font(.subheadline.weight(.semibold))
                    HStack(spacing: 6) {
                        ForEach(0..<g.max, id: \.self) { i in
                            let cards = selection[g.id] ?? []
                            Button {
                                if i < cards.count { selection[g.id]?.remove(at: i) }
                                active = g.id
                                Haptics.tap()
                            } label: {
                                if i < cards.count { PlayingCard(card: cards[i], size: .sm) }
                                else {
                                    RoundedRectangle(cornerRadius: 5).strokeBorder(active == g.id && i == cards.count ? Theme.gold : Theme.line, style: StrokeStyle(lineWidth: 1.5, dash: [4]))
                                        .frame(width: 34, height: 47).overlay(Image(systemName: "plus").font(.caption).foregroundStyle(Theme.mute))
                                }
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel(i < cards.count ? "Bỏ lá \(Cards.pretty(cards[i]))" : "Ô trống \(g.title)")
                        }
                    }
                }
            }
            Grid(horizontalSpacing: 3, verticalSpacing: 3) {
                ForEach(0..<4, id: \.self) { s in
                    GridRow {
                        ForEach((0..<13).reversed(), id: \.self) { r in
                            let c = r * 4 + s
                            Button { pick(c) } label: {
                                VStack(spacing: 0) {
                                    Text(String(Cards.ranks[r])).font(.system(size: 13, weight: .bold))
                                    Text(Cards.suitSymbols[s]).font(.system(size: 11))
                                }
                                .frame(maxWidth: .infinity, minHeight: 36)
                                .foregroundStyle(PlayingCard.color(s, fourColor: !app.progress.two))
                                .background(Color(hex: 0xFBFAF7).opacity(used.contains(c) ? 0.25 : 1), in: RoundedRectangle(cornerRadius: 5))
                            }
                            .buttonStyle(.plain)
                            .disabled(used.contains(c))
                            .accessibilityLabel(Cards.pretty(c))
                        }
                    }
                }
            }
        }
    }

    func pick(_ c: Card) {
        var g = active
        if (selection[g]?.count ?? 0) >= (groups.first { $0.id == g }?.max ?? 0) {
            guard let nx = groups.first(where: { (selection[$0.id]?.count ?? 0) < $0.max }) else { app.toast("Đã đủ lá bài – bấm vào một lá để bỏ."); return }
            g = nx.id
        }
        selection[g, default: []].append(c)
        Haptics.tap()
        let gmax = groups.first { $0.id == g }?.max ?? 0
        if (selection[g]?.count ?? 0) >= gmax, let nx = groups.first(where: { (selection[$0.id]?.count ?? 0) < $0.max }) { active = nx.id } else { active = g }
    }
}
