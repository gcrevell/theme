import SwiftUI
#if canImport(UIKit)
import UIKit

private typealias PlatformColor = UIColor
#else
import AppKit

private typealias PlatformColor = NSColor
#endif

extension Color {
    /// A color that's `light` in light mode and `dark` in dark mode, each written as hex RGB, like `0x7209B7`.
    public init(light: UInt32, dark: UInt32, lightOpacity: Double = 1, darkOpacity: Double = 1) {
        #if canImport(UIKit)
        self.init(uiColor: UIColor { traits in
            traits.userInterfaceStyle == .dark ? UIColor(hex: dark, alpha: darkOpacity) : UIColor(hex: light, alpha: lightOpacity)
        })
        #else
        self.init(nsColor: NSColor(name: nil) { appearance in
            appearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
                ? NSColor(hex: dark, alpha: darkOpacity) : NSColor(hex: light, alpha: lightOpacity)
        })
        #endif
    }
}

extension PlatformColor {
    fileprivate convenience init(hex: UInt32, alpha: Double) {
        self.init(
            red: CGFloat(hex >> 16 & 0xFF) / 255, green: CGFloat(hex >> 8 & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255,
            alpha: alpha)
    }
}
