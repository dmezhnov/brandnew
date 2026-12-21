import { run } from '../../../../scripts/common/run.ts';
import { copyBinaries } from '../../common/copy-binaries.ts';
import { copy } from '../../common/copy.ts';
import { execEnv } from '../../common/exec-env.ts';
import { inheritRun } from '../../common/inherit-run.ts';
import { getCommand } from './get-command.ts';

/**
 * Runs a test binary from a short directory, with new and brandnew next to it; returns its
 * exit code.
 */
export async function exec(exe: string, args: string[]): Promise<number> {
    const { inner, binDir } = execEnv();
    const dir = `${Bun.env.RUNNER_TEMP ?? '/tmp'}/a5`;
    const short = `${dir}/${exe.split('/').pop()}`;

    await run(Bun.$`rm -rf ${dir} && mkdir -p ${dir}`, `mkdir ${dir}`);
    await copy(exe, short);
    await copyBinaries(binDir, dir);
    return inheritRun(getCommand(inner, short, args));
}
