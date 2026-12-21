import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { pack } from '../../publish/package/pack.ts';
import { getFileName } from './get-file-name.ts';
import { getOutcomes } from './get-outcomes.ts';
import { stageCd } from './stage-cd.ts';

describe('outcomes of the guest', () => {
    const min: string = 'Server 2016';
    const system: string =
        'brandnew-min system Windows Server 2016 Standard Evaluation 14393.693';
    const counts: Record<string, number> = { a: 7, ab: 7 };

    test('a target passes when all its test programs did', () => {
        const log: string = `${system}\r\nbrandnew-min a passed 7\r\nbrandnew-min ab passed 6\r\n`;

        expect(getOutcomes(log, counts, min)).toEqual({
            a: 'success',
            ab: 'failure',
        });
    });

    test('a target the guest did not get to has failed', () => {
        const log: string = `${system}\r\nbrandnew-min ab passed 7\r\n`;

        expect(getOutcomes(log, counts, min)).toEqual({
            a: 'failure',
            ab: 'success',
        });
        expect(getOutcomes('', counts, min).ab).toBe('failure');
    });

    test('another Windows than min will not do', () => {
        const log: string = `${system.replace('2016', '2019')}\r\nbrandnew-min a passed 7\r\n`;

        expect(getOutcomes(log, { a: 7 }, min)).toEqual({ a: 'failure' });
    });
});

test('the disk has the released programs beside the tests of each delivered target', async () => {
    await inTempDir(async (dir) => {
        const artifacts: string = `${dir}/artifacts`;
        const [whole, untested]: [string, string] = [
            'x86_64-pc-windows-gnu',
            'x86_64-pc-windows-gnullvm',
        ];

        for (const name of ['new', 'brandnew'])
            await Bun.write(`${dir}/bin/${name}.exe`, `released ${name}`);

        for (const triple of [whole, untested])
            await pack(
                triple,
                '1.2.3',
                `${dir}/bin`,
                `${artifacts}/archive-${triple}`,
                `${import.meta.dir}/../../../..`,
            );

        for (const name of ['cli-1', 'paths-2'])
            await Bun.write(`${artifacts}/tests-${whole}/${name}.exe`, name);

        for (const name of ['new', 'brandnew'])
            await Bun.write(
                `${artifacts}/tests-${whole}/${name}.exe`,
                `released ${name}`,
            );

        const counts: Record<string, number> = await stageCd(
            `${dir}/cd`,
            artifacts,
            '1.2.3',
            [whole, untested],
        );
        const files: string[] = await Array.fromAsync(
            new Bun.Glob('**/*').scan(`${dir}/cd`),
        );

        expect(counts).toEqual({ [whole]: 2 });
        expect(files.sort()).toEqual([
            'autounattend.xml',
            'run.ps1',
            ...['brandnew', 'cli-1', 'new', 'paths-2'].map(
                (name) => `t/${whole}/${name}.exe`,
            ),
        ]);
        expect(await Bun.file(`${dir}/cd/t/${whole}/new.exe`).text()).toBe(
            'released new',
        );

        await Bun.write(`${artifacts}/tests-${whole}/new.exe`, 'built again');
        await expect(
            stageCd(`${dir}/cd2`, artifacts, '1.2.3', [whole]),
        ).rejects.toThrow('new.exe of the archive is not the tested one');
    });
});

test('the name of a program is found in paths of Windows and Unix', () => {
    expect(getFileName('D:\\a\\target\\cli-1.exe')).toBe('cli-1.exe');
    expect(getFileName('/a/target/cli-1.exe')).toBe('cli-1.exe');
});
