import UIKit
import Capacitor
import QuartzCore

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?
    private var splashOverlayView: UIView?
    private var launchStartTime = CACurrentMediaTime()
    private var hasShownExtendedNativeSplash = false

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        launchStartTime = CACurrentMediaTime()
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        guard !hasShownExtendedNativeSplash else {
            return
        }

        hasShownExtendedNativeSplash = true
        showExtendedNativeSplashIfNeeded()
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // Called when the app was launched with a url. Feel free to add additional processing here,
        // but if you want the App API to support tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        // Called when the app was launched with an activity, including Universal Links.
        // Feel free to add additional processing here, but if you want the App API to support
        // tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

    private func showExtendedNativeSplashIfNeeded() {
        let keyWindow = self.window ?? UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .flatMap { $0.windows }
            .first(where: { $0.isKeyWindow })

        guard let window = keyWindow,
              let launchViewController = UIStoryboard(name: "LaunchScreen", bundle: nil).instantiateInitialViewController()
        else {
            return
        }

        let overlayView = launchViewController.view!
        overlayView.frame = window.bounds
        overlayView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        window.addSubview(overlayView)
        window.bringSubviewToFront(overlayView)
        splashOverlayView = overlayView

        let elapsed = CACurrentMediaTime() - launchStartTime
        let remainingDuration = max(0, 3.5 - elapsed)

        DispatchQueue.main.asyncAfter(deadline: .now() + remainingDuration) { [weak self] in
            self?.dismissExtendedNativeSplash()
        }
    }

    private func dismissExtendedNativeSplash() {
        guard let splashOverlayView = splashOverlayView else {
            return
        }

        UIView.animate(withDuration: 0.25, delay: 0, options: [.curveEaseOut], animations: {
            splashOverlayView.alpha = 0
        }, completion: { [weak self] _ in
            splashOverlayView.removeFromSuperview()
            self?.splashOverlayView = nil
        })
    }

}
