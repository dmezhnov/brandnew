import { inTempDir } from '../../../scripts/common/in-temp-dir.ts';
import { run } from '../../../scripts/common/run.ts';

/** Unpacks the files of a Debian package into root. */
export async function unpackDeb(deb: ArrayBuffer, root: string): Promise<void> {
    await inTempDir(async (dir) => {
        await Bun.write(`${dir}/x.deb`, deb);
        await run(Bun.$`ar x x.deb`.cwd(dir), 'ar x');

        const [data]: string[] = [...new Bun.Glob('data.tar*').scanSync(dir)];

        if (!data) throw new Error('the package has no data.tar');
        await run(Bun.$`tar -xf ${dir}/${data} -C ${root}`, `tar ${data}`);
    });
}
