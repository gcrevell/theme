import SwiftUI
import UIKit

extension Color {
    /// A color that's `light` in light mode and `dark` in dark mode, each written as hex RGB, like `0x7209B7`.
    public init(light: UInt32, dark: UInt32, lightOpacity: Double = 1, darkOpacity: Double = 1) {
        self.init(uiColor: UIColor { traits in
            traits.userInterfaceStyle == .dark ? UIColor(hex: dark, alpha: darkOpacity) : UIColor(hex: light, alpha: lightOpacity)
        })
    }
}

extension UIColor {
    fileprivate convenience init(hex: UInt32, alpha: Double) {
        self.init(
            red: CGFloat(hex >> 16 & 0xFF) / 255, green: CGFloat(hex >> 8 & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255,
            alpha: alpha)
    }
}
