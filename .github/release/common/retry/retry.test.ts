import { describe, expect, test } from 'bun:test';
import { download } from '../download.ts';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { retry } from './retry.ts';

describe('retry', () => {
    test('stops at the first success', async () => {
        let n: number = 0;
        const work: () => Promise<number> = async () => {
            if (++n < 3) throw new Error(`no ${n}`);
            return n;
        };

        expect(await retry(work, 4, 1)).toBe(3);
    });

    test('gives up with the last failure', async () => {
        let n: number = 0;
        const work: () => Promise<never> = async () => {
            throw new Error(`no ${++n}`);
        };

        await expect(retry(work, 3, 1)).rejects.toThrow('no 3');
        expect(n).toBe(3);
    });
});

test('a download survives an error of the server, a wrong hash is final', async () => {
    let requests: number = 0;
    const server: Bun.Server<undefined> = Bun.serve({
        port: 0,
        fetch: () =>
            new Response('set', { status: ++requests % 2 ? 504 : 200 }),
    });
    const sha256: string = new Bun.CryptoHasher('sha256')
        .update('set')
        .digest('hex');

    try {
        const data: ArrayBuffer = await download(
            server.url.href,
            'sha256',
            sha256,
            1,
        );

        expect(new TextDecoder().decode(data)).toBe('set');
        await expect(
            download(server.url.href, 'sha256', '00', 1),
        ).rejects.toThrow('expected 00');
        expect(requests).toBe(4);
    } finally {
        await server.stop(true);
    }
});

test('a function of the shell runs again until it succeeds', async () => {
    await inTempDir(async (dir) => {
        const script: string = `
            fetch() { echo x >> "$DIR/runs"; false | cat; test "$(wc -l < "$DIR/runs")" = 3; }
            export -f fetch
            bun ${import.meta.dir}/retry-command.bun.ts bash -c fetch`;
        const r: Bun.$.ShellOutput = await Bun.$`bash -euc ${script}`
            .env({ ...Bun.env, DIR: dir, RETRY_PAUSE: '1' })
            .quiet()
            .nothrow();

        expect(r.stderr.toString()).toContain('bash exited 1; again in 1 ms');
        expect(r.exitCode).toBe(0);
        expect(await Bun.file(`${dir}/runs`).text()).toBe('x\nx\nx\n');
    });
});
