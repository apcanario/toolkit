# Checklist: a web app in a Capacitor webview

Read on 2026-12-22 against **Capacitor 9.2.0** (`@capacitor/app` 9.0.3, `keyboard` 9.0.0, `status-bar` 9.0.3) and the Android documents.
capacitorjs.com could not be opened from the build session. The Capacitor facts come from the official README files, types, source and Android
template inside the npm packages; the links go to the page or package of the same text. **[?]** marks what was not checked in an official document.
**T** = a test can check it. **P** = a person checks it on a device.

## Safe areas
- [ ] **T** The page has `<meta name="viewport" content="… viewport-fit=cover">`. With it and WebView 140 or newer the page is edge to edge and `env(safe-area-inset-*)` is right. On an older WebView, Capacitor puts a padding around the page and the values are 0 ([SystemBars](https://capacitorjs.com/docs/apis/system-bars), `insetsHandling: native`, the default).
- [ ] **T** Each bar at an edge, and the page, has `max(<space token>, env(safe-area-inset-…))` as padding, on all four sides. Code that needs the values in an old WebView sets `insetsHandling: css` and reads `--safe-area-inset-*` (same page).
- [ ] **T** `initialViewportFitValueHint: "cover"` is set, so that the page does not jump at the start (same page).
- [ ] **P** Look at one device with WebView 140 to 143: Capacitor says that 140 has the repair, Android's table gives the values to every WebView from 144 only ([insets in WebView](https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets)).
- [ ] **P** Android 15 or newer: nothing lies under the status bar, the gesture bar or a cut-out, upright and on its side. Edge to edge cannot be refused when the app targets SDK 36 ([StatusBar, "Android 16+"](https://capacitorjs.com/docs/apis/status-bar), [Android](https://developer.android.com/develop/ui/views/layout/edge-to-edge)).

## Keyboard
- [ ] **T** Text fields are 16 px or more (`ui/lib/lib.css` holds it), so that iOS does not zoom. **[?]**
- [ ] **T** `resizeOnFullScreen` is not in the config. Capacitor 9 warns that it works against its own inset handling ([SystemBars.java](https://www.npmjs.com/package/@capacitor/android)). `resize` works on iOS only ([Keyboard](https://capacitorjs.com/docs/apis/keyboard)).
- [ ] **P** The field with the focus and its button stay in view when the keyboard opens; a bar at the foot does not cover them.
- [ ] **T** No code takes the focus away on a resize. From WebView 139 the keyboard makes the visual viewport smaller, and that event would close the keyboard again ([insets in WebView](https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets)).

## Back button (Android)
- [ ] **T** `@capacitor/app` is installed and the app has a `backButton` listener. It closes an open sheet first, then goes back, then calls `App.minimizeApp()` or `App.exitApp()`. A listener switches off the default, which is `history.back()` when there is history ([App](https://capacitorjs.com/docs/apis/app)).
- [ ] **P** Back on the first screen leaves the app; back with a sheet open closes only the sheet.
- [ ] **P** The back gesture works on Android 14 and on 15 or newer. The preview of the gesture needs `android:enableOnBackInvokedCallback="true"` on 14; it is the default from 15 (same page, "Android Predictive Back").

## Dark scheme
- [ ] **T** The page has `<meta name="color-scheme" content="light dark">`. The WebView needs it to use the page's own dark rules ([dark theme in WebView](https://developer.android.com/develop/ui/views/layout/webapps/dark-theme)).
- [ ] **T** The activity theme sets `isLightTheme` by the system: a `DayNight` parent. The WebView takes `prefers-color-scheme` from that value and not from the system (same page). The template's `AppTheme.NoActionBar` is `DayNight` ([@capacitor/cli](https://www.npmjs.com/package/@capacitor/cli)).
- [ ] **P** Change the system to dark while the app is open: the page changes and keeps its state. The template lists `uiMode` in `android:configChanges`, so the activity does not start again (same template).
- [ ] **P** The first frame has the ground of the scheme, no white flash. `backgroundColor` in the config takes one colour ([config](https://capacitorjs.com/docs/config)); that it cannot follow the scheme is **[?]**.

## Status bar
- [ ] **T** The code uses `SystemBars` of `@capacitor/core`. `setBackgroundColor` and `overlaysWebView` of the old StatusBar plugin do nothing on Android 16 with target SDK 36; paint the strip in the page ([StatusBar](https://capacitorjs.com/docs/apis/status-bar)).
- [ ] **T** When the app has its own light or dark switch, it calls `SystemBars.setStyle`. `Dark` means **light text for a dark ground**. `Default` follows the device, not the switch ([SystemBars](https://capacitorjs.com/docs/apis/system-bars)).
- [ ] **P** Clock and battery can be read on each screen in both schemes, also over a coloured field at the top.

## Overscroll
- [ ] **T** `html` and each inner scroll area have `overscroll-behavior`: `none` for a canvas app, `contain` for a sheet (the kit's sheet has it). Which iOS version supports it is **[?]**.
- [ ] **P** A pull past the end moves no fixed bar and starts no reload. Capacitor sets `bounces = false` on iOS ([CAPBridgeViewController.swift](https://www.npmjs.com/package/@capacitor/ios)); the stretch of Android 12 or newer in a WebView is **[?]**.

## Also
- [ ] **P** System font size at the largest step: no text is cut. How Android passes it to the WebView is **[?]**.
- [ ] **T** `android.minWebViewVersion` is not lower than the CSS needs; its default is 60 ([config](https://capacitorjs.com/docs/config)). The kit needs 117 for the motion of a sheet and 122 for its scrim (`ui/README.md`).
