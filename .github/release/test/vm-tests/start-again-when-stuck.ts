import type { Teed } from '../common/teed.ts';

/** Starts a guest, once more when it is stuck before its tests; stuck twice is an error. */
export async function startAgainWhenStuck(
    start: () => Promise<Teed>,
): Promise<Teed> {
    const first: Teed = await start();

    if (!first.isStuck) return first;

    console.log(
        '\nthe guest did not begin its tests in time and is started again',
    );

    const second: Teed = await start();

    if (second.isStuck)
        throw new Error('the guest did not begin its tests in time, twice');

    return second;
}
