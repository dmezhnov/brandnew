import { DEBUG } from './debug.ts';
import { pack } from './pack.ts';

/** Packs what the linker needs: libraries and startup files. */
export async function packSysroot(
    root: string,
    archive: string,
): Promise<void> {
    await pack(root, archive, ['*_p.a', DEBUG], ['./lib', './usr/lib']);
}
