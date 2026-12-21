import { describe, expect, test } from 'bun:test';
import type { Config } from '../config/config.ts';
import type { Family } from '../config/family.ts';
import { readConfig } from '../config/read-config.ts';
import { families } from '../testing/families.ts';
import { getTarget } from '../testing/get-target.ts';
import { getRows } from './get-rows.ts';
import { getTable } from './get-table.ts';
import { putSystems } from './put-systems.ts';
import { README_PATH } from './readme-path.ts';
import type { Row } from './row.ts';

describe('table of the systems in README', () => {
    test('README has it as targets.toml says; if not: mise run readme-systems', async () => {
        const { target, family }: Config = await readConfig();
        const readme: string = await Bun.file(README_PATH).text();

        expect(putSystems(readme, target, family)).toBe(readme);
    });

    test('every target is in exactly one row of its system', async () => {
        const { target, family }: Config = await readConfig();
        const rows: Row[] = getRows(target, family);
        const lost: string[] = target
            .filter((t) => {
                const parts: string[] = t.triple.split('-');
                const names: string[] = [
                    `${parts[0]}`,
                    `${parts[0]}-${parts.at(-1)}`,
                ];
                const found: Row[] = rows.filter(
                    (r) =>
                        r.system.startsWith(`${family[t.family]?.name}`) &&
                        r.system.endsWith('(glibc)') ===
                            /-linux-gnu/.test(t.triple) &&
                        r.archs.some((arch) => names.includes(arch)),
                );

                return found.length !== 1;
            })
            .map((t) => t.triple);

        expect(target.length).toBeGreaterThan(0);
        expect(lost).toEqual([]);
    });

    test('older versions come first, an architecture is named once', () => {
        expect(
            getRows(
                [
                    getTarget('bsd', { triple: 'b-x-netbsd', min: '10.0' }),
                    getTarget('bsd', { triple: 'c-x-netbsd', min: '9.0' }),
                    getTarget('bsd', { triple: 'a-x-netbsd', min: '10.0' }),
                    getTarget('bsd', { triple: 'a-x-netbsd-abi', min: '10.0' }),
                ],
                families,
            ),
        ).toEqual([
            { system: 'BSD', oldest: '9.0', newest: '11.1', archs: ['c'] },
            {
                system: 'BSD',
                oldest: '10.0',
                newest: '11.1',
                archs: ['a', 'b'],
            },
        ]);
    });

    test('an architecture with different versions is told apart by the end of the triple', () => {
        expect(
            getRows(
                [
                    getTarget('linux', {
                        triple: 'arm-x-linux-gnueabi',
                        min: 'glibc 2.27',
                        max: 'glibc 2.40',
                    }),
                    getTarget('linux', {
                        triple: 'arm-x-linux-gnueabihf',
                        min: 'glibc 2.17',
                    }),
                    getTarget('linux', {
                        triple: 'arm-x-linux-musleabi',
                        min: 'static',
                    }),
                ],
                {
                    ...families,
                    linux: { ...families.linux, max: 'glibc 2.43' },
                },
            ),
        ).toEqual([
            {
                system: 'Linux (glibc)',
                oldest: '2.17',
                newest: '2.43',
                archs: ['arm-gnueabihf'],
            },
            {
                system: 'Linux (glibc)',
                oldest: '2.27',
                newest: '2.40',
                archs: ['arm-gnueabi'],
            },
            {
                system: 'Linux (musl)',
                oldest: '-',
                newest: '-',
                archs: ['arm'],
            },
        ]);
    });

    test('the oldest version has its name of the family; the newest is max of the target or its family, else the release of the guest', () => {
        const windows: Family = {
            ...families.windows,
            min: 'Server 2016',
            min_name: 'Server 2016 (10)',
            max: 'Server 2025',
        };
        const rows: Row[] = getRows(
            [
                getTarget('windows', {
                    triple: 'arm-x',
                    min: 'max',
                    max: '11',
                }),
                getTarget('windows', { triple: 'x86-x', min: undefined }),
                getTarget('windows', { triple: 'old-x', min: '7' }),
                getTarget('bsd', { min: 'max' }),
            ],
            { ...families, windows },
        );

        expect(
            rows.map((r) => `${r.system} ${r.oldest} - ${r.newest}`),
        ).toEqual([
            'Windows 7 - Server 2025',
            'Windows 11 - 11',
            'Windows Server 2016 (10) - Server 2025',
            'BSD 11.1 - 11.1',
        ]);
    });

    test('a system without a newest version is an error', () => {
        expect(() =>
            getRows([getTarget('android', { min: '5.0' })], families),
        ).toThrow('a: needs max');
    });

    test('max in a family with a vm is an error', () => {
        expect(() =>
            getRows([getTarget('bsd', { min: '10.0', max: '11' })], families),
        ).toThrow('a: max set, but its family has a vm');
    });

    test('the columns are aligned', () => {
        expect(
            getTable([
                { system: 'A', oldest: '1', newest: '2', archs: ['x', 'y'] },
            ]),
        ).toBe(
            '| System | Architectures | Oldest tested | Newest tested |\n' +
                '| ------ | ------------- | ------------- | ------------- |\n' +
                '| A      | x, y          | 1             | 2             |\n',
        );
    });

    test('a system with one tested version has a dash for the oldest', () => {
        const table: string = getTable([
            { system: 'A', oldest: '8.0', newest: '8.0', archs: ['x'] },
        ]);

        expect(table).toContain(
            '| A      | x             | -             | 8.0           |',
        );
    });

    test('a README without the marks is an error', () => {
        expect(() => putSystems('# x\n', [], families)).toThrow(
            '0 places "systems"',
        );
    });
});
