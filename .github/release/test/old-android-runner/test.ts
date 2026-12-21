import { cargoTestThrough } from '../../common/cargo-test-through.ts';
import { ensureUserns } from './ensure-userns.ts';

/**
 * Runs `cargo test` for the triple as on an Android 5 device; returns its exit code.
 * script: the path of old-android-runner.bun.ts, which cargo calls back in the exec mode.
 */
export async function test(triple: string, script: string): Promise<number> {
    await ensureUserns();
    return cargoTestThrough(triple, script);
}
