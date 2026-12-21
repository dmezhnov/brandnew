// Runs `cargo test` the way an Android 5 device would run the test binaries.
// Usage:
//   bun .github/release/test/old-android-runner/old-android-runner.bun.ts test <triple>
//     runs `cargo test --release --locked` with this script as the target's runner,
//     wrapping the runner taiki-e/setup-cross-toolchain-action set (qemu-user), if any.
//   bun .github/release/test/old-android-runner/old-android-runner.bun.ts exec <exe> [args...]
//     (called by cargo) copies <exe> and the new/brandnew binaries next to it into a
//     short directory and runs it there in a new PID namespace,
//     with BRANDNEW_TESTS_AS_ROOT=true as root.
// Why: the Android 5 loader fails without a message (exit 1) when the executable's path
// is 128 bytes or longer (target/<triple>/release/build/... in CI is longer), and its
// bionic mutexes keep the owner TID in 16 bits, so a process with PID > 65535 deadlocks
// itself. A device has neither: short paths, pid_max 32768.
// Needs unshare (util-linux) and unprivileged user namespaces; where Ubuntu's AppArmor
// forbids them, ensureUserns() lifts that with sudo -n (GitHub runners have it).

import { exec } from './exec.ts';
import { test } from './test.ts';

/** Runs the mode named on the command line, test or exec; returns the exit code. */
async function main(): Promise<number> {
    const [mode, first, ...rest]: string[] = Bun.argv.slice(2);

    if (mode === 'test' && first) return await test(first, import.meta.path);
    else if (mode === 'exec' && first) return exec(first, rest);
    else
        throw new Error(
            'usage: old-android-runner.bun.ts test <triple> | exec <exe> [args...]',
        );
}

if (import.meta.main) process.exit(await main());
