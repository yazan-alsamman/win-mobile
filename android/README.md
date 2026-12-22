# Android store app (Capacitor)

The same player app (`apps/player`, built into `dist/`) inside a native Android shell. Nothing is rewritten: the shell serves the
built files from inside the app at `https://play.wiin555.com` (`capacitor.config.json`, `server.hostname`), so the API, Turnstile and
passkeys see the same origin as the website. `src/platform/nativeApp.ts` tells the web code it runs in the store app: no service
worker, no install offers, Android Back steps back in the app.

## Build a test APK

Needs Java 21, the Android SDK (platform 37) and Node 24 for the Capacitor CLI (the workspace itself stays on Node 22, so the CLI
is run with npx and is not a workspace dependency).

```sh
# 1. the web build, with the target environment's public values (the same ones deploy.yml passes)
VITE_NAKAMA_HOST=api.wiin555.com VITE_NAKAMA_PORT=443 VITE_NAKAMA_SSL=true \
VITE_NAKAMA_SERVER_KEY=<public server key> VITE_TURNSTILE_SITE_KEY=<public site key> \
pnpm turbo run build --filter=@win/player
# 2. copy dist/ into the Android project
cd apps/player && npx -y @capacitor/cli@9.2.0 sync android
# 3. build (sdk.dir in android/local.properties)
cd android && ./gradlew assembleDebug     # app/build/outputs/apk/debug/app-debug.apk
```

Icons and splash: `pnpm --filter @win/player native-assets` (scripts/native-assets.mjs) from the logo and the token colours.

## Signed release (Play upload)

The upload key never goes into git (`*.jks`, `*.keystore`, `*.p12` are ignored). Make it once, on the owner's own computer, and keep
the file and its passwords in a password manager plus one offline copy: Play App Signing holds the real app key, so a lost upload
key can be reset through Play support, but it takes days.

```sh
keytool -genkeypair -keystore win-upload.jks -alias win-upload -keyalg RSA -keysize 4096 -validity 10000
```

Build (same web build and `sync` as above). Without the four `WIN_ANDROID_KEY*` values the release is left unsigned.

```sh
export WIN_ANDROID_KEYSTORE=/path/to/win-upload.jks WIN_ANDROID_KEY_ALIAS=win-upload
read -s WIN_ANDROID_KEYSTORE_PASSWORD; export WIN_ANDROID_KEYSTORE_PASSWORD
read -s WIN_ANDROID_KEY_PASSWORD; export WIN_ANDROID_KEY_PASSWORD
WIN_ANDROID_VERSION_CODE=2 WIN_ANDROID_VERSION_NAME=1.0.1 ./gradlew bundleRelease   # app/build/outputs/bundle/release/app-release.aab
```

`WIN_ANDROID_VERSION_CODE` must be higher on every upload. No R8 shrinking (the app is the web build, and shrinking can strip
classes the Capacitor bridge finds by reflection). `allowBackup` is off: the session token is never copied to a cloud backup.

## App Links (friend's table link opens the app)

The manifest has a verified intent filter for `https://play.wiin555.com/invite/*` only. The app keeps the link's code
(`listenNativeLinks` in `src/platform/nativeApp.ts`, the same path as the home-screen app's launchQueue), and the lobby joins it.
Android opens the app instead of the browser only after it fetches `https://play.wiin555.com/.well-known/assetlinks.json` and finds
the signing certificate there. That file is not served yet, because the certificate does not exist yet: once the app is in Play,
copy "SHA-256 certificate fingerprint" from Play Console, Test and release, App integrity, App signing key, and serve:

```json
[{"relation":["delegate_permission/common.handle_all_urls"],
  "target":{"namespace":"android_app","package_name":"com.wiin555.win","sha256_cert_fingerprints":["<APP SIGNING KEY SHA-256>"]}}]
```

(add the upload key's fingerprint too for side-loaded test builds). Check with
`adb shell pm get-app-links com.wiin555.win` after install.

## Push (Firebase Cloud Messaging)

Built on both sides (server/push/fcm.go, src/platform/nativePush.ts, docs/protocol.md 4.24). To turn it on: create a Firebase
project, add the Android app `com.wiin555.win`, put its `google-services.json` in `android/app/` (it holds no secret, but keep it
per environment), and add the server's service account key to `/opt/win/.env` as `WIN_FCM_SERVICE_ACCOUNT_B64=$(base64 -w0 key.json)`.
Push words are `res/values/push_strings.xml`, made from packages/i18n: `pnpm --filter @win/player native-push-strings` after any
change to `push.*.json` (a test fails while it is stale).

## Store purchases (Google Play Billing)

Built on both sides (server/iap, src/platform/iap/, features/wallet/StorePane.tsx, docs/protocol.md 4.31). The wallet's Deposit tab
shows the Play products in the store app; the server checks each purchase token with Google, credits through server/wallet, then
consumes it, and takes refunded purchases back (voided purchases poll). To turn it on:
1. In Play Console create one-time products whose ids match `WIN_IAP_PRODUCTS` (`sku:tokens:usd_cents:package_id:visible:order`).
2. Give a Google Cloud service account "View financial data" and "Manage orders" in Play Console, and put its key in the server env
   as `WIN_PLAY_SERVICE_ACCOUNT_B64`, with `WIN_IAP_ANDROID_PACKAGE=com.wiin555.win` and a random `WIN_IAP_ACCOUNT_KEY`.
3. Turn on `google_play` in the dashboard's payment methods.
Test with Play Console licence testers on an internal testing track (a side-loaded APK cannot buy).

## Live update (switch live_update, TableEffects 152)

Every deploy builds `/app-bundle/latest.json` and `/app-bundle/<version>.zip` from the site (scripts/app-bundle.mjs in
infra/deploy/docker/player.Dockerfile), served on the API host (the edge's `app_bundle` route). At each start the store app
fetches latest.json, downloads a newer zip in the background (SHA-256 checked, @capgo/capacitor-updater in manual mode with
no Capgo service or statistics) and uses it from the next cold start; a bundle that fails to start is rolled back. So a site
change reaches the store app without a store update. A store update is still needed for native changes: when a native
plugin is added or updated, raise `minNativeBuild` in `native-build.json` and ship a store build whose versionCode (and iOS
build number) is at least that; older store apps keep their files until updated.

Before every store build run `node scripts/app-bundle.mjs dist /tmp/bundle` after `vite build` (it writes
`dist/bundle-version.json`, so the store build knows its own version and does not download the same files again).

## Not done yet (store release)

- The assetlinks.json file on the edge; a monochrome notification icon; the iPhone app (StoreKit).
