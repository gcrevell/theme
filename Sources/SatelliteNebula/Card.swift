import SwiftUI

/// A panel on the page, headed by an `IconBadge`, its title with an optional subtitle under it and an optional `Pill`,
/// with `content` below. The pill moves under the title when they don't fit side by side.
public struct Card<Content: View>: View {
    let title: String
    let subtitle: String?
    let systemImage: String
    let tint: Color
    let pill: Pill?
    let content: Content

    public init(_ title: String, subtitle: String? = nil, systemImage: String, tint: Color, pill: Pill? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.subtitle = subtitle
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
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.headline)
            if let subtitle {
                Text(subtitle).font(.footnote).foregroundStyle(Color.textMuted)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }
}

#Preview {
    VStack(spacing: 12) {
        Card("Server", systemImage: "server.rack", tint: .syntaxCyan, pill: Pill("Connected", tone: .stateSuccess)) {
            Text("http://192.168.1.20:7875").font(.callout.monospaced())
        }
        Card("Requests by day", subtitle: "Your requests, by status", systemImage: "chart.bar", tint: .syntaxLime, pill: Pill("This week", tone: .accentPrimary)) {
            Text("Chart goes here")
        }
        Card("Account", systemImage: "person", tint: .accentPrimary) {
            Text("Signed in as alex")
        }
    }
    .padding(16)
    .frame(maxHeight: .infinity, alignment: .top)
    .background(Color.surfacePage)
}
