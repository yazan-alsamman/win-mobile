# WIN iPhone app (Capacitor 9, Swift Package Manager)

Made with `npx @capacitor/cli@9.2.0 add ios` (Node 24). Bundle id `com.wiin555.win`, name WIN, icon from
`scripts/make-icons.mjs`. Same web files and live update as Android (../android/README.md).

To build and upload (needs a Mac with Xcode 26 and an Apple Developer account):
1. `pnpm install`, build the site with the environment's VITE_ values (`pnpm turbo run build --filter=@win/player`),
   `node scripts/app-bundle.mjs dist /tmp/bundle`, then `npx @capacitor/cli@9.2.0 sync ios` (Node 24).
2. Open `ios/App/App.xcodeproj` in Xcode. Signing & Capabilities: your team, and add Push Notifications and In-App Purchase.
3. Set Version and Build (Build must rise with every upload, and be at least `minNativeBuild` in native-build.json).
4. Product > Archive, then Distribute App > App Store Connect > Upload.

Push on iPhone also needs an APNs key uploaded to the Firebase project and `GoogleService-Info.plist` in `ios/App/App`.
In-app purchases on iPhone are answered "not available" until the server's Apple path is built (docs/protocol.md 4.31).
