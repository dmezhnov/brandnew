import { checkRelease } from '../check-max/check-release.ts';
import { hdc } from './hdc.ts';
import { KEY } from './key.ts';

/** Fails unless the guest is a release of max, the newest OpenHarmony that README names. */
export function checkGuest(max: string): void {
    const { out }: { out: string } = hdc([
        '-t',
        KEY,
        'shell',
        'param get const.ohos.fullname',
    ]);

    console.log(`guest: ${out}`);
    checkRelease('OpenHarmony', out.replace(/^OpenHarmony[- ]/, ''), max);
}
