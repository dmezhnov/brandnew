import { GUEST_DIR } from './guest-dir.ts';
import { MARK } from './mark.ts';
import { UIDS } from './uids.ts';
import { UNAME_MARK } from './uname-mark.ts';

/**
 * The sh script the guest runs: every test binary as each of UIDS, whatever failed before it, then
 * the count of those that passed; threads: how many tests of a binary run at once. Test
 * output goes to the job log.
 */
export function getGuestScript(
    names: string[],
    dir = GUEST_DIR,
    threads?: number,
): string {
    const runs: string[] = UIDS.flatMap((uid) =>
        names.map((n) => `${uid} ./${n}`),
    );

    return [
        `cd ${dir} || exit 1`,
        'chmod a+x .',
        `echo "${UNAME_MARK} $(uname -a)"`,
        // The console of Redox: AnyVM passes the output on only when the script has ended.
        // Its test(1) does not see /scheme/debug itself.
        `if [ -d /scheme ]; then echo "${UNAME_MARK}" > /scheme/debug; fi`,
        // Read by FreeBSD's loader of 32-bit programs on a 64-bit system.
        `LD_32_LIBRARY_PATH=${dir}/libs; export LD_32_LIBRARY_PATH`,
        ...(threads
            ? [`RUST_TEST_THREADS=${threads}; export RUST_TEST_THREADS`]
            : []),
        'passed=0',
        ...runs.map(
            (r) =>
                `echo "== uid ${r}"; if ./run_as ${r}; then passed=$((passed + 1)); else echo "FAILED uid ${r}"; fi`,
        ),
        `echo "${MARK} $passed"`,
        `[ "$passed" -eq ${runs.length} ]`,
        '',
    ].join('\n');
}
