// Generated from color-palette.json by scripts/build-tokens.mjs. Run npm run tokens.
import SwiftUI

extension Color {
    /// Page background.
    public static let surfacePage = Color(light: 0xF2F2F4, dark: 0x1C1C1F)
    /// Cards, panels, sheets and dialogs — the main content surface.
    public static let surfacePanel = Color(light: 0xFFFFFF, dark: 0x252529)
    /// A step above a panel — hover and selected states, disabled filled buttons in dark mode.
    public static let surfaceRaised = Color(light: 0xE9E9ED, dark: 0x2E2E33)
    /// Text field background.
    public static let surfaceSunken = Color(light: 0xF7F7F9, dark: 0x1C1C1F)
    /// Edges of cards and panels, dividers.
    public static let borderDefault = Color(light: 0xD9D8DF, dark: 0x3A3A41)
    /// Higher-contrast borders — text fields, hovered outlines.
    public static let borderMuted = Color(light: 0xA9A7B6, dark: 0x5E5E68)
    /// Main body/heading text.
    public static let textPrimary = Color(light: 0x1A1824, dark: 0xEEEDF9)
    /// Secondary text, descriptions, captions.
    public static let textSecondary = Color(light: 0x4A4759, dark: 0xBAB8CC)
    /// Disabled/placeholder text, low-emphasis labels.
    public static let textMuted = Color(light: 0x6B6880, dark: 0x8E87B0)
    /// Text/icons placed on top of accent-filled surfaces.
    public static let textOnAccent = Color(light: 0xEEEDF9, dark: 0xEEEDF9)
    /// Primary brand accent — links, focus rings, active states, outlined buttons.
    public static let accentPrimary = Color(light: 0x7209B7, dark: 0xAE50FE)
    /// Primary accent, deep/low-luminance variant — filled button backgrounds, badges.
    public static let accentPrimaryDeep = Color(light: 0x7209B7, dark: 0x7209B7)
    /// A filled primary button on hover.
    public static let accentPrimaryHover = Color(light: 0xAE50FE, dark: 0xAE50FE)
    /// Secondary warm accent (kept from the original orange theme) — numeric/constant emphasis, debug states.
    public static let accentSecondary = Color(light: 0xB53C07, dark: 0xFF580C)
    /// Error text/icons/borders.
    public static let stateError = Color(light: 0xC62839, dark: 0xFF525A)
    /// Error fill variant (e.g. diff removals).
    public static let stateErrorAlt = Color(light: 0xE65358, dark: 0xFF6A6C)
    /// Warning text/icons/borders.
    public static let stateWarning = Color(light: 0x8F4F00, dark: 0xFCB100)
    /// Warning fill variant (e.g. diff modified).
    public static let stateWarningAlt = Color(light: 0xAA7F01, dark: 0xFABD00)
    /// Informational text/icons/borders.
    public static let stateInfo = Color(light: 0x2A5FC4, dark: 0x86B1FF)
    /// Informational fill variant.
    public static let stateInfoAlt = Color(light: 0x5D83DF, dark: 0x78A1FF)
    /// Success text/icons/borders.
    public static let stateSuccess = Color(light: 0x1B7A36, dark: 0x00DD8B)
    /// Success fill variant (e.g. new/untracked).
    public static let stateSuccessAlt = Color(light: 0x039960, dark: 0x00CE82)
    /// Functions/methods, links — bright, high-energy accent.
    public static let syntaxCyan = Color(light: 0x00709C, dark: 0x00DDF4)
    /// Types/classes/interfaces — cooler structural accent.
    public static let syntaxTeal = Color(light: 0x00756D, dark: 0x06BBA1)
    /// Regex/quotes — sharp yellow-green accent.
    public static let syntaxLime = Color(light: 0x4F7300, dark: 0xC3FF90)
    /// Keywords, emphasis, star ratings.
    public static let syntaxAmber = Color(light: 0x776800, dark: 0xFFCB36)
    /// Namespaces/tags — warm pink accent.
    public static let syntaxRose = Color(light: 0xB22F6F, dark: 0xEC6B85)
    /// Decorative rainbow accent (bracket pairing, charts).
    public static let syntaxMagenta = Color(light: 0xA0259A, dark: 0xFF59E4)
    /// Variables/properties — soft purple accent.
    public static let syntaxLavender = Color(light: 0x7B3FCC, dark: 0xC896FF)
    /// Decorative rainbow accent (bracket pairing, charts).
    public static let syntaxPeriwinkle = Color(light: 0x4A55D0, dark: 0x9AAFFF)
    /// Punctuation/operators — quiet cool accent.
    public static let syntaxSteel = Color(light: 0x3D6A80, dark: 0x91BFD1)
    /// Strings, success-adjacent highlights.
    public static let syntaxMint = Color(light: 0x00643D, dark: 0x76FFB7)
    /// Decorative rainbow accent (bracket pairing, charts).
    public static let syntaxGold = Color(light: 0x8A5F01, dark: 0xFFC700)
    /// Decorative rainbow accent (bracket pairing, charts).
    public static let syntaxSalmon = Color(light: 0xA25033, dark: 0xFF885D)
    /// Decorative rainbow accent (bracket pairing, charts).
    public static let syntaxJade = Color(light: 0x017754, dark: 0x25FEA3)
    /// Dims the page behind a dialog or sheet.
    public static let overlayScrim = Color(light: 0x1A1824, dark: 0x000000, lightOpacity: 0.32, darkOpacity: 0.56)
}
