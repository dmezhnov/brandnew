import type { Formatter } from './formatter.ts';

/** Runs a formatter in dir on one of its files. */
export async function runFormatter(
    { name, run, stdin, success_codes }: Formatter,
    dir: string,
    path: string,
): Promise<void> {
    const file: Bun.BunFile = Bun.file(`${dir}/${path}`);
    const command: string[] = run
        .split(' ')
        .map((part) =>
            part
                .replace('${workspace}', `${import.meta.dir}/../../..`)
                .replace('${target}', path),
        );
    const r: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync(command, {
        cwd: dir,
        stdin: stdin ? file : 'ignore',
    });

    if (r.exitCode === null || !success_codes.includes(r.exitCode))
        throw new Error(
            `${name} failed (exit ${r.exitCode}): ${r.stderr.toString().trim()}`,
        );

    if (stdin) await Bun.write(file, r.stdout);
}
