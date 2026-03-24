import fs from "node:fs";
import path from "node:path";

const repoRoot = process.cwd();
const admobDir = path.join(
  repoRoot,
  "node_modules",
  "@capacitor-community",
  "admob"
);
const podspecPath = path.join(admobDir, "CapacitorCommunityAdmob.podspec");
const packageSwiftPath = path.join(admobDir, "Package.swift");

const patchedPodspec = `require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name = 'CapacitorCommunityAdmob'
  s.version = package['version']
  s.summary = package['description']
  s.license = package['license']
  s.homepage = package['repository']['url']
  s.author = package['author']
  s.source = { :git => package['repository']['url'], :tag => s.version.to_s }
  s.source_files = 'ios/Sources/**/*.{swift,h,m,c,cc,mm,cpp}'
  s.ios.deployment_target  = '13.0'
  s.swift_version = '5.1'
  s.static_framework = true
  s.dependency 'Capacitor'
  s.dependency 'Google-Mobile-Ads-SDK', '11.3.0'
  s.dependency 'GoogleUserMessagingPlatform', '2.7.0'
end
`;

const patchedPackageSwift = `// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapacitorCommunityAdmob",
    platforms: [.iOS(.v13)],
    products: [
        .library(
            name: "CapacitorCommunityAdmob",
            targets: ["AdMobPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", exact: "6.2.1"),
        .package(url: "https://github.com/googleads/swift-package-manager-google-mobile-ads.git", exact: "11.3.0"),
        .package(url: "https://github.com/googleads/swift-package-manager-google-user-messaging-platform.git", exact: "2.7.0")
    ],
    targets: [
        .target(
            name: "AdMobPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm"),
                .product(name: "GoogleMobileAds", package: "swift-package-manager-google-mobile-ads"),
                .product(name: "GoogleUserMessagingPlatform", package: "swift-package-manager-google-user-messaging-platform")
            ],
            path: "ios/Sources/AdMobPlugin"),
        .testTarget(
            name: "AdMobPluginTests",
            dependencies: ["AdMobPlugin"],
            path: "ios/Tests/AdMobPluginTests")
    ]
)
`;

function writeIfChanged(filePath, nextContents) {
  const currentContents = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, "utf8")
    : null;

  if (currentContents === nextContents) {
    return false;
  }

  fs.writeFileSync(filePath, nextContents, "utf8");
  return true;
}

if (!fs.existsSync(admobDir)) {
  console.log("[fix-admob-ios] @capacitor-community/admob not found; skipping.");
  process.exit(0);
}

const podspecChanged = writeIfChanged(podspecPath, patchedPodspec);
const packageSwiftChanged = writeIfChanged(packageSwiftPath, patchedPackageSwift);

if (podspecChanged || packageSwiftChanged) {
  console.log("[fix-admob-ios] Pinned AdMob iOS dependencies for CI compatibility.");
} else {
  console.log("[fix-admob-ios] AdMob iOS dependency pins already up to date.");
}
