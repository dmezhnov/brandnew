// Builds the tests of an OpenHarmony target and runs them in the Oniro emulator image.
// Usage: bun .github/release/test/ohos-tests/ohos-tests.bun.ts <triple> <images-dir> <max>
//   <images-dir>  the images directory of oniro_emulator.zip (kernel, ramdisk, partitions)
// Needs qemu-system-x86_64, qemu-img, KVM, and hdc of the OpenHarmony SDK on PATH.
// hdc is the only way into the guest. Its shell always exits 0, so the count of
// passed test binaries that the guest script prints decides.

import { run } from '../../../../scripts/common/run.ts';
import { checkGuest } from './check-guest.ts';
import { getOhosScript } from './get-ohos-script.ts';
import { runTests } from './run-tests.ts';
import { sendTests } from './send-tests.ts';
import { startGuest } from './start-guest.ts';
import { stopGuest } from './stop-guest.ts';
import { waitForBoot } from './wait-for-boot.ts';
import { stageTests } from '../common/stage-tests.ts';

/** Boots the guest, runs the tests in it and throws when one fails. */
async function main(): Promise<void> {
    const [triple, images, max]: string[] = Bun.argv.slice(2);

    if (!triple || !images || !max)
        throw new Error('usage: ohos-tests.bun.ts <triple> <images-dir> <max>');

    const {
        root,
        share,
        names,
    }: { root: string; share: string; names: string[] } =
        await stageTests(triple);
    const archive: string = `${root}/tests.tar`;
    const log: string = `${root}/console.log`;

    await Bun.write(`${share}/run.sh`, getOhosScript(names));
    await run(Bun.$`tar -c -f ${archive} -C ${share} .`, 'tar');

    const qemu: Bun.Subprocess<
        Bun.SpawnOptions.Writable,
        Bun.SpawnOptions.Readable,
        Bun.SpawnOptions.Readable
    > = startGuest(images, log);

    try {
        await waitForBoot(qemu, log);
        checkGuest(max);
        sendTests(archive);

        const why: string = await runTests(names.length);

        if (why) throw new Error(`${triple} on OpenHarmony: ${why}`);
    } finally {
        await stopGuest(qemu);
    }
}

if (import.meta.main) await main();
