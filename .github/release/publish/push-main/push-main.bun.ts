import { pushMain } from './push-main.ts';

/** Points main and the tag of a release to the tested commit. */
async function main(): Promise<void> {
    const [tag, seen]: string[] = Bun.argv.slice(2);

    if (!tag || seen === undefined)
        throw new Error('usage: push-main.bun.ts <tag> <main-at-the-start>');

    await pushMain(tag, seen);
}

if (import.meta.main) await main();
