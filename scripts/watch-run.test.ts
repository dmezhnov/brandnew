import { expect, test } from 'bun:test';
import { getLost } from './watch-run/get-lost.ts';
import type { Job } from './watch-run/job.ts';
import { MAX_RESTARTS } from './watch-run/max-restarts.ts';
import { RELEASE_JOB } from './watch-run/release-job.ts';
import { FAILED } from './watch-run/testing/failed.ts';
import { GATE } from './watch-run/testing/gate.ts';
import { LOST } from './watch-run/testing/lost.ts';
import { PASSED } from './watch-run/testing/passed.ts';
import { RELEASED } from './watch-run/testing/released.ts';
import { watch } from './watch-run/testing/watch.ts';

test('only jobs without a machine are lost', () => {
    expect(getLost([PASSED, LOST, GATE])).toEqual(['macos']);
    expect(getLost([PASSED, { ...LOST, runner_id: null }])).toEqual(['macos']);
    expect(getLost([PASSED, { ...LOST, conclusion: 'skipped' }])).toEqual([]);
    expect(getLost([PASSED, { ...LOST, runner_id: 7 }])).toEqual([]);
});

test('a lost job is started again until it gets a machine', async () => {
    expect(await watch([[PASSED]])).toEqual([true, 0]);
    expect(await watch([[LOST, GATE], [LOST, GATE], [PASSED]])).toEqual([
        true,
        2,
    ]);
});

test('a job that failed by itself is not started again', async () => {
    expect(await watch([[LOST, FAILED, GATE], [PASSED]])).toEqual([false, 0]);
    expect(await watch([[PASSED, GATE], [PASSED]])).toEqual([false, 0]);
});

test('a run whose release is out is not started again', async () => {
    expect(await watch([[LOST, RELEASED], [PASSED]])).toEqual([true, 0]);
    expect(await watch([[LOST, GATE], [LOST, RELEASED], [PASSED]])).toEqual([
        true,
        1,
    ]);
});

test('a stream that stops early is not a red run', async () => {
    expect(await watch([[PASSED]], 2)).toEqual([true, 0]);
    expect(await watch([[LOST, GATE], [PASSED]], 2)).toEqual([true, 1]);
});

test('the restarts have an end', async () => {
    const attempts: Job[][] = Array.from({ length: 9 }, () => [LOST, GATE]);

    expect(await watch(attempts)).toEqual([false, MAX_RESTARTS]);
});

test('the workflow has the release job under this name', async () => {
    const workflow: string = await Bun.file(
        `${import.meta.dir}/../.github/workflows/publish.yml`,
    ).text();

    expect(workflow).toContain(`name: ${RELEASE_JOB}\n`);
});
