import { run } from '../../../../scripts/common/run.ts';
import { copyBinaries } from '../../common/copy-binaries.ts';
import { copy } from '../../common/copy.ts';
import { execEnv } from '../../common/exec-env.ts';
import { getRootCommand } from '../../common/get-root-command.ts';
import { isAsRoot } from '../../common/is-as-root.ts';
import { inheritRun } from '../../common/inherit-run.ts';
import { getCommand } from './get-command.ts';

/**
 * Runs a test binary from a short directory, with new and brandnew next to it; returns its
 * exit code.
 */
export async function exec(exe: string, args: string[]): Promise<number> {
    const { inner, binDir }: { inner: string[]; binDir: string } = execEnv();
    const dir: string = `${Bun.env.RUNNER_TEMP ?? '/tmp'}/a5`;
    const short: string = `${dir}/${exe.split('/').pop()}`;

    await run(Bun.$`rm -rf ${dir} && mkdir -p ${dir}`, `mkdir ${dir}`);
    await copy(exe, short);
    await copyBinaries(binDir, dir);

    const asRoot: boolean = isAsRoot();
    const command: string[] = getCommand(inner, short, args, asRoot);

    return inheritRun(asRoot ? getRootCommand(command) : command);
}
