import { output } from '../../../common/output.ts';

/**
 * Makes a clone of an origin whose commit `v0.1.0` is released, with a new commit: on top of
 * the released one, or in place of the whole history. Returns the directory of the clone.
 */
export async function makeClone(
    dir: string,
    commit: 'on top' | 'in place',
): Promise<string> {
    const [origin, work, clone]: [string, string, string] = [
        `${dir}/origin`,
        `${dir}/work`,
        `${dir}/c`,
    ];
    const author: string[] = [
        '-c',
        'user.name=t',
        '-c',
        'user.email=t@localhost',
    ];
    const git: (...args: string[]) => Promise<string> = async (
        ...args: string[]
    ) => output(['git', ...author, ...args], work);
    const amend: string[] = commit === 'in place' ? ['--amend'] : [];
    const message: string = 'two\n\nparent of all bugs';

    await output(['git', 'init', '-q', '--bare', '-b', 'main', origin]);
    await output(['git', 'init', '-q', '-b', 'main', work]);
    await git('remote', 'add', 'origin', origin);
    await git('commit', '-q', '--allow-empty', '-m', 'one');
    await git('tag', 'v0.1.0');
    await git('commit', '-q', '--allow-empty', ...amend, '-m', message);
    await git('push', '-q', 'origin', 'main', 'v0.1.0');
    await output([
        'git',
        'clone',
        '-q',
        '--depth=1',
        `file://${origin}`,
        clone,
    ]);
    return clone;
}
