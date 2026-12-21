import { getFailure } from '../common/get-failure.ts';
import { tee } from '../common/tee.ts';
import { GUEST_DIR } from './guest-dir.ts';
import { KEY } from './key.ts';

/** Runs the tests in the guest; returns what went wrong, or "" when all passed. */
export async function runTests(expected: number): Promise<string> {
    const { code, out }: { code: number; out: string } = await tee([
        'hdc',
        '-t',
        KEY,
        'shell',
        `sh ${GUEST_DIR}/run.sh 2>&1`,
    ]);

    return getFailure(code, out, expected);
}
