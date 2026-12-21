import { replaceLast } from './replace-last.ts';
import { replaceValue } from './replace-value.ts';
import type { Update } from './update.ts';

/**
 * The text of the file with the update; an update that cannot be written is an error. A new
 * digest is left out where the file has no old one: Renovate gives one for every npm package.
 */
export function getNewText(text: string, update: Update): string {
    const { packageFile, depName, replaceString: old }: Update = update;
    const { currentValue = '', newValue = currentValue }: Update = update;
    const { currentDigest = '' }: Update = update;
    const newDigest: string = currentDigest
        ? (update.newDigest ?? currentDigest)
        : '';

    if (newValue === currentValue && newDigest === currentDigest)
        throw new Error(`${packageFile}: no new version of ${depName}`);

    if (!old) {
        if (newDigest !== currentDigest)
            throw new Error(`${packageFile}: no place for ${depName}`);

        return replaceValue(text, update);
    }

    const versioned: string = replaceLast(old, currentValue, newValue);
    const now: string = replaceLast(versioned, currentDigest, newDigest);

    if (!text.includes(old) && !text.includes(now))
        throw new Error(`${packageFile}: no place for ${depName}`);

    return text.replaceAll(old, () => now);
}
