import type { Update } from './update.ts';

/** The line that shows an update: file, dependency, old and new version. */
export function getLine(update: Update): string {
    const { packageFile, depName, currentValue, currentDigest }: Update =
        update;
    const { newValue, newDigest }: Update = update;
    const isVersion: boolean =
        newValue !== undefined && newValue !== currentValue;
    const [old, now]: [string | undefined, string | undefined] = isVersion
        ? [currentValue, newValue]
        : [currentDigest?.slice(0, 19), newDigest?.slice(0, 19)];
    const name: string = isVersion
        ? depName
        : `${depName}:${currentValue ?? ''}`;

    return `${packageFile}: ${name} ${old ?? ''} -> ${now ?? ''}`;
}
