import { getNewText } from './get-new-text.ts';
import type { Update } from './update.ts';

/**
 * Writes the updates into the files of the directory and calls refresh with the names of
 * those files, to fit the lock files. On a failure all files are as they were.
 */
export async function applyUpdates(
    dir: string,
    updates: Update[],
    refresh: (dir: string, changed: string[]) => Promise<void>,
): Promise<void> {
    const texts: Map<string, string> = new Map<string, string>();
    const old: Map<string, string> = new Map<string, string>();

    for (const lock of ['Cargo.lock', 'bun.lock', 'mise.lock']) {
        const file: Bun.BunFile = Bun.file(`${dir}/${lock}`);

        if (await file.exists()) old.set(lock, await file.text());
    }

    for (const update of updates) {
        const name: string = update.packageFile;
        const text: string =
            texts.get(name) ?? (await Bun.file(`${dir}/${name}`).text());

        if (!old.has(name)) old.set(name, text);
        texts.set(name, getNewText(text, update));
    }

    try {
        for (const [name, text] of texts)
            await Bun.write(`${dir}/${name}`, text);

        await refresh(dir, [...texts.keys()]);
    } catch (e) {
        for (const [name, text] of old) await Bun.write(`${dir}/${name}`, text);
        throw e;
    }
}
