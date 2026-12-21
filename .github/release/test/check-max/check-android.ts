import { ANDROID_VERSIONS } from './android-versions.ts';

/** Fails unless the script of setup-cross-toolchain-action takes the system image of max. */
export function checkAndroid(script: string, max: string): void {
    const levels: string[] = [
        ...script.matchAll(/^\s*img_api_level=(\d+)$/gm),
    ].map((m) => m[1] ?? '');
    const [level = '']: string[] = levels;

    if (levels.length !== 1)
        throw new Error(
            `the action names ${levels.length} API levels of its system image, expected one`,
        );

    if (ANDROID_VERSIONS[level] !== max)
        throw new Error(
            `the system image is of API ${level}, Android ${ANDROID_VERSIONS[level] ?? 'unknown'}, expected ${max}`,
        );
}
