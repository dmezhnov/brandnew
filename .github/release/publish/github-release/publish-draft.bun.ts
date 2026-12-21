import { publishDraft } from './publish-draft.ts';

/** Publishes the draft of a tag in place of its old release. */
async function main(): Promise<void> {
    const [tag]: string[] = Bun.argv.slice(2);

    if (!tag) throw new Error('usage: publish-draft.bun.ts <tag>');
    await publishDraft(tag);
}

if (import.meta.main) await main();
