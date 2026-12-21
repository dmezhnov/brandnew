// Swaps the Android loader and system libraries under /system for those of another
// system image, so the tests can run again on an older Android.
// Usage: bun .github/release/test/android-sysimg/android-sysimg.bun.ts <image-url>
//   Runs after taiki-e/setup-cross-toolchain-action, which fills $ANDROID_ROOT
//   (/system) {bin,lib,lib64} from the API 24 image; every entry it put there (but
//   libc++_shared.so, which comes from the NDK) is replaced by the same path of
//   <image-url>'s system.img, symlinks kept as symlinks, and removed when that image
//   has no such entry (a library added after that Android version).
//   Needs curl, unzip, debugfs (e2fsprogs), cp; sudo when the root is not writable.

import { run } from '../../../../scripts/common/run.ts';
import { fetchImage } from './fetch-image.ts';
import type { Plan } from './plan.ts';
import { swap } from './swap.ts';

/** Downloads the system image and swaps the libraries. */
async function main(): Promise<void> {
    const [url]: string[] = Bun.argv.slice(2);

    if (!url) throw new Error('usage: android-sysimg.bun.ts <image-url>');

    const root: string = Bun.env.ANDROID_ROOT ?? '/system';
    const work: string = `${Bun.env.RUNNER_TEMP ?? '/tmp'}/android-sysimg`;

    await run(Bun.$`rm -rf ${work}`, 'clean');
    await run(Bun.$`mkdir -p ${work}`, 'mkdir');

    const plan: Plan = await swap(await fetchImage(url, work), root, work);

    await run(Bun.$`rm -rf ${work}`, 'clean');
    console.log(
        `from ${url}: replaced ${plan.copy.length} entries under ${root}, removed ${plan.remove.length} it lacks: ${plan.remove.join(' ') || 'none'}`,
    );
}

if (import.meta.main) await main();
