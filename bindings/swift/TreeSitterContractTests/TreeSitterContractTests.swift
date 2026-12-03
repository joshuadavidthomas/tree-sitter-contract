import XCTest
import SwiftTreeSitter
import TreeSitterContract

final class TreeSitterContractTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_contract())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Exact Contract grammar")
    }
}
