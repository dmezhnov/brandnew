import { retry } from '../../common/retry/retry.ts';
import { tee } from '../common/tee.ts';

/**
 * Runs anyvm, again while the disk image of the guest could not be downloaded. A guest
 * that has its image is never started twice: its failure is one of the tests.
 */
export async function runAnyvm(
    cmd: string[],
    dataDir: string,
    pause?: number,
): Promise<{ code: number; out: string }> {
    return await retry(
        async () => {
            const r: { code: number; out: string } = await tee(cmd);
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
