import SwiftUI

extension View {
    /// Keeps a page's content to a readable width, centered, on an iPad or a wide window.
    public func readableColumn() -> some View {
        frame(maxWidth: 552).frame(maxWidth: .infinity)
    }

    /// Animates changes to `value`, except with Reduce Motion on.
    public func animationUnlessReduceMotion<Value: Equatable>(_ animation: Animation = .smooth, value: Value) -> some View {
        modifier(ReducibleAnimation(animation: animation, value: value))
    }
}

private struct ReducibleAnimation<Value: Equatable>: ViewModifier {
    let animation: Animation
    let value: Value
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content.animation(reduceMotion ? nil : animation, value: value)
    }
}
