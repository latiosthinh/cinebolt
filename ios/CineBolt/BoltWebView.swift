import SwiftUI
import WebKit

/// Hosts the shared responsive CineBolt Web UI on iOS & iPadOS with native bridge support.
struct BoltWebView: UIViewRepresentable {
    var apiBase: String = "http://127.0.0.1:7001"
    var onPlayNativeStream: (URL) -> Void

    func makeCoordinator() -> Coordinator {
        Coordinator(onPlayNativeStream: onPlayNativeStream)
    }

    func makeUIView(context: Context) -> WKWebView {
        let contentController = WKUserContentController()
        contentController.add(context.coordinator, name: "BoltBridge")

        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        config.allowsInlineMediaPlayback = true
        config.allowsPictureInPictureMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.027, green: 0.031, blue: 0.043, alpha: 1.0)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        webView.navigationDelegate = context.coordinator

        let platform = UIDevice.current.userInterfaceIdiom == .pad ? "tablet" : "phone"
        if let indexURL = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "WebAssets") {
            var comps = URLComponents(url: indexURL, resolvingAgainstBaseURL: false)
            comps?.queryItems = [
                URLQueryItem(name: "api", value: apiBase),
                URLQueryItem(name: "platform", value: platform)
            ]
            if let finalURL = comps?.url {
                webView.loadFileURL(finalURL, allowingReadAccessTo: indexURL.deletingLastPathComponent())
            }
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        private let onPlayNativeStream: (URL) -> Void

        init(onPlayNativeStream: @escaping (URL) -> Void) {
            self.onPlayNativeStream = onPlayNativeStream
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "BoltBridge",
                  let body = message.body as? [String: Any],
                  let action = body["action"] as? String else { return }

            if action == "playStream",
               let payload = body["payload"] as? [String: Any],
               let urlString = payload["url"] as? String,
               let url = URL(string: urlString) {
                DispatchQueue.main.async {
                    self.onPlayNativeStream(url)
                }
            }
        }
    }
}
