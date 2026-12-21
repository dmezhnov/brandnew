import { run } from '../../../../scripts/common/run.ts';
import { copyBinaries } from '../../common/copy-binaries.ts';
import { copy } from '../../common/copy.ts';
import { execEnv } from '../../common/exec-env.ts';
import { getRootCommand } from '../../common/get-root-command.ts';
import { inheritRun } from '../../common/inherit-run.ts';
import { isAsRoot } from '../../common/is-as-root.ts';
import { getOldRoot } from '../old-glibc/get-old-root.ts';
import { getCommand } from './get-command.ts';

/** Runs a test binary in the old root, new and brandnew next to it; returns its exit code. */
export async function exec(exe: string, args: string[]): Promise<number> {
    const root: string = getOldRoot();
    const name: string = exe.split('/').pop() ?? '';
    const [uid, gid]: [string, string] = isAsRoot()
        ? ['0', '0']
        : [await run(Bun.$`id -u`, 'id'), await run(Bun.$`id -g`, 'id')];

    await copy(exe, `${root}/t/${name}`);
    await copyBinaries(execEnv().binDir, `${root}/t`);
    return inheritRun(
        getRootCommand(getCommand(root, uid, gid, [`/t/${name}`, ...args]), {
            ...Bun.env,
            TMPDIR: '/tmp',
        }),
    );
}
