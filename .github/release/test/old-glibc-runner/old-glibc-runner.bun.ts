// Runs the packed tests (pack-tests.bun.ts) on the oldest glibc a Linux gnu target supports, in the root directory
// that old-glibc.bun.ts made.
// Usage:
//   bun .github/release/test/old-glibc-runner/old-glibc-runner.bun.ts packed <triple> <tests.tar.gz> <archive.tar.gz>
//     runs every test program through the exec mode, with the programs of the release archive.
//   bun .github/release/test/old-glibc-runner/old-glibc-runner.bun.ts exec <exe> [args...]
//     copies <exe>, new and brandnew into that directory and runs <exe>
//     there as the user of the job, with BRANDNEW_TESTS_AS_ROOT=true as root.
// Why: the programs start with the loader and the libraries of /, which are the newest. The
// kernel starts those of another architecture through the static QEMU that
// taiki-e/setup-cross-toolchain-action registered; it stays open across the change of /.

import { runPackedThrough } from '../../common/run-packed-through.ts';
import { exec } from './exec.ts';

/** Runs the mode named on the command line, test or exec; returns the exit code. */
async function main(): Promise<number> {
    const [mode, first, ...rest]: string[] = Bun.argv.slice(2);

    const [tests, archive]: string[] = rest;

    if (mode === 'packed' && first && tests && archive)
        return runPackedThrough(first, import.meta.path, tests, archive);
    else if (mode === 'exec' && first) return await exec(first, rest);
    else
        throw new Error(
            'usage: old-glibc-runner.bun.ts packed <triple> <tests.tar.gz> <archive.tar.gz> | exec <exe> [args...]',
        );
}

if (import.meta.main) process.exit(await main());
