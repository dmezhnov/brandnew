import { isNewer } from '../../common/is-newer.ts';

/**
 * The newest file of each library: name without ".so..." -> file name. Versions
 * compare number by number (10.0 is newer than 9.2).
 */
export function getNewest(files: string[]): Map<string, string> {
    const best: Map<string, { file: string; version: number[] }> = new Map<
        string,
        { file: string; version: number[] }
    >();

    for (const file of files) {
        const [, name, digits]: RegExpMatchArray | [] =
            file.match(/^(lib.+?)\.so\.(\d+(?:\.\d+)*)$/) ?? [];

        if (!name || !digits) continue;

        const version: number[] = digits.split('.').map(Number);
        const old: { file: string; version: number[] } | undefined =
            best.get(name);

        if (!old || isNewer(version, old.version))
            best.set(name, { file, version });
    }

    return new Map([...best].map(([name, b]) => [name, b.file]));
}
