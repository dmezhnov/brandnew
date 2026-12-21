import { output } from '../../common/output.ts';

/** Whether the .data of an object in dir is one unlocked mutex of the old relibc. */
export async function isOldMutex(
    objcopy: string,
    object: string,
    dir: string,
): Promise<boolean> {
    await output(
        [objcopy, '-O', 'binary', '--only-section=.data', object, 'data'],
        dir,
    );

    const data: Uint8Array<ArrayBuffer> = await Bun.file(`${dir}/data`).bytes();

    return data.length === 8 && data.every((b) => b === 0xff);
}
