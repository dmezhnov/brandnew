import type { Release } from './release.ts';

export const newRelease: Release = {
    tag: 'v0.1.0',
    draft: false,
    title: 'brandnew 0.1.0',
    notes: 'new notes',
    files: ['a.tar.gz', 'b.zip'],
};
