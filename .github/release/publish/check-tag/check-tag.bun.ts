import { canRelease } from './can-release.ts';

/** Exits with 1 when the version of the tag is released already. */
async function main(): Promise<void> {
    const [tag]: string[] = Bun.argv.slice(2);

    if (!tag) throw new Error('usage: check-tag.bun.ts <tag>');

    if (!(await canRelease(tag))) {
        console.error(
            `::error::Tag ${tag} already exists. Bump the version before publishing.`,
        );
        process.exit(1);
    }
}

if (import.meta.main) await main();
