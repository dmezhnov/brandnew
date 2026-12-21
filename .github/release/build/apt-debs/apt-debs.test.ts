import { describe, expect, test } from 'bun:test';
import { getCacheKey } from './get-cache-key.ts';
import { getInstallArgs } from './get-install-args.ts';
import { getPackageNames } from './get-package-names.ts';
import { retry } from './retry.ts';
import { getLine } from './testing/get-line.ts';

describe('getPackageNames', () => {
    test('splits on any white space', () => {
        expect(getPackageNames(' clang lld\n  g++-14\n')).toEqual([
            'clang',
            'lld',
            'g++-14',
        ]);
    });
    test('rejects nothing and options', () => {
        expect(() => getPackageNames(' \n')).toThrow('empty');
        expect(() => getPackageNames('clang --force-yes')).toThrow(
            '--force-yes',
        );
    });
});

describe('getCacheKey', () => {
    const a: string = getLine('m1', 'a_1_amd64.deb');
    const b: string = getLine('m1', 'b_1_amd64.deb');

    test('depends on neither the mirror nor the order', () => {
        const other: string = [
            getLine('m2', 'b_1_amd64.deb'),
            getLine('m2', 'a_1_amd64.deb'),
        ].join('\n');

        expect(getCacheKey(`${a}\n${b}\n`)).toBe(getCacheKey(other));
    });
    test('changes with a version, a hash and the set of files', () => {
        const keys: string[] = [
            a,
            getLine('m1', 'a_2_amd64.deb'),
            getLine('m1', 'a_1_amd64.deb', 'SHA512:cd'),
            `${a}\n${b}`,
        ].map(getCacheKey);

        expect(new Set(keys).size).toBe(4);
        for (const k of keys) expect(k).toMatch(/^apt-[0-9a-f]{64}$/);
    });
    test('is empty when apt has nothing to download', () => {
        expect(getCacheKey('Reading package lists...\n')).toBe('');
    });
});

describe('retry', () => {
    test('stops at the first success', async () => {
        const seen: number[] = [];
        const code: number = await retry(5, async (i) => {
            seen.push(i);
            return i === 3 ? 0 : 124;
        });

        expect(code).toBe(0);
        expect(seen).toEqual([1, 2, 3]);
    });
    test('gives up with the last exit code', async () => {
        let n: number = 0;

        expect(await retry(3, async () => 100 + ++n)).toBe(103);
        expect(n).toBe(3);
    });
});

test('getInstallArgs takes the files from the given directory', () => {
    const args: string[] = getInstallArgs('/d', ['clang'], '--no-download');

    expect(args).toContain('Dir::Cache::archives=/d');
    expect(args.slice(-2)).toEqual(['--no-download', 'clang']);
});
