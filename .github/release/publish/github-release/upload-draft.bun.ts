import { uploadDraft } from './upload-draft.ts';

/** Uploads the release of a tag as a draft. */
async function main(): Promise<void> {
    const [tag, title, notes, dir]: string[] = Bun.argv.slice(2);

    if (!tag || !title || !notes || !dir)
        throw new Error(
            'usage: upload-draft.bun.ts <tag> <title> <notes-file> <assets-dir>',
        );

    await uploadDraft(tag, title, notes, dir);
}

if (import.meta.main) await main();
