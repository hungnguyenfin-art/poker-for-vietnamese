import Foundation

/// Nguồn ngẫu nhiên trả về số trong [0, 1) giống `Math.random()`.
public protocol PokerRandom {
    mutating func next() -> Double
}

public struct SystemRandom: PokerRandom {
    public init() {}
    public mutating func next() -> Double { Double.random(in: 0..<1) }
}

/// Bản port 1:1 của `mulberry32` trong Web (dùng cho Daily Challenge để mỗi ngày cho cùng bộ câu hỏi).
public struct Mulberry32: PokerRandom {
    var a: UInt32
    public init(seed: UInt32) { a = seed }
    public mutating func next() -> Double {
        a = a &+ 0x6D2B_79F5
        var t = (a ^ (a >> 15)) &* (1 | a)
        t = (t &+ ((t ^ (t >> 7)) &* (61 | t))) ^ t
        return Double(t ^ (t >> 14)) / 4_294_967_296
    }
}

/// FNV-1a 32-bit giống `hashStr` của Web.
public func hashStr(_ s: String) -> UInt32 {
    var h: UInt32 = 2_166_136_261
    for scalar in s.unicodeScalars {
        let unit = String(scalar).utf16.first ?? 0
        h ^= UInt32(unit)
        h = h &* 16_777_619
    }
    return h
}

extension PokerRandom {
    /// Math.floor(rng() * n)
    public mutating func int(_ n: Int) -> Int { n <= 0 ? 0 : min(n - 1, Int((next() * Double(n)).rounded(.down))) }
    public mutating func pick<T>(_ a: [T]) -> T { a[int(a.count)] }
}

/// Fisher–Yates giống `shuffle` của Web (duyệt từ cuối mảng).
public func shuffled<T, R: PokerRandom>(_ a: [T], _ r: inout R) -> [T] {
    var a = a
    var i = a.count - 1
    while i > 0 { let j = r.int(i + 1); a.swapAt(i, j); i -= 1 }
    return a
}
