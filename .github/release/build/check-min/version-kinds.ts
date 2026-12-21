import { getKnownRelease } from './get-known-release.ts';
import type { VersionKind } from './version-kind.ts';

/**
 * The marks by name: versions of symbols (GLIBC_2.17), notes of the linker's start files
 * and the load command of macOS. A note of a BSD names the release of the libraries the
 * program was linked with; only its major number counts, for a program linked with 9.4
 * runs on 9.0. FBSD_1.7 is also the version of functions newer than 13.1.
 */
export const VERSION_KINDS: Record<string, VersionKind> = {
    GLIBC: { os: 'linux', getRelease: (v) => v },
    macOS: { os: 'macos', getRelease: (v) => v },
    Android: {
        os: 'android',
        getRelease: ([api]) =>
            getKnownRelease('Android API ', `${api}`, { 21: [5, 0] }),
    },
    FBSD: {
        os: 'freebsd',
        getRelease: (v) =>
            getKnownRelease('FBSD_', v.join('.'), {
                '1.0': [12, 0],
                '1.1': [12, 0],
                '1.2': [12, 0],
                '1.3': [12, 0],
                '1.4': [12, 0],
                '1.5': [12, 0],
                '1.6': [13, 0],
                '1.7': [13, 1],
            }),
    },
    FreeBSD: {
        os: 'freebsd',
        getRelease: ([v = 0]) => [Math.floor(v / 100_000)],
    },
    NetBSD: {
        os: 'netbsd',
        getRelease: ([v = 0]) => [Math.floor(v / 100_000_000)],
    },
    DragonFly: {
        os: 'dragonfly',
        getRelease: ([v = 0]) => [Math.floor(v / 100_000)],
    },
    ILLUMOS: {
        os: 'illumos',
        getRelease: (v) =>
            getKnownRelease('ILLUMOS_', v.join('.'), { '0.28': [151044] }),
    },
};
