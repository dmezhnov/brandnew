import { output } from '../../common/output.ts';
import { hasParent } from '../common/has-parent.ts';

/**
 * Whether HEAD may be released under the tag: origin does not have it, or HEAD has no parent.
 * Such a commit comes from `mise run republish`, which releases the same version again.
 */
export async function canRelease(tag: string, cwd?: string): Promise<boolean> {
    const found: string = await output(
        ['git', 'ls-remote', '--tags', 'origin', `refs/tags/${tag}`],
        cwd,
    );

    return !found.trim() || !(await hasParent(cwd));
}
