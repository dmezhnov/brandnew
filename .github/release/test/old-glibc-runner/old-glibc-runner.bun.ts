// Runs `cargo test` on the oldest glibc a Linux gnu target supports, in the root directory
// that old-glibc.bun.ts made.
// Usage:
//   bun .github/release/test/old-glibc-runner/old-glibc-runner.bun.ts test <triple>
//     runs `cargo test --release --locked` with this script as the target's runner.
//   bun .github/release/test/old-glibc-runner/old-glibc-runner.bun.ts exec <exe> [args...]
//     (called by cargo) copies <exe>, new and brandnew into that directory and runs <exe>
//     there as the user of the job, with BRANDNEW_TESTS_AS_ROOT=true as root.
// Why: the programs start with the loader and the libraries of /, which are the newest. The
// kernel starts those of another architecture through the static QEMU that
// taiki-e/setup-cross-toolchain-action registered; it stays open across the change of /.

import { cargoTestThrough } from '../../common/cargo-test-through.ts';
import { exec } from './exec.ts';

/** Runs the mode named on the command line, test or exec; returns the exit code. */
async function main(): Promise<number> {
    const [mode, first, ...rest]: string[] = Bun.argv.slice(2);

    if (mode === 'test' && first)
        return cargoTestThrough(first, import.meta.path);
    else if (mode === 'exec' && first) return await exec(first, rest);
    else
        throw new Error(
            'usage: old-glibc-runner.bun.ts test <triple> | exec <exe> [args...]',
        );
}

if (import.meta.main) process.exit(await main());
