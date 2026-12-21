import { output } from '../../common/output.ts';

/**
 * Whether HEAD has a parent. Read from the raw commit, since a shallow clone hides the parent
 * from the other commands of git.
 */
export async function hasParent(cwd?: string): Promise<boolean> {
    const commit: string = await output(
        ['git', 'cat-file', 'commit', 'HEAD'],
        cwd,
    );
    const [header = '']: string[] = commit.split('\n\n');

    return /^parent /m.test(header);
}
