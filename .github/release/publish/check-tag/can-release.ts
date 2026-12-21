import { output } from '../../common/output.ts';

/**
 * Whether HEAD may be released under the tag: origin does not have it, or HEAD has no parent.
 * Such a commit comes from `mise run republish`, which releases the same version again.
 */
export async function canRelease(tag: string, cwd?: string): Promise<boolean> {
    const found = await output(
        ['git', 'ls-remote', '--tags', 'origin', `refs/tags/${tag}`],
        cwd,
    );
    const commit = await output(['git', 'cat-file', 'commit', 'HEAD'], cwd);
    const [header = ''] = commit.split('\n\n');

    return !found.trim() || !/^parent /m.test(header);
}
