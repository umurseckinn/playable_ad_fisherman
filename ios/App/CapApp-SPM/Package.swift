// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapApp-SPM",
    platforms: [.iOS(.v15)],
    products: [
        .library(
            name: "CapApp-SPM",
            targets: [
                "CapApp-SPM",
                "HapticsPlugin",
                "RevenuecatPurchasesCapacitor"
            ])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", exact: "6.2.1"),
        .package(url: "https://github.com/RevenueCat/purchases-hybrid-common.git", exact: "11.1.1")
    ],
    targets: [
        .target(
            name: "CapApp-SPM",
            path: "Sources/CapApp-SPM"
        ),
        .target(
            name: "HapticsPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm")
            ],
            path: "Sources/HapticsPlugin"
        ),
        .target(
            name: "RevenuecatPurchasesCapacitor",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm"),
                .product(name: "PurchasesHybridCommon", package: "purchases-hybrid-common")
            ],
            path: "Sources/RevenuecatPurchasesCapacitor",
            exclude: ["Info.plist"]
        )
    ]
)
