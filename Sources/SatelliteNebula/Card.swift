import SwiftUI

/// A panel on the page, headed by an `IconBadge`, its title and an optional `Pill`, with `content` below.
/// The pill moves under the title when they don't fit side by side.
public struct Card<Content: View>: View {
    let title: String
    let systemImage: String
    let tint: Color
    let pill: Pill?
    let content: Content

    public init(_ title: String, systemImage: String, tint: Color, pill: Pill? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.systemImage = systemImage
        self.tint = tint
        self.pill = pill
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                IconBadge(systemImage, tint: tint)
                ViewThatFits(in: .horizontal) {
                    HStack { heading; Spacer(minLength: 8); pill }
                    VStack(alignment: .leading) { heading; pill }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            content
        }
        .padding(.init(top: 12, leading: 16, bottom: 16, trailing: 16))
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.surfacePanel, in: .rect(cornerRadius: CornerRadius.card))
    }

    private var heading: some View {
        Text(title).font(.headline).accessibilityAddTraits(.isHeader)
    }
}

#Preview {
    VStack(spacing: 12) {
        Card("Server", systemImage: "server.rack", tint: .syntaxCyan, pill: Pill("Connected", tone: .stateSuccess)) {
            Text("http://192.168.1.20:7875").font(.callout.monospaced())
        }
        Card("Account", systemImage: "person", tint: .accentPrimary) {
            Text("Signed in as alex")
        }
    }
    .padding(16)
    .frame(maxHeight: .infinity, alignment: .top)
    .background(Color.surfacePage)
}
