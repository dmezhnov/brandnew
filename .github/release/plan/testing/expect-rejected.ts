import { expect } from 'bun:test';
import { plan } from '../plan.ts';
import type { Target } from '../config/target.ts';
import { fakeCfg } from './fake-cfg.ts';
import { families } from './families.ts';

/** Expects the plan of these targets to fail with this message. */
export async function expectRejected(
    message: string,
    ...targets: Target[]
): Promise<void> {
    await expect(plan(targets, families, fakeCfg)).rejects.toThrow(message);
}
