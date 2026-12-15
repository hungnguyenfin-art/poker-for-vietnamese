import Foundation
import XCTest
@testable import PokerCore

/// Đọc fixture JSON được tạo từ engine Web bằng scripts/export-data.mjs
func fixture(_ name: String) throws -> Any {
    let url = try XCTUnwrap(Bundle.module.url(forResource: name, withExtension: "json", subdirectory: "Fixtures"), "Thiếu fixture \(name).json")
    return try JSONSerialization.jsonObject(with: Data(contentsOf: url))
}
func ints(_ a: Any?) -> [Int] { (a as? [Any] ?? []).map { ($0 as? NSNumber)?.intValue ?? 0 } }
func dbl(_ a: Any?) -> Double { (a as? NSNumber)?.doubleValue ?? 0 }
func freqDict(_ f: Freq) -> [String: Double] { Dictionary(uniqueKeysWithValues: f.items.map { ($0.a, $0.v) }) }
