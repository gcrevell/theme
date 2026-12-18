import SwiftUI

/// A text field's box: its label above the `control`, an accent ring while it's focused, and a red one when
/// `hasError` is set. `accessory`, such as a `ClearButton`, goes at its trailing end.
public struct FormField<Control: View, Accessory: View>: View {
    let label: String
    var isFocused: FocusState<Bool>.Binding
    let hasError: Bool
    @ViewBuilder let control: Control
    @ViewBuilder let accessory: Accessory

    public init(
        _ label: String, isFocused: FocusState<Bool>.Binding, hasError: Bool = false,
        @ViewBuilder control: () -> Control, @ViewBuilder accessory: () -> Accessory
    ) {
        self.label = label
        self.isFocused = isFocused
        self.hasError = hasError
        self.control = control()
        self.accessory = accessory()
    }

    public var body: some View {
        HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 0) {
                Text(label).font(.footnote.weight(.medium))
                    .foregroundStyle(hasError ? Color.stateError : isFocused.wrappedValue ? Self.focusedLabel : Color.textSecondary)
                    .accessibilityHidden(true)
                control.focused(isFocused).accessibilityLabel(label)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            accessory.padding(.leading, 8).padding(.trailing, -8)
        }
        .padding(.init(top: 6, leading: 14, bottom: 6, trailing: 14))
        .frame(maxWidth: .infinity, minHeight: 54, alignment: .leading)
        .background(Color.controlFill, in: .rect(cornerRadius: CornerRadius.field))
        .overlay {
            if hasError || isFocused.wrappedValue {
                RoundedRectangle(cornerRadius: CornerRadius.field).strokeBorder(hasError ? Color.stateError : Color.accentPrimary, lineWidth: 2)
            }
        }
        .contentShape(.rect)
        .onTapGesture { isFocused.wrappedValue = true }
    }

    private static var focusedLabel: Color { Color(light: 0x7209B7, dark: 0xBAB8CC) }
}

extension FormField where Accessory == EmptyView {
    public init(_ label: String, isFocused: FocusState<Bool>.Binding, hasError: Bool = false, @ViewBuilder control: () -> Control) {
        self.init(label, isFocused: isFocused, hasError: hasError, control: control) { EmptyView() }
    }
}

/// Empties a `FormField`'s text and keeps it focused.
public struct ClearButton: View {
    @Binding var text: String
    var isFocused: FocusState<Bool>.Binding

    public init(text: Binding<String>, isFocused: FocusState<Bool>.Binding) {
        self._text = text
        self.isFocused = isFocused
    }

    public var body: some View {
        Button {
            text = ""
            isFocused.wrappedValue = true
        } label: {
            Image(systemName: "xmark.circle.fill").resizable().scaledToFit().frame(width: 20, height: 20).foregroundStyle(Color.textMuted)
                .frame(width: 44, height: 44)
                .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Clear")
    }
}

#Preview {
    @Previewable @State var address = "pi.local:7875"
    @Previewable @FocusState var addressFocused: Bool
    @Previewable @FocusState var nameFocused: Bool
    VStack(spacing: 12) {
        FormField("Address", isFocused: $addressFocused) {
            TextField("", text: $address)
        } accessory: {
            ClearButton(text: $address, isFocused: $addressFocused)
        }
        FormField("Device name", isFocused: $nameFocused, hasError: true) {
            TextField("", text: .constant("Work iPhone"))
        }
    }
    .padding()
}
