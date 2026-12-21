import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { canRelease } from './can-release.ts';
import { makeClone } from './testing/make-clone.ts';

describe('the tag of a release', () => {
    test('a released version is refused for a commit on top of it', async () => {
        await inTempDir(async (dir) => {
            const clone: string = await makeClone(dir, 'on top');

            expect(await canRelease('v0.1.0', clone)).toBe(false);
            expect(await canRelease('v0.1.1', clone)).toBe(true);
        });
    });

    test('a history of one commit may release its version again', async () => {
        await inTempDir(async (dir) => {
            const clone: string = await makeClone(dir, 'in place');

            expect(await canRelease('v0.1.0', clone)).toBe(true);
        });
    });
});
