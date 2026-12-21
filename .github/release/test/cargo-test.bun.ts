// Runs the tests of the target in CARGO_BUILD_TARGET, linked like its programs.
// Usage: bun .github/release/test/cargo-test.bun.ts

import { runCargo } from '../common/run-cargo.ts';

/** Runs the tests; returns the exit code of cargo. */
function main(): number {
    return runCargo(['test', '--release', '--locked']);
}

if (import.meta.main) process.exit(main());
