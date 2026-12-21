import { output } from '../../common/output.ts';
import { getDraftTag } from './get-draft-tag.ts';
import { hasRelease } from './has-release.ts';
import { retry } from '../../common/retry/retry.ts';

/**
 * Publishes the uploaded draft under the tag, which origin has already. The old release of
 * the tag, if any, is deleted right before that.
 */
export async function publishDraft(tag: string): Promise<void> {
    const draft: string = getDraftTag(tag);
    const final: string[] = ['--tag', tag, '--verify-tag', '--draft=false'];

    if (!hasRelease(draft)) throw new Error(`there is no draft ${draft}`);

    if (hasRelease(tag))
        await output(['gh', 'release', 'delete', tag, '--yes']);

    await retry(
        () => output(['gh', 'release', 'edit', draft, ...final]),
        5,
        2_000,
    );
}
