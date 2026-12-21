import { writeOutputs } from '../../common/write-outputs.ts';
import { getMain } from './get-main.ts';

/** Writes the commit of main as the output `main` of the step. */
async function main(): Promise<void> {
    await writeOutputs([`main=${await getMain()}`]);
}

if (import.meta.main) await main();
