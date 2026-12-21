import { run } from '../../../../scripts/common/run.ts';
import { getArchiveName } from '../../publish/package/get-archive-name.ts';
import { checkSamePrograms } from '../common/check-same-programs.ts';
import { getFileName } from './get-file-name.ts';
import { WINDOWS_BINARIES } from './windows-binaries.ts';

/**
 * Lays out the disk of the guest: the answers for the installer, run.ps1 and in t/<triple>
 * the test programs with new and brandnew of the release archive, which must be the tested
 * ones. Returns the number of test programs of every target that delivered both.
 */
export async function stageCd(
    cd: string,
    artifacts: string,
    version: string,
    triples: string[],
): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};

    for (const file of ['autounattend.xml', 'run.ps1'])
        await Bun.write(
            `${cd}/${file}`,
            Bun.file(`${import.meta.dir}/${file}`),
        );

    for (const triple of triples) {
        const to: string = `${cd}/t/${triple}`;
        const archive: string = `${artifacts}/archive-${triple}/${getArchiveName(triple, version).file}`;
        const files: string[] = await Array.fromAsync(
            new Bun.Glob(`tests-${triple}/*.exe`).scan(artifacts),
        );
        const tests: string[] = files.filter(
            (file) => !WINDOWS_BINARIES.includes(getFileName(file)),
        );

        if (!tests.length || !(await Bun.file(archive).exists())) continue;

        for (const test of tests)
            await Bun.write(
                `${to}/${test.split('/').pop()}`,
                Bun.file(`${artifacts}/${test}`),
            );

        await run(
            Bun.$`unzip -q -j ${archive} ${'*/new.exe'} ${'*/brandnew.exe'} -d ${to}`,
            'unzip',
        );
        await checkSamePrograms(
            `${artifacts}/tests-${triple}`,
            to,
            WINDOWS_BINARIES,
        );
        counts[triple] = tests.length;
    }

    return counts;
}
