# WIN mobile app (Android + iOS)

The store apps of WIN (Tarneeb 41 / 61, Trix, Konkan, 8-ball). Capacitor 9.2 shells around the WIN web app, which is
already built into each project. This repository holds the mobile code only; the game, the server and the web app
stay in the main repository.

| | |
| --- | --- |
| App name | WIN |
| Package name / Bundle ID | `com.wiin555.win` |
| Version | 1.0.0 (build 1) |
| Server | `api.wiin555.com` (set at build time; the app needs no other setting) |
| Privacy policy | https://wiin555.com/en/privacy (Arabic: https://wiin555.com/ar/privacy) |
| Support | https://wiin555.com/en/contact, contact@wiin555.com |

## Layout

- `android/`: the Android Studio / Gradle project. Capacitor and its plugins are copied under `android/vendor/`, and
  the built web app is in `android/app/src/main/assets/public/`.
- `ios/`: the Xcode project (Swift Package Manager). Capacitor and its plugins are copied under
  `ios/App/CapApp-SPM/vendor/`, and the built web app is in `ios/App/App/public/`.

No signing key, password or Firebase file is in this repository.

## Android: build the AAB

Needs JDK 21 and the Android SDK (Android Studio installs both).

```bash
cd android
export WIN_ANDROID_KEYSTORE=/path/to/upload-key.jks
export WIN_ANDROID_KEYSTORE_PASSWORD=...   # never commit these
export WIN_ANDROID_KEY_ALIAS=win-upload
export WIN_ANDROID_KEY_PASSWORD=...
export WIN_ANDROID_VERSION_CODE=1          # raise by 1 for every upload
export WIN_ANDROID_VERSION_NAME=1.0.0
./gradlew bundleRelease
# -> app/build/outputs/bundle/release/app-release.aab
```

A signed AAB built from this code is handed over separately (WIN-android-1.0.0-vc1.aab), so a first upload needs no
build. Turn on Play App Signing when creating the app in Play Console.

## iOS: archive and upload

Needs a Mac with Xcode and the owner's Apple Developer account.

1. Open `ios/App/App.xcodeproj` in Xcode and wait for the packages to resolve.
2. Target App > Signing & Capabilities: choose the team, keep Bundle ID `com.wiin555.win`, and add
   Push Notifications and In-App Purchase.
3. Choose "Any iOS Device (arm64)", then Product > Archive, then Distribute App > App Store Connect.

The app icon (1024 x 1024) is already in `Assets.xcassets`. `ITSAppUsesNonExemptEncryption` is set to NO.

## Things to know

- Live update: the app downloads newer versions of the web app from our own server and uses them from the next start,
  so most changes reach players without a new store upload. A new store build is needed only when native code or
  plugins change.
- Sign-in for reviewers: use the demo account (username and password) the owner sends you privately. Tap
  "Log in with your username and password"; the first field is a username, not an email.
- Sign-up asks for: a phone number with a 6-digit WhatsApp code, a display name, an 18+ confirmation, the language,
  then a username and a password (8+ characters). No email, birth date or card.
- Account deletion is in the app: Profile > Account > Delete account.
- Tokens are virtual, for play only, with no cash value and no cash-out. Age rating 18+.
- In the store apps, agents, token gifts, the wheel and every outside payment method are hidden.
- Firebase is not used in this version (push notifications are built but off).

---

# تطبيق WIN للموبايل (أندرويد و iOS)

هاد كود تطبيق WIN للمتاجر بس. الواجهة مبنية جوا المشروعين، وكود اللعبة والسيرفر بالريبو الأساسية.

- **الاسم:** WIN، **Package Name:** `com.wiin555.win`، **النسخة:** 1.0.0
- **أندرويد:** مجلد `android`، بيتبنى بـ `./gradlew bundleRelease` (التفاصيل فوق). ملف AAB موقّع جاهز بينعطى لحاله.
- **iOS:** مجلد `ios`، افتح `ios/App/App.xcodeproj` بـ Xcode، اختار حساب المطوّر، وبعدين Archive ← App Store Connect.
- **حساب التجربة:** بيوصلك من صاحب التطبيق برسالة خاصة (اسم مستخدم وكلمة سر، مش إيميل).
- **سياسة الخصوصية:** https://wiin555.com/ar/privacy
- ما في بالريبو أي مفتاح توقيع أو كلمة سر أو ملف Firebase.
