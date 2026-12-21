import { copy } from '../../common/copy.ts';

/** Copies the sysroot libraries the guest lacks into share. */
export async function stageLibs(libs: string[], share: string): Promise<void> {
    for (const lib of libs)
        await copy(
            `${Bun.env.BRANDNEW_SYSROOT}/${lib}`,
            `${share}/libs/${lib.split('/').pop()}`,
        );
}
