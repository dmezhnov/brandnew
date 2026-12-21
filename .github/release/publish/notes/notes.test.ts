import { describe, expect, test } from 'bun:test';
import type { Config } from '../../plan/config/config.ts';
import { readConfig } from '../../plan/config/read-config.ts';
import { families } from '../../plan/testing/families.ts';
import { getTarget } from '../../plan/testing/get-target.ts';
import { getArchiveName } from '../package/get-archive-name.ts';
import { CHANGELOG_PATH } from './changelog-path.ts';
import { getChanges } from './get-changes.ts';
import { getDownloads } from './get-downloads.ts';
import { getSystemTable } from './get-system-table.ts';

describe('downloads in the text of a release', () => {
    test('every archive is linked exactly once', async () => {
        const config: Config = await readConfig();
        const triples: string[] = config.target.map((t) => t.triple);
        const text: string = getDownloads(
            config,
            triples,
            '1.2.3',
            'https://x',
        );
        const links: string[] = [...text.matchAll(/\]\(https:\/\/x\/(.+?)\)/g)]
            .map((match) => match[1] ?? '')
            .sort();

        expect(links).toEqual(
            [
                ...triples.map((t) => getArchiveName(t, '1.2.3').file),
                'SHA256SUMS',
            ].sort(),
        );
    });

    test('a target that is left out has no link, a system without archives no table', () => {
        const config: Config = {
            family: {
                ...families,
                macos: { ...families.macos, is_common: true },
            },
            target: [
                getTarget('macos', { triple: 'aarch64-apple-darwin' }),
                getTarget('macos', { triple: 'x86_64-apple-darwin' }),
                getTarget('bsd', { triple: 'x86_64-unknown-netbsd' }),
            ],
        };

        expect(
            getDownloads(config, ['x86_64-apple-darwin'], '1.0.0', 'u'),
        ).toBe(
            '## Download\n\n### macOS\n\n' +
                '| Architecture | Archive |\n| --- | --- |\n' +
                '| x86_64 | [.tar.gz](u/brandnew-x86_64-apple-darwin-v1.0.0.tar.gz) |\n\n' +
                'Checksums are in [SHA256SUMS](u/SHA256SUMS).\n',
        );
        expect(() => getDownloads(config, ['new'], '1.0.0', 'u')).toThrow(
            'unknown: new',
        );
    });

    test('systems that are not common are folded and named', () => {
        const config: Config = {
            family: {
                ...families,
                macos: { ...families.macos, is_common: true },
            },
            target: [
                getTarget('bsd', { triple: 'x86_64-unknown-netbsd' }),
                getTarget('macos', { triple: 'x86_64-apple-darwin' }),
                getTarget('android', { triple: 'x86_64-linux-android' }),
            ],
        };
        const text: string = getDownloads(
            config,
            config.target.map((t) => t.triple),
            '1.0.0',
            'u',
        );
        const [open, folded]: string[] = text.split('<details>');

        expect(open).toContain('### macOS');
        expect(folded).toContain(
            '<summary>Android, BSD</summary>\n\n### Android',
        );
        expect(folded).toContain('### BSD');
    });

    test('a row is an architecture, a column a C library; common ones come first', () => {
        expect(
            getSystemTable(
                [
                    'arm-unknown-linux-gnueabi',
                    'arm-unknown-linux-musleabihf',
                    'x86_64-unknown-linux-musl',
                    'x86_64-unknown-linux-gnux32',
                    'x86_64-unknown-linux-gnu',
                ],
                '1',
                'u',
            ).replace(/\[\.tar\.gz\]\(u\/brandnew-(.+?)-v1\.tar\.gz\)/g, '$1'),
        ).toBe(
            '| Architecture | glibc | musl (static) |\n| --- | --- | --- |\n' +
                '| x86_64 | x86_64-unknown-linux-gnu | x86_64-unknown-linux-musl |\n' +
                '| x86_64 (x32) | x86_64-unknown-linux-gnux32 | - |\n' +
                '| arm | arm-unknown-linux-gnueabi | - |\n' +
                '| arm (hard float) | - | arm-unknown-linux-musleabihf |\n',
        );
    });

    test('two archives for one cell are an error', () => {
        expect(() =>
            getSystemTable(['a-b-netbsd', 'a-c-netbsd'], '1', 'u'),
        ).toThrow('a-c-netbsd: a, Archive is taken');
    });
});

describe('changes in the text of a release', () => {
    const example: string =
        '# Changelog\n\n## 0.2.10\n\n- ten\n\n## 0.2.1 - 2027-01-02\r\n\r\n### Added\n\n- one\n\n## 0.2.0\n\n## 0.1.1\n- last';

    test.each([
        ['0.2.10', '- ten'],
        ['0.2.1', '### Added\n\n- one'],
        ['0.1.1', '- last'],
        ['0.1.0', ''],
    ])('%s has its own section', (version, changes) => {
        expect(getChanges(example, version)).toBe(changes);
    });

    test.each(['0.2.0', '0.3.0', '0.2'])(
        'without changes %s is an error',
        (version) => {
            expect(() => getChanges(example, version)).toThrow(
                `no changes under "## ${version}"`,
            );
        },
    );

    test('the version of Cargo.toml has what a release needs', async () => {
        const manifest: string = await Bun.file('Cargo.toml').text();
        const { package: found } = Bun.TOML.parse(manifest) as {
            package: { version: string };
        };

        const changelog: string = await Bun.file(CHANGELOG_PATH).text();

        expect(() => getChanges(changelog, found.version)).not.toThrow();
    });
});
