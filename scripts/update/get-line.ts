import type { Update } from './update.ts';

/** The line that shows an update: file, dependency, old and new version. */
export function getLine(update: Update): string {
    const { packageFile, depName, currentValue, currentDigest } = update;
    const { newValue, newDigest } = update;
    const isVersion = newValue !== undefined && newValue !== currentValue;
    const [old, now] = isVersion
        ? [currentValue, newValue]
        : [currentDigest?.slice(0, 19), newDigest?.slice(0, 19)];
    const name = isVersion ? depName : `${depName}:${currentValue ?? ''}`;

    return `${packageFile}: ${name} ${old ?? ''} -> ${now ?? ''}`;
}
