import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { output } from '../../common/output.ts';
import { isOldMutex } from './is-old-mutex.ts';
import { MUTEX_OBJECTS } from './mutex-objects.ts';

/**
 * Makes the mutexes of libgcc_eh.a start as zeros, 16 bytes each: the new
 * pthread_mutex_t has 12, the old one 8.
 */
export async function fixMutexes(
    ar: string,
    objcopy: string,
    library: string,
): Promise<void> {
    await inTempDir(async (dir) => {
        await Bun.write(`${dir}/zeros`, new Uint8Array(16));
        await output([ar, 'x', library, ...MUTEX_OBJECTS], dir);

        for (const object of MUTEX_OBJECTS) {
            if (!(await isOldMutex(objcopy, object, dir)))
                throw new Error(
                    `${object} of ${library}: .data is not one old mutex; is the fix still needed?`,
                );

            await output(
                [objcopy, '--update-section', '.data=zeros', object],
                dir,
            );
        }

        await output([ar, 'r', library, ...MUTEX_OBJECTS], dir);
    });
}
