import type { Family } from '../config/family.ts';
import { libs } from './libs.ts';

export const families: Record<
    'linux' | 'macos' | 'windows' | 'android' | 'bsd',
    Family
> = {
    linux: {
        name: 'Linux',
        max: 'glibc 2.43',

        runner: 'ubuntu',
        job: 'cross',
        libs,
    },
    macos: {
        name: 'macOS',
        runner: 'mac-intel',
        job: 'cross',
        libs,
        dt_flags_1: ['NOW', 'NODELETE'],
    },
    windows: { name: 'Windows', runner: 'windows-2025', job: 'cross', libs },
    android: {
        name: 'Android',
        runner: 'ubuntu',
        job: 'cross',
        libs,
        old_image_required: true,
    },
    bsd: {
        name: 'BSD',
        runner: 'ubuntu',
        job: 'vm',
        libs,
        min: '10.0',
        vm: { os: 'netbsd', release: '11.1' },
    },
} satisfies Record<string, Family>;
