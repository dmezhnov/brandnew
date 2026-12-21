import type { Family } from '../config/family.ts';

export const families = {
    linux: { runner: 'ubuntu', job: 'cross' },
    macos: {
        runner: 'mac-intel',
        job: 'cross',
        dt_flags_1: ['NOW', 'NODELETE'],
    },
    empty: { runner: 'x', job: 'empty' },
    windows: { runner: 'windows-2025', job: 'cross' },
    android: { runner: 'ubuntu', job: 'cross', old_image_required: true },
    bsd: {
        runner: 'ubuntu',
        job: 'vm',
        vm: { os: 'netbsd', release: '11.1' },
    },
} satisfies Record<string, Family>;
