import SwiftUI
import UIKit

/// Bảng màu lấy từ biến CSS của bản Web (light-dark(...))
enum Theme {
    static let bg = Color(light: 0xF2F0EB, dark: 0x0E1012)
    static let panel = Color(light: 0xFFFFFF, dark: 0x16191D)
    static let panel2 = Color(light: 0xEAE7E0, dark: 0x1D2126)
    static let line = Color(light: 0xD8D4CB, dark: 0x2A2F35)
    static let ink = Color(light: 0x15171A, dark: 0xECEBE6)
    static let mute = Color(light: 0x5C6168, dark: 0x939AA3)
    static let gold = Color(light: 0x8F6A14, dark: 0xDCB65E)
    static let goldBg = Color(light: 0xF4E7C6, dark: 0x2B2414)
    static let felt = Color(light: 0x1F6A45, dark: 0x1A5539)
    static let felt2 = Color(light: 0x17543A, dark: 0x123E2A)
    static let good = Color(light: 0x1E8A4F, dark: 0x4CC27F)
    static let bad = Color(light: 0xC2392B, dark: 0xEF6B5B)
    static let warn = Color(light: 0xA86A00, dark: 0xE8A23A)
    static let blue = Color(hex: 0x5B8DEF)
    static let orange = Color(hex: 0xE3892E)

    static func action(_ a: String) -> Color {
        switch a {
        case "raise": return Color(hex: 0xD9533F)
        case "call": return Color(hex: 0x3AA568)
        case "3bet": return Color(hex: 0x7B5ED8)
        case "4bet": return Color(hex: 0xD24F92)
        case "allin": return Color(hex: 0xE3892E)
        default: return Color(light: 0xD6D2C9, dark: 0x2D3238)
        }
    }
    static func club(_ id: String) -> Color {
        switch id {
        case "gl": return gold
        case "qd": return Color(hex: 0x2BB3A6)
        case "cp": return good
        case "gp": return Color(hex: 0xD77FA1)
        case "ar": return Color(hex: 0x4D8DF0)
        case "rp": return Color(hex: 0xB07CE8)
        default: return gold
        }
    }
    static let radius: CGFloat = 14
}

enum Space {
    static let xs: CGFloat = 4, s: CGFloat = 8, m: CGFloat = 12, l: CGFloat = 16, xl: CGFloat = 24
}

extension Color {
    init(hex: UInt32, alpha: Double = 1) {
        self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: alpha)
    }
    init(light: UInt32, dark: UInt32) {
        self.init(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(hex: dark) : UIColor(hex: light) })
    }
    init(hexString s: String) {
        self.init(hex: UInt32(s.replacingOccurrences(of: "#", with: ""), radix: 16) ?? 0)
    }
}

extension UIColor {
    convenience init(hex: UInt32) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255, alpha: 1)
    }
}

enum Haptics {
    static func success() { UINotificationFeedbackGenerator().notificationOccurred(.success) }
    static func error() { UINotificationFeedbackGenerator().notificationOccurred(.error) }
    static func warning() { UINotificationFeedbackGenerator().notificationOccurred(.warning) }
    static func tap() { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
    static func select() { UISelectionFeedbackGenerator().selectionChanged() }
}
