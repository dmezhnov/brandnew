import { retry } from '../../common/retry/retry.ts';
import { tee } from '../common/tee.ts';
import type { Teed } from '../common/teed.ts';
import { UNAME_MARK } from '../common/uname-mark.ts';
import { runOnConsole } from './console/run-on-console.ts';

/**
 * Runs anyvm, again while the disk image of the guest could not be downloaded. A guest
 * that has its image is never started twice here: its failure is one of the tests. One whose
 * script has not begun after limitMs is stopped and returned as stuck.
 * hasConsole: the script writes to the console of the guest.
 */
export async function runAnyvm(
    cmd: string[],
    dataDir: string,
    limitMs: number,
    hasConsole = false,
    pause?: number,
): Promise<Teed> {
    return await retry(
        async () => {
            const r: Teed = hasConsole
                ? await runOnConsole(cmd, dataDir, limitMs)
                : await tee(cmd, { mark: UNAME_MARK, ms: limitMs });

            if (r.isStuck) return r;

            const images: Bun.$.ShellOutput =
                await Bun.$`find ${dataDir} -name ${'*.qcow2'}`
                    .quiet()
                    .nothrow();

            if (r.code !== 0 && images.stdout.length === 0)
                throw new Error(
                    `the image of the guest was not downloaded (anyvm exit ${r.code})`,
                );

            return r;
        },
        undefined,
        pause,
    );
}
