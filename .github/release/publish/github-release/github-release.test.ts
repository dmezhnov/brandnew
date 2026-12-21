import { describe, expect, test } from 'bun:test';
import { newDraft } from './testing/new-draft.ts';
import { newRelease } from './testing/new-release.ts';
import { oldRelease } from './testing/old-release.ts';
import { publish } from './testing/publish.ts';
import type { Release } from './testing/release.ts';
import { upload } from './testing/upload.ts';
import { withGithub } from './testing/with-github.ts';

describe('uploading a release', () => {
    test('the old release stays beside the draft of the new one', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease],
            fail: [],
        };

        await withGithub(before, async (run, read, dir) => {
            expect(run(...upload, `${dir}/notes.md`, `${dir}/assets`)).toBe(0);
            expect((await read()).releases).toEqual([oldRelease, newDraft]);
        });
    });

    test('a failure leaves the old release, and the next run the same as a first one', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease],
            fail: ['create'],
        };

        await withGithub(before, async (run, read, dir) => {
            const args: string[] = [`${dir}/notes.md`, `${dir}/assets`];

            expect(run(...upload, ...args)).toBe(1);
            expect((await read()).releases[0]).toEqual(oldRelease);
            expect(run(...upload, ...args)).toBe(0);
            expect((await read()).releases).toEqual([oldRelease, newDraft]);
        });
    });

    test('a question without an answer uploads nothing', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease],
            fail: ['view'],
        };

        await withGithub(before, async (run, read, dir) => {
            expect(run(...upload, `${dir}/notes.md`, `${dir}/assets`)).toBe(1);
            expect((await read()).releases).toEqual([oldRelease]);
        });
    });

    test('no files are an error', async () => {
        await withGithub({ releases: [], fail: [] }, async (run, read, dir) => {
            await Bun.$`mkdir ${dir}/empty`.quiet();
            expect(run(...upload, `${dir}/notes.md`, `${dir}/empty`)).toBe(1);
            expect((await read()).releases).toEqual([]);
        });
    });
});

describe('publishing a draft', () => {
    test('it takes the place of the old release', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease, newDraft],
            fail: [],
        };

        await withGithub(before, async (run, read) => {
            expect(run(...publish)).toBe(0);
            expect((await read()).releases).toEqual([newRelease]);
        });
    });

    test('a new version has no old release', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [newDraft],
            fail: [],
        };

        await withGithub(before, async (run, read) => {
            expect(run(...publish)).toBe(0);
            expect((await read()).releases).toEqual([newRelease]);
        });
    });

    test('without a draft the old release stays', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease],
            fail: [],
        };

        await withGithub(before, async (run, read) => {
            expect(run(...publish)).toBe(1);
            expect((await read()).releases).toEqual([oldRelease]);
        });
    });

    test('a question without an answer deletes nothing', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease, newDraft],
            fail: ['view'],
        };

        await withGithub(before, async (run, read) => {
            expect(run(...publish)).toBe(1);
            expect((await read()).releases).toEqual([oldRelease, newDraft]);
        });
    });

    test('a failure after the old release is deleted is tried again', async () => {
        const before: { releases: Release[]; fail: string[] } = {
            releases: [oldRelease, newDraft],
            fail: ['edit'],
        };

        await withGithub(before, async (run, read) => {
            expect(run(...publish)).toBe(0);
            expect((await read()).releases).toEqual([newRelease]);
        });
    });
});
