import SwiftUI

/// A short status, like Connected, in its tone on a tint of it. It leads with a dot, or with `systemImage`.
/// A category, like a type, isn't a status, so `showsDot: false` leaves the dot out.
public struct Pill: View {
    let text: String
    let systemImage: String?
    let tone: Color
    let showsDot: Bool

    public init(_ text: String, systemImage: String? = nil, tone: Color, showsDot: Bool = true) {
        self.text = text
        self.systemImage = systemImage
        self.tone = tone
        self.showsDot = showsDot
    }

    public var body: some View {
        HStack(spacing: 5) {
            if let systemImage {
                Image(systemName: systemImage).accessibilityHidden(true)
            } else if showsDot {
                Circle().fill(tone).frame(width: 6, height: 6)
            }
            Text(text)
        }
        .font(.footnote.weight(.semibold))
        .foregroundStyle(tone)
        .padding(.init(top: 1, leading: 9, bottom: 1, trailing: 9))
        .background(tone.tint, in: .capsule)
        .fixedSize()
    }
}

#Preview {
    VStack(spacing: 12) {
        Pill("Connected", tone: .stateSuccess)
        Pill("Not reachable", tone: .stateWarning)
        Pill("From the QR code", systemImage: "checkmark", tone: .stateSuccess)
        Pill("Hybrid", tone: .syntaxTeal, showsDot: false)
    }
    .padding()
}
