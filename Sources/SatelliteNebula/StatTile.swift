import SwiftUI

/// A label in `tone` over one large figure, with an optional unit beside it (under it when they don't fit side by side)
/// and `content` below, such as a change against the last period. VoiceOver reads it as one element. Two to a row in a
/// `Grid`, it matches its neighbor's height. It fills the height it's offered, so put tiles in a `ScrollView`.
public struct StatTile<Content: View>: View {
    let label: String
    let value: String
    let unit: String?
    let tone: Color
    let content: Content

    public init(_ label: String, value: String, unit: String? = nil, tone: Color = .textSecondary, @ViewBuilder content: () -> Content) {
        self.label = label
        self.value = value
        self.unit = unit
        self.tone = tone
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(tone)
            figure
            content
                .font(.footnote)
                .foregroundStyle(Color.textSecondary)
                .monospacedDigit()
        }
        .padding(.init(top: 12, leading: 16, bottom: 14, trailing: 16))
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(Color.surfacePanel, in: .rect(cornerRadius: CornerRadius.card))
        .accessibilityElement(children: .combine)
    }

    private var figure: some View {
        ViewThatFits(in: .horizontal) {
            HStack(alignment: .firstTextBaseline, spacing: 4) { valueText; unitText }
            VStack(alignment: .leading, spacing: 0) { valueText; unitText }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(unit.map { "\(value) \($0)" } ?? value)
    }

    private var valueText: some View {
        Text(value)
            .font(.system(.title, design: .rounded, weight: .bold))
            .monospacedDigit()
            .lineLimit(1)
            .minimumScaleFactor(0.25)
    }

    @ViewBuilder private var unitText: some View {
        if let unit {
            Text(unit).font(.headline).foregroundStyle(Color.textSecondary)
        }
    }
}

extension StatTile where Content == EmptyView {
    public init(_ label: String, value: String, unit: String? = nil, tone: Color = .textSecondary) {
        self.init(label, value: value, unit: unit, tone: tone) { EmptyView() }
    }
}

#Preview {
    ScrollView {
        Grid(horizontalSpacing: 12, verticalSpacing: 12) {
            GridRow {
                StatTile("Active users", value: "18,204", tone: .syntaxCyan) {
                    Label("4.2%", systemImage: "arrow.up").foregroundStyle(Color.stateSuccess)
                    Text("vs last week")
                }
                StatTile("Avg. response", value: "142", unit: "ms", tone: .syntaxTeal) {
                    Label("Unchanged", systemImage: "minus")
                }
            }
            GridRow {
                StatTile("Revenue (MTD)", value: "$84.2k", tone: .syntaxLavender)
                StatTile("Error rate", value: "0.31%", tone: .stateError) {
                    Label("0.08pt", systemImage: "arrow.up").foregroundStyle(Color.stateError)
                    Text("vs last week")
                }
            }
        }
        .padding(16)
    }
    .background(Color.surfacePage)
}
