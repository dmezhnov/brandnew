import { describe, expect, test } from 'bun:test';
import type { Config } from '../config/config.ts';
import type { Family } from '../config/family.ts';
import { readConfig } from '../config/read-config.ts';
import type { Target } from '../config/target.ts';
import { families } from '../testing/families.ts';
import { getTarget } from '../testing/get-target.ts';
import { lib } from '../testing/lib.ts';
import { getJob } from './get-job.ts';
import { getMinJob } from './get-min-job.ts';
import { getMinMatrix } from './get-min-matrix.ts';
import { getMinMatrices } from '../get-min-matrices.ts';
import { putJobs } from './put-jobs.ts';
import { getWorkflow } from './testing/get-workflow.ts';
import { samples } from './testing/samples.ts';
import { WORKFLOW_PATH } from './workflow-path.ts';

describe('jobs of the families', () => {
    test('publish.yml has them all; if not: mise run target-jobs', async () => {
        const { target, family }: Config = await readConfig();
        const workflow: string = await Bun.file(WORKFLOW_PATH).text();

        expect(putJobs(workflow, target, family)).toBe(workflow);

        const { jobs } = Bun.YAML.parse(workflow) as {
            jobs: Record<string, { uses?: string; needs?: string[] }>;
        };
        const names: string[] = Object.keys(family).filter((name) =>
            target.some((t) => t.family === name && !family[name]?.paused),
        );
        const ids: string[] = [
            ...names,
            ...Object.keys(getMinMatrices(target, family)).map(
                (f) => `${f}-min`,
            ),
            'windows-min',
        ].sort();

        expect(Object.keys(jobs).sort()).toEqual(
            ['test', 'release', ...ids].sort(),
        );
        expect(jobs.release?.needs?.toSorted()).toEqual(
            ['test', ...ids].sort(),
        );

        for (const id of ids)
            expect(
                await Bun.file(
                    `${import.meta.dir}/../../../../${jobs[id]?.uses}`,
                ).exists(),
            ).toBe(true);
    });

    test('a family has one matrix, which holds the release', () => {
        const { linux, linuxPc }: typeof samples = samples;
        const bsd: Target = { ...samples.bsd, min: 'max' };
        const old: string = putJobs(getWorkflow('', ''), [linux], families);

        expect(old).toBe(
            getWorkflow(getJob('linux', 'cross'), '            - linux\n'),
        );
        expect(putJobs(old, [linux, linuxPc], families)).toBe(old);
        expect(putJobs(old, [linux, bsd], families)).toBe(
            getWorkflow(
                `${getJob('linux', 'cross')}\n${getJob('bsd', 'vm')}`,
                '            - linux\n            - bsd\n',
            ),
        );
    });

    test('the targets with an older version have a second matrix, after that of their family', () => {
        const { bsd }: typeof samples = samples;
        const newest: Target = { ...bsd, triple: 'arm', min: '11.1' };

        expect(putJobs(getWorkflow('', ''), [newest, bsd], families)).toBe(
            getWorkflow(
                `${getJob('bsd', 'vm')}\n${getMinMatrix('bsd', 'vm')}`,
                '            - bsd\n            - bsd-min\n',
            ),
        );

        const { 'bsd-min': job } = Bun.YAML.parse(
            getMinMatrix('bsd', 'vm'),
        ) as {
            'bsd-min': {
                needs: string[];
                strategy: { 'fail-fast': boolean };
            };
        };

        expect(job.needs).toEqual(['test', 'bsd']);
        expect(job.strategy['fail-fast']).toBe(false);
    });

    test('a target that fails does not stop the others of its family', () => {
        const { linux } = Bun.YAML.parse(getJob('linux', 'cross')) as {
            linux: { strategy: { 'fail-fast': boolean } };
        };

        expect(linux.strategy['fail-fast']).toBe(false);
    });

    test('the targets with min_iso share one job more, which holds the release too', () => {
        const windows: Family = {
            ...families.windows,
            min: 'Server 2016',
            min_iso: lib,
        };
        const arm: Target = getTarget('windows', { triple: 'arm', min: 'max' });
        const x86: Target = getTarget('windows', {
            triple: 'x86',
            min: undefined,
        });
        const matrix: string = getJob('windows', 'cross');

        expect(putJobs(getWorkflow('', ''), [arm], { windows })).toBe(
            getWorkflow(matrix, '            - windows\n'),
        );
        expect(putJobs(getWorkflow('', ''), [arm, x86], { windows })).toBe(
            getWorkflow(
                `${matrix}\n${getMinJob('windows', 'Server 2016')}`,
                '            - windows\n            - windows-min\n',
            ),
        );
    });

    test('the job on min_iso is a matrix, which the graph names, of a single job', () => {
        const { 'windows-min': job } = Bun.YAML.parse(
            getMinJob('windows', 'Server 2016'),
        ) as {
            'windows-min': { strategy: { matrix: Record<string, string[]> } };
        };

        expect(job.strategy.matrix).toEqual({ min: ['Server 2016'] });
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

    test('a workflow without the marks is an error', () => {
        expect(() => putJobs('jobs:\n', [samples.linux], families)).toThrow(
            '0 places "targets"',
        );
    });
});
