// Runs the packed tests (pack-tests.bun.ts) the way an Android 5 device would.
// Usage:
//   bun .github/release/test/old-android-runner/old-android-runner.bun.ts packed <triple> <tests.tar.gz> <archive.tar.gz>
//     runs every test program through the exec mode, with the programs of the release archive,
//     wrapping the runner taiki-e/setup-cross-toolchain-action set (qemu-user), if any.
//   bun .github/release/test/old-android-runner/old-android-runner.bun.ts exec <exe> [args...]
//     copies <exe> and the new/brandnew binaries next to it into a
//     short directory and runs it there in a new PID namespace,
//     with BRANDNEW_TESTS_AS_ROOT=true as root.
// Why: the Android 5 loader fails without a message (exit 1) when the executable's path
// is 128 bytes or longer (target/<triple>/release/build/... in CI is longer), and its
// bionic mutexes keep the owner TID in 16 bits, so a process with PID > 65535 deadlocks
// itself. A device has neither: short paths, pid_max 32768.
// Needs unshare (util-linux) and unprivileged user namespaces; where Ubuntu's AppArmor
// forbids them, ensureUserns() lifts that with sudo -n (GitHub runners have it).

import { exec } from './exec.ts';
import { runPackedThrough } from '../../common/run-packed-through.ts';
import { ensureUserns } from './ensure-userns.ts';

/** Runs the mode named on the command line, test or exec; returns the exit code. */
async function main(): Promise<number> {
    const [mode, first, ...rest]: string[] = Bun.argv.slice(2);

    const [tests, archive]: string[] = rest;

    if (mode === 'packed' && first && tests && archive) {
        await ensureUserns();
        return runPackedThrough(first, import.meta.path, tests, archive);
    } else if (mode === 'exec' && first) return exec(first, rest);
    else
        throw new Error(
            'usage: old-android-runner.bun.ts packed <triple> <tests.tar.gz> <archive.tar.gz> | exec <exe> [args...]',
        );
}

if (import.meta.main) process.exit(await main());
