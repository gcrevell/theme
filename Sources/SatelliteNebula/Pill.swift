import SwiftUI

/// A short status, like Connected, in its tone on a tint of it. It leads with a dot, or with `systemImage`.
public struct Pill: View {
    let text: String
    let systemImage: String?
    let tone: Color

    public init(_ text: String, systemImage: String? = nil, tone: Color) {
        self.text = text
        self.systemImage = systemImage
        self.tone = tone
    }

    public var body: some View {
        HStack(spacing: 5) {
            if let systemImage {
                Image(systemName: systemImage).accessibilityHidden(true)
            } else {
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
    }
    .padding()
}
