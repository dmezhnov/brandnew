import { newRelease } from './new-release.ts';
import type { Release } from './release.ts';

export const newDraft: Release = {
    ...newRelease,
    tag: 'v0.1.0-draft',
    draft: true,
};
