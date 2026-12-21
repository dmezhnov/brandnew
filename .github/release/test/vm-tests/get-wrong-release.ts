import { UNAME_MARK } from '../common/uname-mark.ts';

/**
 * What is wrong with the release of the guest, or "": AnyVM starts another one when it has
 * no image of the one it is asked for.
 */
export function getWrongRelease(output: string, release: string): string {
    const uname: string | undefined = output
        .split('\n')
        .findLast((line) => line.startsWith(UNAME_MARK))
        ?.slice(UNAME_MARK.length)
        .trim();
    const name: RegExp = new RegExp(
        `(?<![\\d.])${release.replaceAll('.', '\\.')}(?!\\d)`,
    );

    if (uname === undefined) return 'the guest did not name its release';
    else if (!name.test(uname)) return `the guest is another one: ${uname}`;
    else return '';
}
