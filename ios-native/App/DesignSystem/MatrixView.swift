import SwiftUI
import PokerCore

/// Cách tô một ô của ma trận
struct CellStyle {
    var fills: [(Color, Double)] = []
    var base: Color = Theme.action("fold")
    var border: Color?
    var dim = false
    var text: Color?
}

/// Ma trận 13×13 vẽ bằng Canvas: chạm để chọn ô, kéo để tô nhiều ô (khi có `onPaint`).
struct MatrixView: View {
    let style: (String) -> CellStyle
    var selected: String?
    var onTap: ((String) -> Void)?
    /// (hand, true = tô / false = bỏ tô)
    var onPaint: ((String, Bool) -> Void)?
    var isPainted: ((String) -> Bool)?
    var compact = false

    @State private var paintMode: Bool? = nil
    @State private var lastCell: String? = nil

    static func chartStyle(_ ch: Chart, highlight: String? = nil) -> (String) -> CellStyle {
        { h in
            let f = ch.freq(h)
            var s = CellStyle()
            s.fills = Act.fillOrder.compactMap { k in f[k] > 0 ? (Theme.action(k), f[k]) : nil }
            if let hl = highlight, hl != "all", !(f[hl] > 0) { s.dim = true }
            return s
        }
    }

    var body: some View {
        GeometryReader { g in
            let side = min(g.size.width, g.size.height)
            let cell = side / 13
            Canvas { ctx, _ in
                for i in 0..<13 {
                    for j in 0..<13 {
                        let h = Hands.at(i, j)
                        let st = style(h)
                        let r = CGRect(x: CGFloat(j) * cell + 0.75, y: CGFloat(i) * cell + 0.75, width: cell - 1.5, height: cell - 1.5)
                        let path = Path(roundedRect: r, cornerRadius: compact ? 1.5 : 3)
                        ctx.fill(path, with: .color(st.base))
                        if !st.fills.isEmpty {
                            var x = r.minX
                            ctx.drawLayer { l in
                                l.clip(to: path)
                                for (c, w) in st.fills {
                                    let fw = r.width * CGFloat(w)
                                    l.fill(Path(CGRect(x: x, y: r.minY, width: fw, height: r.height)), with: .color(c))
                                    x += fw
                                }
                            }
                        }
                        if st.dim { ctx.fill(path, with: .color(Theme.bg.opacity(0.62))) }
                        if let b = st.border { ctx.stroke(Path(roundedRect: r.insetBy(dx: 1, dy: 1), cornerRadius: 3), with: .color(b), lineWidth: 2) }
                        if h == selected { ctx.stroke(Path(roundedRect: r.insetBy(dx: 0.5, dy: 0.5), cornerRadius: 3), with: .color(Theme.ink), lineWidth: 2.5) }
                        if !compact {
                            let filled = !st.fills.isEmpty && !st.dim
                            let tc = st.text ?? (filled ? Color.white : Theme.ink.opacity(st.dim ? 0.45 : 0.8))
                            ctx.draw(Text(h).font(.system(size: max(7, cell * 0.3), weight: .semibold)).foregroundColor(tc), at: CGPoint(x: r.midX, y: r.midY))
                        }
                    }
                }
            }
            .frame(width: side, height: side)
            .contentShape(Rectangle())
            .gesture(DragGesture(minimumDistance: 0).onChanged { v in
                guard let h = hand(at: v.location, cell: cell) else { return }
                if let onPaint {
                    if paintMode == nil { paintMode = !(isPainted?(h) ?? false); lastCell = nil }
                    if h != lastCell, let m = paintMode { lastCell = h; onPaint(h, m); Haptics.select() }
                }
            }.onEnded { v in
                if onPaint != nil { paintMode = nil; lastCell = nil; return }
                if hypot(v.translation.width, v.translation.height) < 10, let h = hand(at: v.location, cell: cell) { onTap?(h); Haptics.select() }
            })
            .accessibilityElement()
            .accessibilityLabel("Ma trận hand 13×13")
            .accessibilityHint(onPaint != nil ? "Chạm hoặc kéo để tô ô" : "Chạm vào ô để xem chi tiết")
        }
        .aspectRatio(1, contentMode: .fit)
    }

    func hand(at p: CGPoint, cell: CGFloat) -> String? {
        let j = Int(p.x / cell), i = Int(p.y / cell)
        guard (0..<13).contains(i), (0..<13).contains(j) else { return nil }
        return Hands.at(i, j)
    }
}

/// Chú giải màu + % của chart
struct ChartLegend: View {
    let chart: Chart
    var body: some View {
        let st = chart.stats()
        let keys = Act.order.filter { (st[$0] ?? 0) > 0 }
        FlowLayout(spacing: 10) {
            ForEach(keys, id: \.self) { k in
                HStack(spacing: 5) {
                    RoundedRectangle(cornerRadius: 3).fill(Theme.action(k)).frame(width: 12, height: 12)
                    Text("\(Act.label(k)) ").font(.caption) + Text("\(VN.num((st[k] ?? 0) / 1326 * 100, 1))%").font(.caption.weight(.bold))
                }
            }
        }
    }
}

/// Bố cục tự xuống dòng (cho tag, nút preset…)
struct FlowLayout: Layout {
    var spacing: CGFloat = 8
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let maxW = proposal.width ?? .infinity
        var x: CGFloat = 0, y: CGFloat = 0, rowH: CGFloat = 0, w: CGFloat = 0
        for s in subviews {
            let sz = s.sizeThatFits(.unspecified)
            if x > 0 && x + sz.width > maxW { x = 0; y += rowH + spacing; rowH = 0 }
            x += sz.width + spacing; rowH = max(rowH, sz.height); w = max(w, x - spacing)
        }
        return CGSize(width: min(w, maxW), height: y + rowH)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX, y = bounds.minY, rowH: CGFloat = 0
        for s in subviews {
            let sz = s.sizeThatFits(.unspecified)
            if x > bounds.minX && x + sz.width > bounds.maxX { x = bounds.minX; y += rowH + spacing; rowH = 0 }
            s.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(sz))
            x += sz.width + spacing; rowH = max(rowH, sz.height)
        }
    }
}
