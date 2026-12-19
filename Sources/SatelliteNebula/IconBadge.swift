import SwiftUI

/// A symbol in `tint`, on a circle or a rounded tile of its tint. `size` grows with Dynamic Type.
/// `font` sets the symbol of a circle; a tile's symbol is three fifths of its size.
public struct IconBadge: View {
    public enum Shape: Sendable {
        case circle, tile

        var defaultSize: Double {
            switch self {
            case .circle: 28
            case .tile: 30
            }
        }
    }

    let systemImage: String
    let tint: Color
    let font: Font
    let shape: Shape
    @ScaledMetric private var size: Double

    public init(_ systemImage: String, tint: Color, size: Double? = nil, font: Font = .subheadline.bold(), shape: Shape = .circle) {
        self.systemImage = systemImage
        self.tint = tint
        self.font = font
        self.shape = shape
        _size = ScaledMetric(wrappedValue: size ?? shape.defaultSize)
    }

    public var body: some View {
        symbol
            .foregroundStyle(tint)
            .frame(width: size, height: size)
            .background { fill }
            .accessibilityHidden(true)
    }

    @ViewBuilder private var symbol: some View {
        switch shape {
        case .circle:
            Image(systemName: systemImage).font(font)
        case .tile:
            Image(systemName: systemImage).resizable().scaledToFit().frame(width: size * 0.6, height: size * 0.6)
        }
    }

    @ViewBuilder private var fill: some View {
        switch shape {
        case .circle: Circle().fill(tint.tint)
        case .tile: RoundedRectangle(cornerRadius: CornerRadius.tile).fill(tint.tileTint)
        }
    }
}

#Preview {
    VStack(spacing: 12) {
        HStack(spacing: 12) {
            IconBadge("server.rack", tint: .syntaxCyan)
            IconBadge("person", tint: .accentPrimary)
            IconBadge("iphone", tint: .syntaxTeal, size: 30, font: .body.weight(.semibold))
        }
        HStack(spacing: 12) {
            IconBadge("server.rack", tint: .syntaxCyan, shape: .tile)
            IconBadge("person", tint: .accentPrimary, shape: .tile)
            IconBadge("iphone", tint: .syntaxTeal, shape: .tile)
        }
    }
    .padding()
}
