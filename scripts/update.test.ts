import { describe, expect, test } from 'bun:test';
import { inTempDir } from './common/in-temp-dir.ts';
import { applyUpdates } from './update/apply-updates.ts';
import { getBunNote } from './update/get-bun-note.ts';
import { getLine } from './update/get-line.ts';
import { getNewSums } from './update/get-new-sums.ts';
import { getNewText } from './update/get-new-text.ts';
import { readReport } from './update/read-report.ts';
import type { ReportDep } from './update/report-dep.ts';
import type { ReportFile } from './update/report-file.ts';
import type { Report } from './update/report.ts';
import { getUpdate } from './update/testing/get-update.ts';
import type { Update } from './update/update.ts';

describe('the hashes of the files of NetBSD', () => {
    const [stale, fresh]: [string, string] = ['1'.repeat(128), '2'.repeat(128)];
    const dir: string = 'https://cdn.netbsd.org/pub/NetBSD/NetBSD-11.2/a/sets/';
    const text: (sum: string) => string = (sum: string) =>
        `[target.sysroot_image]\nurl = "https://x/b.tgz"\nsha512 = "${stale}"\n[target.vm_root]\nurl = "${dir}base.tgz"\nsha512 = "${sum}"\n`;

    test('only they change, to what lies beside the file', async () => {
        const read: (url: string) => Promise<string> = (url: string) =>
            Promise.resolve(
                url === `${dir}SHA512`
                    ? `SHA512 (xbase.tgz) = ${stale}\nSHA512 (base.tgz) = ${fresh}\n`
                    : '',
            );

        expect(await getNewSums(text(stale), read)).toBe(text(fresh));
    });

    test('a missing hash is an error', async () => {
        await expect(
            getNewSums(text(stale), () => Promise.resolve('')),
        ).rejects.toThrow('has no hash of base.tgz');
    });
});

describe('writing an update of Renovate', () => {
    test.each([
        ['m.toml', '# a 1.0.1\n[t]\nb = "1.0.1"\na = "<>"\nc = "1.0.15"\n'],
        ['m.toml', '# a 1.0.1\n[t.b]\nx = "1.0.1"\n[t.a]\nversion = "<>"\n'],
        ['m.toml', '[t]\ntools = { b = "1.0.1", "a" = "<>" }\n'],
        ['m.json', '{"b":"1.0.1","a":"<>"}'],
        ['m.json', '{"b":"1.0.1","manager":"a@<>"}'],
        ['m.yml', 'uses: x@v1 # 1.0.1\nwith:\n    version: <>\n'],
    ])('in %s only the value of the dependency changes', (file, text) => {
        expect(getNewText(text.replace('<>', '1.0.1'), getUpdate(file))).toBe(
            text.replace('<>', '1.0.2'),
        );
    });

    test('of two sections the one of the dependency is meant', () => {
        const text: string = '[x]\na = "1.0.1"\n[y]\na = "1.0.1"\n';

        expect(getNewText(text, getUpdate('m.toml', { depType: 'y' }))).toBe(
            '[x]\na = "1.0.1"\n[y]\na = "1.0.2"\n',
        );
        expect(() => getNewText(text, getUpdate('m.toml'))).toThrow('2 places');
    });

    test('a version and its digest change together, everywhere', () => {
        const old: string = 'a@11 # 1.0.1';
        const fields: {
            replaceString: string;
            currentDigest: string;
            newDigest: string;
        } = {
            replaceString: old,
            currentDigest: '11',
            newDigest: '1.0.1',
        };

        expect(
            getNewText(`${old}\nb@11\n${old}\n`, getUpdate('m.yml', fields)),
        ).toBe('a@1.0.1 # 1.0.2\nb@11\na@1.0.1 # 1.0.2\n');
    });

    test('a digest changes alone', () => {
        const update: Update = {
            packageFile: 'm.toml',
            depName: 'a',
            currentValue: '1.0.1',
            replaceString: 'a:1.0.1@11',
            currentDigest: '11',
            newDigest: '22',
        };

        expect(getNewText('a:1.0.1@11', update)).toBe('a:1.0.1@22');
        expect(getLine(update)).toBe('m.toml: a:1.0.1 11 -> 22');
    });

    // Renovate gives the hash of every new npm package; it belongs to the lock file.
    test('a digest the file does not hold is left out', () => {
        const update: Update = getUpdate('m.json', { newDigest: 'sha512-22' });
        const marked: Update = { ...update, replaceString: 'a 1.0.1' };

        expect(getNewText('{"a":"1.0.1"}', update)).toBe('{"a":"1.0.2"}');
        expect(getNewText('a 1.0.1\n', marked)).toBe('a 1.0.2\n');
        expect(getLine(update)).toBe('m.json: a 1.0.1 -> 1.0.2');
    });

    test('an update without a place is an error', () => {
        const lost: Update = getUpdate('m.toml', { replaceString: 'a 1.0.1' });

        expect(() => getNewText('b = "1"', lost)).toThrow('no place for a');
        expect(() => getNewText('b = "1"', getUpdate('m.toml'))).toThrow(
            '0 places for a',
        );
        expect(() =>
            getNewText('a = "1"', getUpdate('m.toml', { newValue: '1.0.1' })),
        ).toThrow('no new version of a');
    });
});

describe('writing all updates', () => {
    const updates: Update[] = [
        getUpdate('m.toml'),
        getUpdate('m.toml', { depName: 'b' }),
        getUpdate('n.json'),
    ];
    const old: string[] = [
        'a = "1.0.1"\nb = "1.0.1"\n',
        '{"a":"1.0.1"}',
        'old lock',
    ];

    test('several of one file add up', async () => {
        await inTempDir(async (dir) => {
            const seen: string[] = [];

            await Bun.write(`${dir}/m.toml`, old[0] ?? '');
            await Bun.write(`${dir}/n.json`, old[1] ?? '');
            await applyUpdates(dir, updates, async (_, changed) => {
                await Promise.resolve(seen.push(...changed));
            });
            expect(seen).toEqual(['m.toml', 'n.json']);
            expect(await Bun.file(`${dir}/m.toml`).text()).toBe(
                'a = "1.0.2"\nb = "1.0.2"\n',
            );
            expect(await Bun.file(`${dir}/n.json`).text()).toBe(
                '{"a":"1.0.2"}',
            );
        });
    });

    test.each(['a lock file', 'an update'])(
        'a failure of %s leaves every file as it was',
        async (failure) => {
            await inTempDir(async (dir) => {
                const names: string[] = ['m.toml', 'n.json', 'bun.lock'];
                const lost: Update = getUpdate('n.json', { currentValue: '9' });
                const more: Update[] = failure === 'an update' ? [lost] : [];

                for (const [i, name] of names.entries())
                    await Bun.write(`${dir}/${name}`, old[i] ?? '');

                await expect(
                    applyUpdates(dir, [...updates, ...more], async () => {
                        await Bun.write(`${dir}/bun.lock`, 'half');
                        throw new Error('no network');
                    }),
                ).rejects.toThrow(more.length ? '0 places' : 'no network');

                for (const [i, name] of names.entries())
                    expect(await Bun.file(`${dir}/${name}`).text()).toBe(
                        old[i] ?? '',
                    );
            });
        },
    );
});

describe('the note about Bun', () => {
    const range: string = '^24.22.3 || ^26.13.1';

    test.each(['26.13.1', '26.20.0', '24.22.3'])('%s is enough', (version) => {
        expect(getBunNote(version, range)).toContain(version);
    });

    test.each(['26.12.1', '24.22.2', '27.0.0'])('%s is not', (version) => {
        expect(getBunNote(version, range)).toBe('');
    });
});

describe('the report of Renovate', () => {
    const updates: { newValue: string }[] = [
        { newValue: '1.0.2' },
        { newValue: '2.0.0' },
    ];
    const deps: {
        depName: string;
        currentValue: string;
        updates: { newValue: string }[];
    }[] = [
        { depName: 'a', currentValue: '1.0.1', updates },
        { depName: 'b', currentValue: '1.0.1', updates: [] },
    ];
    const report: Report = {
        repositories: {
            local: { packageFiles: { npm: [{ packageFile: 'm.json', deps }] } },
        },
    };

    test('the newest version of each dependency is taken', () => {
        const update: Update = getUpdate('m.json', { newValue: '2.0.0' });

        expect(readReport(report)).toEqual([update]);
        expect(readReport(report, 'a')).toEqual([update]);
        expect(readReport(report, 'b')).toEqual([]);
    });

    test('a dependency that was not found is an error', () => {
        const warnings: { message: string }[] = [
            { message: 'Failed to look up b' },
        ];
        const lost: ReportDep = { depName: 'b', updates: [], warnings };
        const files: ReportFile[] = [
            { packageFile: 'm.json', deps: [...deps, lost] },
        ];
        const local: Report['repositories'][string] = {
            packageFiles: { npm: files },
        };

        expect(() => readReport({ repositories: { local } })).toThrow(
            'Failed to look up b',
        );
        expect(readReport({ repositories: { local } }, 'a')).toHaveLength(1);
    });

    test('an unknown name or an empty report is an error', () => {
        expect(() => readReport(report, 'c')).toThrow('no dependency c');
        expect(() => readReport({ repositories: {} })).toThrow(
            'found no dependencies',
        );
    });
});
