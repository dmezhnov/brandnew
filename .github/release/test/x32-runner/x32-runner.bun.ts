// Runs `cargo test` for x86_64-unknown-linux-gnux32 in the x32 guest of
// taiki-e/setup-cross-toolchain-action, with new and brandnew next to the test binary.
// Usage:
//   bun .github/release/test/x32-runner/x32-runner.bun.ts test <triple>
//     runs `cargo test --release --locked` with this script as the target's runner.
//   bun .github/release/test/x32-runner/x32-runner.bun.ts packed <triple> <tests.tar.gz> <archive.tar.gz>
//     runs the packed tests (pack-tests.bun.ts) through the exec mode, with the programs of the release archive.
//   bun .github/release/test/x32-runner/x32-runner.bun.ts exec <exe> [args...]
//     (called by cargo) boots the guest with run_as as /test, which runs <exe> as an
//     ordinary user, or with BRANDNEW_TESTS_AS_ROOT=true as root, next to /new and /brandnew, and exits with the test's exit status;
//     with BRANDNEW_TESTS_ON_MIN=true on the glibc that old-glibc.bun.ts unpacked.
// Why: the action's own runner (qemu-system-x32) puts only the test binary into the
// guest, so tests/cli.rs finds no new/brandnew there. This script reuses what the
// action prepared next to that runner (qemu, kernel, base initramfs whose /init runs
// /test with the NUL-separated arguments of /args and writes the exit status to the
// second serial port) and adds the binaries to the appended initramfs.

import { cargoTestThrough } from '../../common/cargo-test-through.ts';
import { runPackedThrough } from '../../common/run-packed-through.ts';
import { exec } from './exec.ts';

/** Runs the mode named on the command line, test or exec; returns the exit code. */
async function main(): Promise<number> {
    const [mode, first, ...rest]: string[] = Bun.argv.slice(2);

    const [tests, archive]: string[] = rest;

    if (mode === 'test' && first)
        return cargoTestThrough(first, import.meta.path);
    else if (mode === 'packed' && first && tests && archive)
        return runPackedThrough(first, import.meta.path, tests, archive);
    else if (mode === 'exec' && first) return await exec(first, rest);
    else
        throw new Error(
            'usage: x32-runner.bun.ts test <triple> | packed <triple> <tests.tar.gz> <archive.tar.gz> | exec <exe> [args...]',
        );
}

if (import.meta.main) process.exit(await main());
