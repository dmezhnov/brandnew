import { afterAll, beforeEach, describe, expect, test } from 'bun:test';
import { download } from './download.ts';
import { getSources } from './get-sources.ts';

describe('sources of a download', () => {
    const requests: string[] = [];
    const server: Bun.Server<undefined> = Bun.serve({
        port: 0,
        fetch: (r) => {
            const path: string = new URL(r.url).pathname;

            requests.push(path);

            if (path === '/down') return new Response('', { status: 503 });
            else if (path === '/other') return new Response('a page');
            else return new Response('set');
        },
    });
    const sha256: string = new Bun.CryptoHasher('sha256')
        .update('set')
        .digest('hex');
    const get: (...paths: string[]) => Promise<string> = async (...paths) => {
        const urls: string[] = paths.map((p) => new URL(p, server.url).href);
        const data: ArrayBuffer = await download(
            urls[0] ?? '',
            'sha256',
            sha256,
            1,
            urls,
        );

        return new TextDecoder().decode(data);
    };

    beforeEach(() => {
        requests.length = 0;
    });
    afterAll(() => server.stop(true));

    test('a mirror is not asked while the server works', async () => {
        expect(await get('/file', '/mirror')).toBe('set');
        expect(requests).toEqual(['/file']);
    });

    test('a mirror stands in at once for a server that fails or has another file', async () => {
        expect(await get('/down', '/other', '/mirror')).toBe('set');
        expect(requests).toEqual(['/down', '/other', '/mirror']);
    });

    test('all are asked again when one failed and none has the file', async () => {
        await expect(get('/down', '/other')).rejects.toThrow('HTTP 503');
        expect(requests).toHaveLength(8);
    });

    test('another file everywhere is final', async () => {
        await expect(get('/other', '/other')).rejects.toThrow('expected');
        expect(requests).toHaveLength(2);
    });

    test('a server that does not answer is a failure too', async () => {
        const dead: string = 'http://127.0.0.1:1/file';
        const data: ArrayBuffer = await download(dead, 'sha256', sha256, 1, [
            dead,
            new URL('/mirror', server.url).href,
        ]);

        expect(data.byteLength).toBe(3);
    });
});

test('the mirrors of a server keep the path of the file', () => {
    const path: string = 'NetBSD-11.1/evbarm-earmv7hf/binary/sets/base.tgz';

    expect(getSources(`https://cdn.netbsd.org/pub/NetBSD/${path}`)).toEqual([
        `https://cdn.netbsd.org/pub/NetBSD/${path}`,
        `https://ftp.fau.de/netbsd/${path}`,
        `https://ftp.jaist.ac.jp/pub/NetBSD/${path}`,
    ]);
    expect(getSources('https://x/a')).toEqual(['https://x/a']);
});
