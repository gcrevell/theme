import SwiftUI

/// A short notice that floats over the page on glass, with an optional action such as Undo. Show it with
/// `.toast(_:)`, which has VoiceOver read it out.
public struct Toast: View {
    let id = UUID()
    let message: AttributedString
    let actionTitle: String?
    var action: (() -> Void)?

    public init(_ message: AttributedString, actionTitle: String? = nil, action: (() -> Void)? = nil) {
        self.message = message
        self.actionTitle = actionTitle
        self.action = action
    }

    public init(_ message: String, actionTitle: String? = nil, action: (() -> Void)? = nil) {
        self.init(AttributedString(message), actionTitle: actionTitle, action: action)
    }

    public var body: some View {
        HStack(spacing: 10) {
            Text(message).font(.subheadline).frame(maxWidth: .infinity, alignment: .leading)
            if let actionTitle, let action {
                Button(actionTitle, action: action)
                    .buttonStyle(.plain)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(Color.accentPrimary)
                    .padding(.horizontal, 12)
                    .frame(minHeight: 44)
                    .contentShape(.rect)
                    .fixedSize()
            }
        }
        .padding(.init(top: 4, leading: 16, bottom: 4, trailing: 4))
        .frame(minHeight: 52)
        .glassOrMaterial(in: .rect(cornerRadius: CornerRadius.card))
        .frame(maxWidth: 440)
        .accessibilityElement(children: .contain)
    }

    var announcement: String {
        [String(message.characters), actionTitle].compactMap(\.self).joined(separator: ". ")
    }
}

extension View {
    /// Shows `toast` over the bottom of this view, and clears it after six seconds, or when the view
    /// disappears. Setting a new one replaces the old and restarts the timer. Its action dismisses it, and
    /// does nothing once it's dismissed. With VoiceOver on, a toast with an action stays until it's used,
    /// replaced or dismissed with the escape gesture.
    public func toast(_ toast: Binding<Toast?>) -> some View {
        modifier(ToastPresenter(toast: toast))
    }

    @ViewBuilder fileprivate func glassOrMaterial(in shape: some InsettableShape) -> some View {
        if #available(iOS 26, macOS 26, *) {
            glassEffect(.regular, in: shape)
        } else {
            background(.thickMaterial, in: shape)
                .overlay { shape.strokeBorder(Color.borderDefault, lineWidth: 1) }
                .shadow(color: .black.opacity(0.15), radius: 12, y: 4)
        }
    }
}

private struct ToastPresenter: ViewModifier {
    @Binding var toast: Toast?
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver

    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            ZStack {
                if let toast {
                    guarded(toast)
                        .id(toast.id)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                        .accessibilityAction(.escape) { dismiss(toast) }
                }
            }
            .padding(.init(top: 0, leading: 16, bottom: 12, trailing: 16))
            .animationUnlessReduceMotion(value: toast?.id)
        }
        .task(id: toast?.id) {
            if let toast { AccessibilityNotification.Announcement(toast.announcement).post() }
        }
        .task(id: TimerKey(id: toast?.id, voiceOver: voiceOver)) {
            guard let toast, !voiceOver || toast.action == nil else { return }
            do { try await Task.sleep(for: .seconds(6)) } catch { return }
            dismiss(toast)
        }
        .onDisappear { toast = nil }
    }

    private struct TimerKey: Equatable { var id: UUID?; var voiceOver: Bool }

    private func guarded(_ shown: Toast) -> Toast {
        guard let action = shown.action else { return shown }
        var guarded = shown
        guarded.action = {
            guard toast?.id == shown.id else { return }
            toast = nil
            action()
        }
        return guarded
    }

    private func dismiss(_ shown: Toast) {
        if toast?.id == shown.id { toast = nil }
    }
}

#Preview {
    @Previewable @State var toast: Toast?
    Button("Add a device") { toast = Toast("Added a device", actionTitle: "Undo") {} }
        .buttonStyle(.grayCapsule)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.surfacePage)
        .toast($toast)
}
