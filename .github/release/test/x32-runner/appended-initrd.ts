import { FILES } from './files.ts';

/** The gzipped newc archive of FILES and more files in dir, owned by root. */
export async function appendedInitrd(
    dir: string,
    more: string[] = [],
): Promise<Uint8Array<ArrayBuffer>> {
    const p: Bun.Subprocess<
        Uint8Array<ArrayBuffer>,
        'pipe',
        'pipe'
    > = Bun.spawn(
        ['cpio', '--quiet', '--create', '--format=newc', '--owner=0:0'],
        {
            cwd: dir,
            stdin: new TextEncoder().encode(
                [...FILES, ...more].join('\n') + '\n',
            ),
            stdout: 'pipe',
            stderr: 'pipe',
        },
    );
    const [out, err, code]: [Uint8Array<ArrayBuffer>, string, number] =
        await Promise.all([
            new Response(p.stdout).bytes(),
            new Response(p.stderr).text(),
            p.exited,
        ]);

    if (code !== 0)
        throw new Error(`cpio failed (exit ${code}): ${err.trim()}`);

    return Bun.gzipSync(out, { level: 1 });
}
