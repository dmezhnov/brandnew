import type { OfflineRun } from './offline-run.ts';

/** Runs the script where aria2c fails; returns its exit code, output and step outputs. */
export async function runOffline(
    dir: string,
    out: string,
): Promise<OfflineRun> {
    await Bun.write(`${dir}/bin/aria2c`, '#!/bin/sh\nexit 2\n');
    await Bun.$`chmod +x ${dir}/bin/aria2c`;
    await Bun.write(`${dir}/outputs`, '');

    const r: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync(
        [
            process.execPath,
            `${import.meta.dir}/../freebsd-sysroot.bun.ts`,
            'https://x/disk.img.xz',
            '0',
            out,
        ],
        {
            env: {
                ...Bun.env,
                PATH: `${dir}/bin:${Bun.env.PATH}`,
                GITHUB_OUTPUT: `${dir}/outputs`,
            },
            stdout: 'pipe',
            stderr: 'pipe',
        },
    );

    return {
        code: r.exitCode ?? -1,
        text: `${r.stdout.toString()}${r.stderr.toString()}`,
        outputs: await Bun.file(`${dir}/outputs`).text(),
    };
}
