import SwiftUI

/// Segments side by side, or one above the other at accessibility text sizes, each with an optional icon.
/// SwiftUI's segmented `Picker` drops the icons and doesn't grow with Dynamic Type.
public struct SegmentedPicker<Value: Hashable>: View {
    public struct Segment {
        let title: String
        let systemImage: String?
        let value: Value

        public init(_ title: String, systemImage: String? = nil, value: Value) {
            self.title = title
            self.systemImage = systemImage
            self.value = value
        }
    }

    let label: String
    @Binding var selection: Value
    let segments: [Segment]

    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Namespace private var namespace

    public init(_ label: String, selection: Binding<Value>, segments: [Segment]) {
        self.label = label
        self._selection = selection
        self.segments = segments
    }

    public var body: some View {
        let layout = dynamicTypeSize.isAccessibilitySize ? AnyLayout(VStackLayout(spacing: 0)) : AnyLayout(HStackLayout(spacing: 0))
        layout {
            ForEach(segments, id: \.title, content: segment)
        }
        .padding(2)
        .background(Color.controlFill, in: .rect(cornerRadius: 24))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }

    private func segment(_ segment: Segment) -> some View {
        let isChosen = selection == segment.value
        return Button {
            withAnimation(reduceMotion ? nil : .smooth) { selection = segment.value }
        } label: {
            HStack(spacing: 6) {
                if let systemImage = segment.systemImage {
                    Image(systemName: systemImage).accessibilityHidden(true)
                }
                Text(segment.title)
            }
            .font(.subheadline.weight(isChosen ? .semibold : .medium))
            .foregroundStyle(isChosen ? Color.primary : Color.textSecondary)
            .frame(maxWidth: .infinity, minHeight: 44)
            .background {
                if isChosen {
                    RoundedRectangle(cornerRadius: 22)
                        .fill(colorScheme == .dark ? Color.primary.opacity(0.18) : Color.surfacePanel)
                        .shadow(color: .black.opacity(colorScheme == .dark ? 0.17 : 0.1), radius: 4, y: 2)
                        .matchedGeometryEffect(id: "chosen", in: namespace)
                }
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isChosen ? .isSelected : [])
    }
}

#Preview {
    @Previewable @State var selection = 0
    @Previewable @State var period = 0
    VStack(spacing: 16) {
        SegmentedPicker("Sign in with", selection: $selection, segments: [
            .init("Password", systemImage: "key", value: 0), .init("QR code", systemImage: "qrcode", value: 1),
        ])
        SegmentedPicker("Period", selection: $period, segments: [
            .init("Week", value: 0), .init("Month", value: 1), .init("Year", value: 2), .init("All", value: 3),
        ])
    }
    .padding(16)
    .background(Color.surfacePanel)
}
