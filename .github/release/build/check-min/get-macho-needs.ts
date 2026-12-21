import { addVersion } from './add-version.ts';
import { LC } from './lc.ts';
import type { Needs } from './needs.ts';

/** The libraries and the oldest macOS of a 64-bit macOS program. */
export function getMachoNeeds(bytes: Uint8Array): Needs {
    const v: DataView = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
    );
    const getInt: (o: number) => number = (o: number) => v.getUint32(o, true);
    const needs: Needs = { libs: [], versions: new Map() };
    let command: number = 32;

    for (let i: number = getInt(16); i > 0; i--) {
        const type: number = getInt(command);

        if (type === LC.LOAD_DYLIB) {
            const start: number = command + getInt(command + 8);
            const name: Uint8Array = bytes.subarray(
                start,
                bytes.indexOf(0, start),
            );

            needs.libs.push(new TextDecoder().decode(name));
        } else if (
            type === LC.BUILD_VERSION ||
            type === LC.VERSION_MIN_MACOSX
        ) {
            const version: number = getInt(
                command + (type === LC.BUILD_VERSION ? 12 : 8),
            );

            addVersion(needs.versions, 'macOS', [
                version >>> 16,
                (version >>> 8) & 0xff,
            ]);
        }
        // Any other command says nothing about the system.

        command += getInt(command + 4);
    }

    return needs;
}
