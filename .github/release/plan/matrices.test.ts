import { describe, expect, test } from 'bun:test';
import type { Config } from './config/config.ts';
import type { Entry } from './config/entry.ts';
import { readConfig } from './config/read-config.ts';
import { getMatrices } from './get-matrices.ts';
import { getMinMatrices } from './get-min-matrices.ts';
import { getMinRuns } from './get-min-runs.ts';
import { hasMinRun } from './has-min-run.ts';
import { getFamily } from './get-family.ts';
import { samples } from './jobs/testing/samples.ts';
import type { MatrixTarget } from './matrix-target.ts';
import type { MinRun } from './min-run.ts';
import { plan } from './plan.ts';
import { fakeCfg } from './testing/fake-cfg.ts';
import { families } from './testing/families.ts';

describe('matrices of the families', () => {
    test('every target of targets.toml is in that of its family', async () => {
        const { target }: Config = await readConfig();
        const matrices: Record<string, MatrixTarget[]> = getMatrices(target);

        expect(
            Object.values(matrices)
                .flat()
                .map(({ triple }) => triple)
                .sort(),
        ).toEqual(target.map(({ triple }) => triple).sort());

        for (const { triple, family } of target)
            expect(matrices[family]?.map((t) => t.triple)).toContain(triple);
    });

    test('a target has the triple and the short name of its job', () => {
        expect(getMatrices([samples.linux, samples.bsd])).toEqual({
            linux: [
                { triple: 'arm-unknown-linux-musl', name: 'arm-linux-musl' },
            ],
            bsd: [{ triple: 'x86_64-unknown-netbsd', name: 'x86_64-netbsd' }],
        });
    });

    test('two targets with one job name are an error', () => {
        expect(() => getMatrices([samples.linux, samples.linuxPc])).toThrow(
            'another target has the job name',
        );
    });

    test('a target with an older version is in the second matrix, named with it', () => {
        expect(
            getMinMatrices(
                [samples.linux, samples.bsd, { ...samples.bsd, min: '11.1' }],
                families,
            ),
        ).toEqual({
            bsd: [
                {
                    triple: 'x86_64-unknown-netbsd',
                    name: 'x86_64-netbsd on 10.0',
                },
            ],
        });
    });

    test('every target with an older version has the means to run on it, no other has', async () => {
        const { target, family }: Config = await readConfig();
        const entries: Record<string, Entry> = await plan(
            target,
            family,
            fakeCfg,
        );

        for (const t of target) {
            const e: Entry | undefined = entries[t.triple];
            const means: number = [
                e?.old_vm,
                e?.old_runner,
                e?.min_runner,
                e?.min_iso,
            ].filter(Boolean).length;

            expect([t.triple, means]).toEqual([
                t.triple,
                hasMinRun(t, getFamily(t, family)) ? 1 : 0,
            ]);
        }
    });

    test('Windows on x86 is the only run on min_iso', async () => {
        const { target, family }: Config = await readConfig();
        const entries: Record<string, Entry> = await plan(
            target,
            family,
            fakeCfg,
        );
        const runs: Record<string, MinRun> = getMinRuns(target, entries);

        expect(Object.keys(runs)).toEqual(['windows']);
        expect(runs.windows?.min).toBe('Server 2016');
        expect(runs.windows?.iso.url).toStartWith('https://');
        expect(runs.windows?.triples.split(' ').sort()).toEqual(
            ['i686', 'x86_64'].flatMap((arch) =>
                ['gnu', 'gnullvm', 'msvc'].map(
                    (env) => `${arch}-pc-windows-${env}`,
                ),
            ),
        );
    });
});
