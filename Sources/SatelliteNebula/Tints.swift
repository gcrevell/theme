import SwiftUI

extension Color {
    /// The fill under a pill, chip, callout or icon badge, with its text or icon in the full color.
    public var tint: Color { opacity(0.15) }
    /// The fill under an icon in a small rounded tile.
    public var tileTint: Color { opacity(0.18) }
    /// The fill under purple text, lighter than `tint` so dark mode's `accentPrimary` keeps its contrast.
    public var faintTint: Color { opacity(0.1) }

    /// The gray fill of a text field, segmented picker or gray button.
    public static let controlFill = Color.primary.opacity(0.08)
    /// `controlFill` while it's pressed.
    public static let controlFillPressed = Color.primary.opacity(0.14)
}

public enum CornerRadius {
    /// A card on the page, such as a `Card`.
    public static let card = 26.0
    /// A text field, or anything drawn to match one.
    public static let field = 14.0
    /// A small icon tile.
    public static let tile = 8.0
}
