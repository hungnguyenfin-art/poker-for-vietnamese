import Foundation

/// Định dạng số giống `Number.toLocaleString('vi-VN', { maximumFractionDigits: d })` của bản Web:
/// dấu chấm ngăn cách hàng nghìn, dấu phẩy thập phân, làm tròn nửa lên (xa số 0) trên biểu diễn thập phân ngắn nhất.
public enum VN {
    public static func num(_ x: Double, _ digits: Int = 1) -> String {
        guard x.isFinite else { return x.isNaN ? "NaN" : (x > 0 ? "∞" : "-∞") }
        let (neg, intPart, frac) = round(x, digits)
        var groups: [String] = []
        var s = intPart
        while s.count > 3 { groups.insert(String(s.suffix(3)), at: 0); s = String(s.dropLast(3)) }
        groups.insert(s, at: 0)
        var out = groups.joined(separator: ".")
        if !frac.isEmpty { out += "," + frac }
        let isZero = intPart.allSatisfy { $0 == "0" } && frac.isEmpty
        return (neg && !isZero ? "-" : "") + out
    }
    /// Chuỗi số kiểu JavaScript `String(x)` (dấu chấm thập phân, không có ".0")
    public static func js(_ x: Double) -> String {
        if x == x.rounded() && abs(x) < 1e15 { return String(Int(x)) }
        return "\(x)"
    }
    /// pct(x, d) = fmt(x*100, d) + '%'
    public static func pct(_ x: Double, _ digits: Int = 1) -> String { num(x * 100, digits) + "%" }

    /// Định dạng kiểu `toLocaleString('en-US')` cho số nguyên (dùng cho số tiền ₫).
    public static func enInt(_ x: Double) -> String {
        let v = Int((x).rounded(.toNearestOrAwayFromZero))
        let neg = v < 0
        var s = String(abs(v))
        var groups: [String] = []
        while s.count > 3 { groups.insert(String(s.suffix(3)), at: 0); s = String(s.dropLast(3)) }
        groups.insert(s, at: 0)
        return (neg ? "-" : "") + groups.joined(separator: ",")
    }

    /// Trả về (âm?, phần nguyên, phần thập phân đã bỏ số 0 cuối) sau khi làm tròn tới `digits` chữ số.
    static func round(_ x: Double, _ digits: Int) -> (Bool, String, String) {
        let neg = x < 0
        let dec = decimalDigits(abs(x))
        var point = dec.point
        var ds = dec.digits
        // Số chữ số giữ lại
        let keep = point + digits
        if keep < ds.count {
            if keep < 0 { return (neg, "0", "") }
            let next = ds[keep]
            ds = Array(ds.prefix(keep))
            if next >= 5 {
                var i = ds.count - 1
                var carry = true
                while carry && i >= 0 {
                    if ds[i] == 9 { ds[i] = 0; i -= 1 } else { ds[i] += 1; carry = false }
                }
                if carry { ds.insert(1, at: 0); point += 1 }
            }
        }
        var intDigits = point > 0 ? Array(ds.prefix(point)) : []
        while intDigits.count < point { intDigits.append(0) }
        var fracDigits = point < ds.count ? Array(ds.suffix(from: max(point, 0))) : []
        if point < 0 { fracDigits = Array(repeating: 0, count: -point) + ds }
        while let l = fracDigits.last, l == 0 { fracDigits.removeLast() }
        if fracDigits.count > digits { fracDigits = Array(fracDigits.prefix(digits)) }
        while let l = fracDigits.last, l == 0 { fracDigits.removeLast() }
        var intStr = intDigits.map(String.init).joined()
        while intStr.count > 1 && intStr.hasPrefix("0") { intStr.removeFirst() }
        if intStr.isEmpty { intStr = "0" }
        return (neg, intStr, fracDigits.map(String.init).joined())
    }

    /// Chữ số thập phân ngắn nhất (giống JS) của một số không âm.
    static func decimalDigits(_ x: Double) -> (digits: [Int], point: Int) {
        if x == 0 { return ([0], 1) }
        var s = "\(x)"                       // Swift in biểu diễn ngắn nhất, có thể dạng "1.5e-05"
        var exp = 0
        if let e = s.firstIndex(where: { $0 == "e" || $0 == "E" }) {
            exp = Int(s[s.index(after: e)...]) ?? 0
            s = String(s[..<e])
        }
        let parts = s.split(separator: ".", omittingEmptySubsequences: false)
        let ip = String(parts[0]), fp = parts.count > 1 ? String(parts[1]) : ""
        var digits = (ip + fp).compactMap { $0.wholeNumberValue }
        var point = ip.count + exp
        while digits.count > 1 && digits.first == 0 { digits.removeFirst(); point -= 1 }
        return (digits, point)
    }
}
