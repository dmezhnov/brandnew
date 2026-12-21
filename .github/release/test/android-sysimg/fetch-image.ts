import { run } from '../../../../scripts/common/run.ts';

/** Downloads the archive of a system image and returns the path of its system.img. */
export async function fetchImage(url: string, work: string): Promise<string> {
    const zip: string = `${work}/image.zip`;

    await run(
        Bun.$`curl --proto =https --tlsv1.2 -fsSL --retry 10 --retry-all-errors -o ${zip} ${url}`,
        `download ${url}`,
    );

    const entry: string | undefined = (
        await run(Bun.$`unzip -Z1 ${zip}`, 'unzip -Z1')
    )
        .split('\n')
        .find((l) => l.endsWith('/system.img'));

    if (!entry) throw new Error(`${url} has no */system.img`);
    await run(
        Bun.$`unzip -q -o ${zip} ${entry} -d ${work}`,
        'unzip system.img',
    );
    return `${work}/${entry}`;
}
