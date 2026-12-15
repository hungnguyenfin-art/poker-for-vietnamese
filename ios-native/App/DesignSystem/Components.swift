import SwiftUI
import PokerCore

/// Khối nền bo góc giống `.pan` của Web
struct Panel<Content: View>: View {
    var padding: CGFloat = Space.l
    var fill: Color = Theme.panel
    @ViewBuilder var content: Content
    var body: some View {
        VStack(alignment: .leading, spacing: Space.m) { content }
            .padding(padding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(fill, in: RoundedRectangle(cornerRadius: Theme.radius, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: Theme.radius, style: .continuous).strokeBorder(Theme.line, lineWidth: 1))
    }
}

struct Tag: View {
    let text: String
    var color: Color = Theme.mute
    var filled = false
    var body: some View {
        Text(text).font(.caption.weight(.semibold)).lineLimit(1)
            .padding(.horizontal, 8).padding(.vertical, 3)
            .foregroundStyle(filled ? Color.white : color)
            .background(filled ? color : color.opacity(0.14), in: Capsule())
    }
}

struct SectionTitle: View {
    let text: String
    var trailing: String?
    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(text).font(.headline)
            Spacer()
            if let trailing { Text(trailing).font(.caption).foregroundStyle(Theme.mute) }
        }
    }
}

struct StatTile: View {
    let title: String
    let value: String
    var sub: String?
    var valueColor: Color = Theme.ink
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption).foregroundStyle(Theme.mute).lineLimit(2)
            Text(value).font(.title2.weight(.bold)).monospacedDigit().foregroundStyle(valueColor).minimumScaleFactor(0.6).lineLimit(1)
            if let sub { Text(sub).font(.caption2).foregroundStyle(Theme.mute).lineLimit(2) }
        }
        .padding(Space.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        .accessibilityElement(children: .combine)
    }
}

struct ProgressBar: View {
    let value: Double
    var color: Color = Theme.gold
    var height: CGFloat = 8
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Theme.panel2)
                Capsule().fill(color).frame(width: max(0, min(1, value.isFinite ? value : 0)) * g.size.width)
            }
        }
        .frame(height: height)
        .accessibilityValue(VN.pct(value, 0))
    }
}

/// Thanh tần suất từng action (`freqBars`)
struct FreqBars: View {
    let freq: Freq
    let keys: [String]
    var body: some View {
        VStack(spacing: 6) {
            ForEach(keys, id: \.self) { k in
                HStack(spacing: 8) {
                    Text(Act.label(k)).font(.subheadline).frame(width: 64, alignment: .leading)
                    ProgressBar(value: freq[k], color: Theme.action(k), height: 10)
                    Text("\(Int((freq[k] * 100).rounded()))%").font(.subheadline.monospacedDigit()).frame(width: 44, alignment: .trailing)
                }
                .accessibilityElement(children: .combine)
            }
        }
    }
}

/// Thanh tỷ lệ nhiều đoạn (`.eqbar`)
struct SegmentBar: View {
    let parts: [(Double, Color, String)]
    var height: CGFloat = 22
    var body: some View {
        GeometryReader { g in
            HStack(spacing: 0) {
                ForEach(parts.indices, id: \.self) { i in
                    let p = parts[i]
                    ZStack {
                        p.1
                        if p.0 > 0.12 && !p.2.isEmpty { Text(p.2).font(.caption2.weight(.bold)).foregroundStyle(.white).lineLimit(1).minimumScaleFactor(0.6) }
                    }
                    .frame(width: max(0, p.0) * g.size.width)
                }
                Spacer(minLength: 0)
            }
        }
        .frame(height: height)
        .background(Theme.panel2)
        .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
    }
}

struct Verdict: View {
    /// ok | mix | no
    let kind: String
    let text: String
    var color: Color { kind == "ok" ? Theme.good : kind == "mix" ? Theme.warn : Theme.bad }
    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            Image(systemName: kind == "ok" ? "checkmark.circle.fill" : kind == "mix" ? "circle.lefthalf.filled" : "xmark.circle.fill")
            Text(text).fixedSize(horizontal: false, vertical: true)
        }
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(color)
        .padding(Space.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(color.opacity(0.12), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
    }
}

struct Ring: View {
    let value: Int?
    var label = "Điểm GTO"
    var size: CGFloat = 140
    var body: some View {
        ZStack {
            Circle().stroke(Theme.panel2, lineWidth: 12)
            Circle().trim(from: 0, to: CGFloat(value ?? 0) / 100).stroke(Theme.gold, style: StrokeStyle(lineWidth: 12, lineCap: .round)).rotationEffect(.degrees(-90))
            VStack(spacing: 2) {
                Text(value.map(String.init) ?? "—").font(.system(size: size / 4, weight: .bold)).monospacedDigit()
                Text(label).font(.caption).foregroundStyle(Theme.mute)
            }
        }
        .frame(width: size, height: size)
        .accessibilityElement(children: .combine)
    }
}

/// Hàng khoá – giá trị (`dl.kv`)
struct KVRow: View {
    let key: String
    let value: String
    var color: Color = Theme.ink
    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(key).foregroundStyle(Theme.mute)
            Spacer(minLength: 12)
            Text(value).fontWeight(.semibold).monospacedDigit().foregroundStyle(color).multilineTextAlignment(.trailing)
        }
        .font(.subheadline)
    }
}

struct Bullets: View {
    let items: [String]
    var font: Font = .subheadline
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            ForEach(items.indices, id: \.self) { i in
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("•").foregroundStyle(Theme.gold)
                    Text(md(items[i])).fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .font(font)
    }
}

/// Đáp án trắc nghiệm (`.qopt`)
struct ChoiceButton: View {
    let text: String
    /// nil = chưa trả lời; true = đáp án đúng; false = lựa chọn sai của người chơi
    var state: Bool?
    var disabled = false
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            HStack {
                Text(text).multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true)
                Spacer()
                if state == true { Image(systemName: "checkmark.circle.fill").foregroundStyle(Theme.good) }
                if state == false { Image(systemName: "xmark.circle.fill").foregroundStyle(Theme.bad) }
            }
            .padding(Space.m)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background((state == true ? Theme.good : state == false ? Theme.bad : Theme.panel2).opacity(state == nil ? 1 : 0.16), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).strokeBorder(state == true ? Theme.good : state == false ? Theme.bad : Theme.line))
        }
        .buttonStyle(.plain)
        .disabled(disabled)
    }
}

struct PrimaryButtonStyle: ButtonStyle {
    var color: Color = Theme.gold
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .padding(.vertical, 12).padding(.horizontal, 16)
            .frame(maxWidth: .infinity)
            .foregroundStyle(Color.white)
            .background(color.opacity(configuration.isPressed ? 0.8 : 1), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}
struct SecondaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.subheadline.weight(.semibold))
            .padding(.vertical, 10).padding(.horizontal, 14)
            .frame(maxWidth: .infinity)
            .foregroundStyle(Theme.ink)
            .background(Theme.panel2.opacity(configuration.isPressed ? 0.7 : 1), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

struct Note: View {
    let text: String
    var body: some View {
        Text(md(text)).font(.footnote).foregroundStyle(Theme.mute).fixedSize(horizontal: false, vertical: true)
    }
}

struct DemoBadge: View { var body: some View { Tag(text: "Dữ liệu huấn luyện minh họa", color: Theme.warn) } }

/// Markdown đơn giản (**đậm**) → AttributedString
func md(_ s: String) -> AttributedString {
    (try? AttributedString(markdown: s, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace))) ?? AttributedString(s)
}

extension View {
    func screenBackground() -> some View { background(Theme.bg.ignoresSafeArea()) }
}
