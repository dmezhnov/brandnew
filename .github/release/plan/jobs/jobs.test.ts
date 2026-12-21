import { describe, expect, test } from 'bun:test';
import type { Config } from '../config/config.ts';
import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { readConfig } from '../config/read-config.ts';
import { families } from '../testing/families.ts';
import { getTarget } from '../testing/get-target.ts';
import { lib } from '../testing/lib.ts';
import { getFamilyJobs } from './get-family-jobs.ts';
import { getSummary } from './get-summary.ts';
import { putJobs } from './put-jobs.ts';
import { getWorkflow } from './testing/get-workflow.ts';
import { samples } from './testing/samples.ts';
import { WORKFLOW_PATH } from './workflow-path.ts';

describe('jobs of the targets', () => {
    test('publish.yml has them all; if not: mise run target-jobs', async () => {
        const { target, family }: Config = await readConfig();
        const workflow: string = await Bun.file(WORKFLOW_PATH).text();

        expect(putJobs(workflow, target, family)).toBe(workflow);

        const { jobs } = Bun.YAML.parse(workflow) as {
            jobs: Record<string, { uses?: string; needs?: string[] }>;
        };
        const active: Target[] = target.filter(
            (t) => !family[t.family]?.paused,
        );
        const names: string[] = Object.keys(family).filter((name) =>
            active.some((t) => t.family === name),
        );

        expect(jobs.release?.needs).toEqual(['test', ...names]);

        // Every target is in the summary of its family and in no other.
        for (const { triple, family: name } of active)
            expect(
                names.filter((n) => jobs[n]?.needs?.includes(triple)),
            ).toEqual([name]);

        expect(jobs.windows?.needs).toContain('windows-min');
        expect(Object.keys(jobs).sort()).toEqual(
            [
                'test',
                'release',
                'windows-min',
                ...names,
                ...active.map(({ triple }) => triple),
            ].sort(),
        );

        for (const [id, { uses }] of Object.entries(jobs))
            if (!['test', 'release'].includes(id))
                expect(
                    await Bun.file(
                        `${import.meta.dir}/../../../../${uses}`,
                    ).exists(),
                ).toBe(true);
    });

    test('a new target gets a job of its family and holds the release', () => {
        const { linux, bsd }: typeof samples = samples;
        const old: string = putJobs(getWorkflow('', ''), [linux], families);

        expect(old).toBe(
            getWorkflow(
                getFamilyJobs('linux', families.linux, [linux]).join('\n'),
                '            - linux\n',
            ),
        );
        expect(putJobs(old, [linux, bsd], families)).toBe(
            getWorkflow(
                [
                    ...getFamilyJobs('linux', families.linux, [linux]),
                    ...getFamilyJobs('bsd', families.bsd, [bsd]),
                ].join('\n'),
                '            - linux\n            - bsd\n',
            ),
        );
    });

    test('the targets with min_iso share one job, for which the summary waits', () => {
        const windows: Family = {
            ...families.windows,
            min: 'Server 2016',
            min_iso: lib,
        };
        const targets: Target[] = [
            getTarget('windows', { triple: 'arm', min: 'max' }),
            getTarget('windows', { triple: 'x86', min: undefined }),
            getTarget('windows', { triple: 'x64', min: undefined }),
        ];
        const jobs: string[] = getFamilyJobs('windows', windows, targets);

        expect(jobs).toHaveLength(5);
        expect(Bun.YAML.parse(jobs[3] ?? '')).toEqual({
            'windows-min': {
                name: 'Windows Server 2016',
                needs: ['test', 'arm', 'x86', 'x64'],
                if: "${{ !cancelled() && needs.test.result == 'success' }}",
                uses: './.github/workflows/windows-min.yml',
                with: {
                    iso: "${{ toJSON(fromJSON(needs.test.outputs.targets)['x86'].min_iso) }}",
                    min: 'Server 2016',
                    triples: 'x86 x64',
                    version: '${{ needs.test.outputs.version }}',
                },
            },
        });
        expect(jobs[4]).toBe(
            getSummary('windows', windows, [
                'arm',
                'x86',
                'x64',
                'windows-min',
            ]),
        );
    });

    test('a paused family has no jobs', () => {
        const { linux, bsd }: typeof samples = samples;
        const paused: Record<string, Family> = {
            ...families,
            bsd: { ...families.bsd, paused: true },
        };

        expect(putJobs(getWorkflow('', ''), [linux, bsd], paused)).toBe(
            putJobs(getWorkflow('', ''), [linux], families),
        );
    });

    test('two targets with one job name are an error', () => {
        const { linux, linuxPc }: typeof samples = samples;

        expect(() =>
            putJobs(getWorkflow('', ''), [linux, linuxPc], families),
        ).toThrow('same job name');
    });

    test('a workflow without the marks is an error', () => {
        expect(() => putJobs('jobs:\n', [samples.linux], families)).toThrow(
            '0 places "targets"',
        );
    });
});
