import SwiftUI

/// A symbol in `tint`, on a circle of its tint. `size` grows with Dynamic Type.
public struct IconBadge: View {
    let systemImage: String
    let tint: Color
    let font: Font
    @ScaledMetric private var size: Double

    public init(_ systemImage: String, tint: Color, size: Double = 28, font: Font = .subheadline.bold()) {
        self.systemImage = systemImage
        self.tint = tint
        self.font = font
        _size = ScaledMetric(wrappedValue: size)
    }

    public var body: some View {
        Image(systemName: systemImage)
            .font(font)
            .foregroundStyle(tint)
            .frame(width: size, height: size)
            .background(tint.tint, in: .circle)
            .accessibilityHidden(true)
    }
}

#Preview {
    HStack(spacing: 12) {
        IconBadge("server.rack", tint: .syntaxCyan)
        IconBadge("person", tint: .accentPrimary)
        IconBadge("iphone", tint: .syntaxTeal, size: 30, font: .body.weight(.semibold))
    }
    .padding()
}
