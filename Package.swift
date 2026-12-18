// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SatelliteNebula",
    platforms: [.iOS(.v18)],
    products: [.library(name: "SatelliteNebula", targets: ["SatelliteNebula"])],
    targets: [.target(name: "SatelliteNebula")]
)
