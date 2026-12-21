import { GUEST_DIR } from './guest-dir.ts';
import { MARK } from './mark.ts';

/**
 * The sh script the guest runs: every test binary, whatever failed before it, then
 * the count of those that passed; threads: how many tests of a binary run at once. Test
 * output goes to the job log.
 */
export function getGuestScript(
    names: string[],
    dir = GUEST_DIR,
    threads?: number,
): string {
    return [
        `cd ${dir} || exit 1`,
        'uname -a',
        // Read by FreeBSD's loader of 32-bit programs on a 64-bit system.
        `LD_32_LIBRARY_PATH=${dir}/libs; export LD_32_LIBRARY_PATH`,
        ...(threads
            ? [`RUST_TEST_THREADS=${threads}; export RUST_TEST_THREADS`]
            : []),
        'passed=0',
        ...names.map(
            (n) =>
                `echo "== ${n}"; if ./${n}; then passed=$((passed + 1)); else echo "FAILED ${n}"; fi`,
        ),
        `echo "${MARK} $passed"`,
        `[ "$passed" -eq ${names.length} ]`,
        '',
    ].join('\n');
}
