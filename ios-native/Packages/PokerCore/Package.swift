// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "PokerCore",
    defaultLocalization: "vi",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "PokerCore", targets: ["PokerCore"])],
    targets: [
        .target(name: "PokerCore", resources: [.process("Resources")]),
        .testTarget(name: "PokerCoreTests", dependencies: ["PokerCore"], resources: [.copy("Fixtures")])
    ]
)
