import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { run } from '../../../../scripts/common/run.ts';
import { runPackedThrough } from '../../common/run-packed-through.ts';
import { unpackTests } from './unpack-tests.ts';

describe('packed tests', () => {
    test('run through the script with the programs of the archive; a failure is the exit code', async () => {
        await inTempDir(async (dir) => {
            for (const [name, text] of [
                ['t0-good', ''],
                ['t1-bad', ''],
                ['new', 'of the archive'],
                ['brandnew', 'of the archive'],
                ['run_as', ''],
            ])
                await Bun.write(`${dir}/share/${name}`, `${text}`);

            for (const name of ['new', 'brandnew'])
                await Bun.write(`${dir}/out/v1/${name}`, 'of the archive');

            // Notes each program it starts, and what stands beside it.
            await Bun.write(
                `${dir}/script.ts`,
                `const [mode, exe] = Bun.argv.slice(2);
                const bin = Bun.env.BRANDNEW_BIN_DIR;
                const log = Bun.file('${dir}/log');
                const old = (await log.exists()) ? await log.text() : '';
                const as = await Bun.file(bin + '/examples/run_as').exists();
                await Bun.write(log, old + [mode, exe.split('/').pop(), await Bun.file(bin + '/new').text(), as, Bun.env.BRANDNEW_INNER_RUNNER].join(' ') + '\\n');
                process.exit(exe.endsWith('bad') ? 1 : 0);`,
            );

            const pack: (names: string[]) => Promise<void> = async (
                names: string[],
            ): Promise<void> => {
                await Bun.write(
                    `${dir}/share/names.json`,
                    JSON.stringify(names),
                );
                await run(
                    Bun.$`tar -czf ${dir}/tests.tar.gz -C ${dir}/share .`,
                    'tar',
                );
            };
            const start: () => Promise<number> = (): Promise<number> =>
                runPackedThrough(
                    'a-b',
                    `${dir}/script.ts`,
                    `${dir}/tests.tar.gz`,
                    `${dir}/v1.tar.gz`,
                );

            await run(Bun.$`tar -czf ${dir}/v1.tar.gz -C ${dir}/out v1`, 'tar');
            Bun.env.CARGO_TARGET_A_B_RUNNER = 'qemu-a';
            await pack(['t1-bad', 't0-good']);
            expect(await start()).toBe(1);
            expect(await Bun.file(`${dir}/log`).text()).toBe(
                'exec t1-bad of the archive true qemu-a\n' +
                    'exec t0-good of the archive true qemu-a\n',
            );

            await pack(['t0-good']);
            expect(await start()).toBe(0);

            await Bun.write(`${dir}/share/brandnew`, 'built again');
            await pack(['t0-good']);
            await expect(start()).rejects.toThrow(
                'brandnew of the archive is not the tested one',
            );
            await Bun.write(`${dir}/share/brandnew`, 'of the archive');

            await pack([]);
            expect(await start()).toBe(1);
            delete Bun.env.CARGO_TARGET_A_B_RUNNER;
        });
    });

    test('an archive without the programs is an error', async () => {
        await inTempDir(async (dir) => {
            await Bun.write(`${dir}/empty/x`, '');
            await run(Bun.$`tar -czf ${dir}/x.tar.gz -C ${dir}/empty .`, 'tar');
            await expect(
                unpackTests(`${dir}/x.tar.gz`, `${dir}/x.tar.gz`, `${dir}/t`),
            ).rejects.toThrow('mv');
        });
    });
});
