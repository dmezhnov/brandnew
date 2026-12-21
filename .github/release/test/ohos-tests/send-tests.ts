import { GUEST_DIR } from './guest-dir.ts';
import { hdc } from './hdc.ts';
import { KEY } from './key.ts';

/** Copies the archive of the tests into the guest and unpacks it there. */
export function sendTests(archive: string): void {
    for (const step of [
        ['shell', `mkdir -p ${GUEST_DIR}`],
        ['file', 'send', archive, `${GUEST_DIR}/tests.tar`],
        ['shell', `tar -xof ${GUEST_DIR}/tests.tar -C ${GUEST_DIR}`],
    ]) {
        const r: { code: number; out: string } = hdc(['-t', KEY, ...step], 120);

        console.log(`hdc ${step.join(' ')}: ${r.out}`);
        if (r.code !== 0) throw new Error(`hdc ${step[0]} exited ${r.code}`);
    }
}
