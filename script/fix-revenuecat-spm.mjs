import fs from "node:fs";
import path from "node:path";

const repoRoot = process.cwd();
const capAppSpmDir = path.join(repoRoot, "ios", "App", "CapApp-SPM");
const capAppSourcesDir = path.join(capAppSpmDir, "Sources");
const hapticsSourceDir = path.join(
  repoRoot,
  "node_modules",
  "@capacitor",
  "haptics",
  "ios",
  "Sources",
  "HapticsPlugin"
);
const revenueCatSourceDir = path.join(
  repoRoot,
  "node_modules",
  "@revenuecat",
  "purchases-capacitor",
  "ios",
  "Plugin"
);
const hapticsTargetDir = path.join(capAppSourcesDir, "HapticsPlugin");
const revenueCatTargetDir = path.join(
  capAppSourcesDir,
  "RevenuecatPurchasesCapacitor"
);
const packageSwiftPath = path.join(capAppSpmDir, "Package.swift");

const capAppPackageSwift = `// swift-tools-version: 5.9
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
`;

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function clearDirectory(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  ensureDir(dirPath);
}

function copyDirectoryContents(sourceDir, targetDir) {
  clearDirectory(targetDir);

  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      copyDirectoryContents(sourcePath, targetPath);
      continue;
    }

    fs.copyFileSync(sourcePath, targetPath);
  }
}

if (!fs.existsSync(capAppSpmDir)) {
  console.log("[fix-revenuecat-spm] CapApp-SPM not found; skipping.");
  process.exit(0);
}

if (!fs.existsSync(hapticsSourceDir)) {
  console.error("[fix-revenuecat-spm] Missing @capacitor/haptics iOS sources.");
  process.exit(1);
}

if (!fs.existsSync(revenueCatSourceDir)) {
  console.error("[fix-revenuecat-spm] Missing @revenuecat/purchases-capacitor iOS sources.");
  process.exit(1);
}

ensureDir(capAppSourcesDir);
copyDirectoryContents(hapticsSourceDir, hapticsTargetDir);
copyDirectoryContents(revenueCatSourceDir, revenueCatTargetDir);
fs.writeFileSync(packageSwiftPath, capAppPackageSwift, "utf8");

console.log("[fix-revenuecat-spm] Synced CapApp-SPM vendored plugin sources.");
