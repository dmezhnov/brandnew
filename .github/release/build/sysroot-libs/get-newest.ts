import { isNewer } from '../../common/is-newer.ts';

/**
 * The newest file of each library: name without ".so..." -> file name. Versions
 * compare number by number (10.0 is newer than 9.2).
 */
export function getNewest(files: string[]): Map<string, string> {
    const best = new Map<string, { file: string; version: number[] }>();

    for (const file of files) {
        const [, name, digits] =
            file.match(/^(lib.+?)\.so\.(\d+(?:\.\d+)*)$/) ?? [];

        if (!name || !digits) continue;

        const version = digits.split('.').map(Number);
        const old = best.get(name);

        if (!old || isNewer(version, old.version))
            best.set(name, { file, version });
    }

    return new Map([...best].map(([name, b]) => [name, b.file]));
}
