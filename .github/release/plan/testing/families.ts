import type { Family } from '../config/family.ts';
import { libs } from './libs.ts';

export const families: Record<
    'linux' | 'macos' | 'windows' | 'android' | 'bsd',
    Family
> = {
    linux: { title: 'Linux', runner: 'ubuntu', job: 'cross', libs },
    macos: {
        title: 'macOS',
        runner: 'mac-intel',
        job: 'cross',
        libs,
        dt_flags_1: ['NOW', 'NODELETE'],
    },
    windows: { title: 'Windows', runner: 'windows-2025', job: 'cross', libs },
    android: {
        title: 'Android',
        runner: 'ubuntu',
        job: 'cross',
        libs,
        old_image_required: true,
    },
    bsd: {
        title: 'BSD',
        runner: 'ubuntu',
        job: 'vm',
        libs,
        min: '10.0',
        vm: { os: 'netbsd', release: '11.1' },
    },
} satisfies Record<string, Family>;
