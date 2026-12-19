import SwiftUI

/// A full-width capsule button on the gray `controlFill`, with its label in `tint`.
public struct GrayCapsuleButtonStyle: ButtonStyle {
    let tint: Color

    public init(tint: Color = .accentPrimary) {
        self.tint = tint
    }

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(tint)
            .frame(maxWidth: .infinity, minHeight: 50)
            .padding(.horizontal, 20)
            .background(configuration.isPressed ? Color.controlFillPressed : Color.controlFill, in: .capsule)
            .contentShape(.capsule)
    }
}

extension ButtonStyle where Self == GrayCapsuleButtonStyle {
    public static var grayCapsule: GrayCapsuleButtonStyle { GrayCapsuleButtonStyle() }
}

#Preview {
    VStack(spacing: 12) {
        Button("Type the code instead", systemImage: "keyboard") {}.buttonStyle(.grayCapsule)
        Button("Sign out", systemImage: "rectangle.portrait.and.arrow.right") {}.buttonStyle(GrayCapsuleButtonStyle(tint: .stateError))
    }
    .padding()
}
