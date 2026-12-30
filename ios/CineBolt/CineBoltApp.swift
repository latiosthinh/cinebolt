import SwiftUI

@main
struct CineBoltApp: App {
    var body: some Scene {
        WindowGroup {
            BoltRootView()
                .preferredColorScheme(.dark)
        }
    }
}

struct BoltRootView: View {
    @State private var activeStreamURL: URL?

    var body: some View {
        ZStack {
            Color(red: 0.027, green: 0.031, blue: 0.043)
                .ignoresSafeArea()

            BoltWebView(onPlayNativeStream: { url in
                activeStreamURL = url
            })
            .ignoresSafeArea()
        }
        .fullScreenCover(item: $activeStreamURL) { url in
            NativePlayerView(streamURL: url)
                .ignoresSafeArea()
        }
    }
}

extension URL: @retroactive Identifiable {
    public var id: String { absoluteString }
}
