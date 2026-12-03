// swift-tools-version:5.6

import Foundation
import PackageDescription

let dir = Context.packageDirectory
let dir = Context.packageDirectory
let dir = Context.packageDirectory
var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "\(dir)/src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterContract",
    products: [
        .library(name: "TreeSitterContract", targets: ["TreeSitterContract"]),
    ],
    dependencies: [
        .package(url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.10.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterContract",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterContractTests",
            dependencies: [
                .product(name: "SwiftTreeSitter", package: "swift-tree-sitter"),
                "TreeSitterContract",
            ],
            path: "bindings/swift/TreeSitterContractTests"
        )
    ],
    cLanguageStandard: .c11
)
