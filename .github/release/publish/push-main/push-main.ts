import { output } from '../../common/output.ts';
import { hasParent } from '../common/has-parent.ts';
import { getMain } from './get-main.ts';

/**
 * Points main and the tag of origin to HEAD, both or neither. `seen` is the main of origin when
 * the run started: if it has moved since, nothing is pushed. Only a commit without a parent,
 * which comes from `mise run republish`, may replace the history of main.
 */
export async function pushMain(
    tag: string,
    seen: string,
    cwd?: string,
): Promise<void> {
    const head: string = (
        await output(['git', 'rev-parse', 'HEAD'], cwd)
    ).trim();
    const main: string = await getMain(cwd);
    const lease: string[] = (await hasParent(cwd))
        ? []
        : [`--force-with-lease=refs/heads/main:${main}`];

    if (main !== seen && main !== head)
        throw new Error(
            `main moved during the run: from ${seen || 'nothing'} to ${main || 'nothing'}`,
        );

    await output(
        [
            'git',
            'push',
            '--atomic',
            ...lease,
            'origin',
            'HEAD:refs/heads/main',
            `+HEAD:refs/tags/${tag}`,
        ],
        cwd,
    );
}
