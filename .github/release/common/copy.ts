import { run } from '../../../scripts/common/run.ts';

/** Copies a file, keeping its mode and times. */
export async function copy(from: string, to: string): Promise<void> {
    await run(Bun.$`cp -p ${from} ${to}`, `cp ${from}`);
}
