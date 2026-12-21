import { describe, expect, test } from 'bun:test';
import type { Config } from '../config/config.ts';
import type { Family } from '../config/family.ts';
import { readConfig } from '../config/read-config.ts';
import { families } from '../testing/families.ts';
import { getJob } from './get-job.ts';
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
        const triples: string[] = target
            .filter((t) => !family[t.family]?.paused)
            .map(({ triple }) => triple);

        expect(Object.keys(jobs)).toEqual(['test', ...triples, 'release']);
        expect(jobs.release?.needs).toEqual(['test', ...triples]);

        for (const triple of triples)
            expect(
                await Bun.file(
                    `${import.meta.dir}/../../../../${jobs[triple]?.uses}`,
                ).exists(),
            ).toBe(true);
    });

    test('a new target gets a job of its family and holds the release', () => {
        const { linux, bsd }: typeof samples = samples;
        const old: string = putJobs(getWorkflow('', ''), [linux], families);

        expect(old).toBe(
            getWorkflow(
                getJob(linux.triple, 'cross'),
                `            - ${linux.triple}\n`,
            ),
        );
        expect(putJobs(old, [linux, bsd], families)).toBe(
            getWorkflow(
                `${getJob(linux.triple, 'cross')}\n${getJob(bsd.triple, 'vm')}`,
                `            - ${linux.triple}\n            - ${bsd.triple}\n`,
            ),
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
