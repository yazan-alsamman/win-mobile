// swift-tools-version: 5.9
import PackageDescription

// Standalone copy for the uploader: plugins vendored under vendor/ (managed by Capacitor CLI in the repo).
let package = Package(
    name: "CapApp-SPM",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapApp-SPM",
            targets: ["CapApp-SPM"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "vendor/capacitor-ios"),
        .package(name: "CapacitorApp", path: "vendor/CapacitorApp"),
        .package(name: "CapacitorPushNotifications", path: "vendor/CapacitorPushNotifications"),
        .package(name: "CapgoCapacitorUpdater", path: "vendor/CapgoCapacitorUpdater"),
        .package(name: "CapgoNativePurchases", path: "vendor/CapgoNativePurchases")
    ],
    targets: [
        .target(
            name: "CapApp-SPM",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios"),
                .product(name: "CapacitorApp", package: "CapacitorApp"),
                .product(name: "CapacitorPushNotifications", package: "CapacitorPushNotifications"),
                .product(name: "CapgoCapacitorUpdater", package: "CapgoCapacitorUpdater"),
                .product(name: "CapgoNativePurchases", package: "CapgoNativePurchases")
            ]
        )
    ]
)
