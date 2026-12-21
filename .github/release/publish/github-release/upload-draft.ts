import { output } from '../../common/output.ts';
import { getDraftTag } from './get-draft-tag.ts';
import { hasRelease } from './has-release.ts';

/**
 * Uploads the files of a directory as a draft of the release; the public sees no change. A
 * draft that a failed run left behind is deleted first.
 */
export async function uploadDraft(
    tag: string,
    title: string,
    notes: string,
    dir: string,
): Promise<void> {
    const draft: string = getDraftTag(tag);
    const files: string[] = await Array.fromAsync(
        new Bun.Glob('*').scan({ cwd: dir, absolute: true }),
    );
    const texts: string[] = ['--title', title, '--notes-file', notes];

    if (!files.length) throw new Error(`no files in ${dir}`);

    while (hasRelease(draft))
        await output(['gh', 'release', 'delete', draft, '--yes']);

    await output([
        'gh',
        'release',
        'create',
        draft,
        '--draft',
        ...texts,
        ...files.sort(),
    ]);
}
