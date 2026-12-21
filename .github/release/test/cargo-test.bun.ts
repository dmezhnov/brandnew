// Runs the tests of the target in CARGO_BUILD_TARGET, linked like its programs.
// Usage:
//   bun .github/release/test/cargo-test.bun.ts
//     as the user of the job, or with BRANDNEW_TESTS_AS_ROOT=true as root.
//   bun .github/release/test/cargo-test.bun.ts exec <exe> [args...]
//     (called by cargo) runs a test binary as root, through the target's own runner.

import { cargoTestThrough } from '../common/cargo-test-through.ts';
import { execEnv } from '../common/exec-env.ts';
import { getRootCommand } from '../common/get-root-command.ts';
import { inheritRun } from '../common/inherit-run.ts';
import { isAsRoot } from '../common/is-as-root.ts';
import { runCargo } from '../common/run-cargo.ts';

/** Runs the tests, or one binary of them; returns the exit code. */
function main(): number {
    const [mode, ...command]: string[] = Bun.argv.slice(2);
    const triple: string | undefined = Bun.env.CARGO_BUILD_TARGET;

    if (mode === 'exec' && command.length)
        return inheritRun(getRootCommand([...execEnv().inner, ...command]));
    else if (mode)
        throw new Error('usage: cargo-test.bun.ts [exec <exe> [args...]]');
    else if (!isAsRoot()) return runCargo(['test', '--release', '--locked']);
    else if (triple) return cargoTestThrough(triple, import.meta.path);
    else throw new Error('CARGO_BUILD_TARGET is not set');
}

if (import.meta.main) process.exit(main());
