import Foundation

/// Bộ đánh giá 5–7 lá, cho điểm giống hệt `evalHand` của Web (cùng thang điểm để test đối chiếu).
public enum Evaluator {
    public static let base = 759_375 // 15^5
    public static let categoryNames = ["Mậu thầu (High Card)", "Một đôi (One Pair)", "Hai đôi (Two Pair)", "Bộ ba (Three of a Kind)", "Sảnh (Straight)", "Thùng (Flush)", "Cù lũ (Full House)", "Tứ quý (Four of a Kind)", "Thùng phá sảnh (Straight Flush)"]

    @inline(__always) static func enc(_ a: [Int]) -> Int {
        var v = 0
        for i in 0..<5 { v = v * 15 + (i < a.count ? a[i] + 1 : 0) }
        return v
    }
    public static func straightHigh(_ m: Int) -> Int {
        var h = 12
        while h >= 4 { let mask = 0x1F << (h - 4); if m & mask == mask { return h }; h -= 1 }
        if m & 0x100F == 0x100F { return 3 }
        return -1
    }

    public static func eval(_ cs: [Card]) -> Int {
        var cnt = [Int](repeating: 0, count: 13)
        var sm = [0, 0, 0, 0], sc = [0, 0, 0, 0]
        var rm = 0
        for c in cs { let r = c >> 2, s = c & 3; cnt[r] += 1; sc[s] += 1; sm[s] |= 1 << r; rm |= 1 << r }
        var fs = -1
        for s in 0..<4 where sc[s] >= 5 { fs = s }
        if fs >= 0 { let h = straightHigh(sm[fs]); if h >= 0 { return 8 * base + h } }
        var quads: [Int] = [], trips: [Int] = [], pairs: [Int] = []
        for r in stride(from: 12, through: 0, by: -1) {
            if cnt[r] == 4 { quads.append(r) } else if cnt[r] == 3 { trips.append(r) } else if cnt[r] == 2 { pairs.append(r) }
        }
        if let q = quads.first {
            var k = -1
            for r in stride(from: 12, through: 0, by: -1) where r != q && cnt[r] > 0 { k = r; break }
            return 7 * base + enc([q, k])
        }
        if !trips.isEmpty && (trips.count > 1 || !pairs.isEmpty) {
            let t = trips[0]
            let p = max(trips.count > 1 ? trips[1] : -1, pairs.first ?? -1)
            return 6 * base + enc([t, p])
        }
        if fs >= 0 {
            var top: [Int] = []
            var r = 12
            while r >= 0 && top.count < 5 { if sm[fs] & (1 << r) != 0 { top.append(r) }; r -= 1 }
            return 5 * base + enc(top)
        }
        let sh = straightHigh(rm)
        if sh >= 0 { return 4 * base + sh }
        var desc: [Int] = []
        for r in stride(from: 12, through: 0, by: -1) where cnt[r] > 0 { desc.append(r) }
        if let t = trips.first { return 3 * base + enc([t] + Array(desc.filter { $0 != t }.prefix(2))) }
        if pairs.count >= 2 {
            let p1 = pairs[0], p2 = pairs[1]
            let k = desc.first { $0 != p1 && $0 != p2 }
            return 2 * base + enc([p1, p2] + (k.map { [$0] } ?? []))
        }
        if let p = pairs.first { return base + enc([p] + Array(desc.filter { $0 != p }.prefix(3))) }
        return enc(Array(desc.prefix(5)))
    }

    public static func category(_ score: Int) -> Int { score / base }
}
