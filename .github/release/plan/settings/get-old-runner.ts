import type { Entry } from '../config/entry.ts';

/**
 * The script of .github/release that runs the tests again on the oldest supported version;
 * "" = no such run. A test_runner of the target does both runs.
 */
export function getOldRunner(
    e: Pick<Entry, 'old_image' | 'min_libs' | 'test_runner'>,
): string {
    if (e.old_image) return 'test/old-android-runner/old-android-runner.bun.ts';
    else if (e.min_libs.length)
        return e.test_runner || 'test/old-glibc-runner/old-glibc-runner.bun.ts';
    else return '';
}
