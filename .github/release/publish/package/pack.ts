import { run } from '../../../../scripts/common/run.ts';
import { getArchiveName } from './get-archive-name.ts';
import { stageFiles } from './stage-files.ts';
import { writeZip } from './zip/write-zip.ts';

/**
 * Packs the binaries and docs of one target into its release archive; returns the
 * archive's path.
 */
export async function pack(
    triple: string,
    version: string,
    binDir: string,
    outDir: string,
    docsDir: string,
): Promise<string> {
    if (!/^\d+\.\d+\.\d+$/.test(version))
        throw new Error(`version must look like 0.1.0, got "${version}"`);

    const { dir, file }: { dir: string; file: string } = getArchiveName(
        triple,
        version,
    );
    const stage: string = `${outDir}/.stage-${triple}`;
    const out: string = `${outDir}/${file}`;

    await run(Bun.$`rm -rf ${stage}`, 'clean stage');
    await stageFiles(`${stage}/${dir}`, binDir, docsDir);

    // zip is written here: which tar a runner has (GNU tar in Git Bash and on
    // Ubuntu, bsdtar elsewhere) decides whether it can write zip at all.
    if (file.endsWith('.zip')) await writeZip(out, stage, dir);
    else await run(Bun.$`tar -c -z -f ${out} -C ${stage} ${dir}`, 'tar (gz)');

    await run(Bun.$`rm -rf ${stage}`, 'clean stage');
    return out;
}
