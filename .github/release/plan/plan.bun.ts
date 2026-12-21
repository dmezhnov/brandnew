// Prepares the release targets of targets.toml for their CI jobs.
// Usage: bun .github/release/plan/plan.bun.ts
//   A family names the job that builds and tests its targets ([family.<f>] job).
//   In GitHub Actions (GITHUB_OUTPUT set) writes the output `targets=<json>`, an object of
//   entries by triple; otherwise prints it. Each entry: {triple, tier, runner, min, built_for, min_runner, min_iso, libs, os, arch, dt_flags_1, old_image, min_libs, old_runner, msys2, zig_sibling, zig_target, rustflags, test_runner, toolchain_image, sysroot_image, static_link, thread_name, link_min, libc_image, vm, old_vm}, where
//   os/arch are target_os/target_arch from `rustc --print cfg --target <triple>`
//   (the values the test build bakes in as BRANDNEW_EXPECT_OS/ARCH).
//   Also matrices=<json>, by family the {triple, name} of its targets, min_matrices=<json>, the same
//   for those whose tests run again on the oldest version, and min_runs=<json>, by family the {iso, min, triples} of its run on min_iso.

import { writeOutputs } from '../common/write-outputs.ts';
import type { Config } from './config/config.ts';
import type { Entry } from './config/entry.ts';
import type { Target } from './config/target.ts';
import { readConfig } from './config/read-config.ts';
import { getMatrices } from './get-matrices.ts';
import { getMinMatrices } from './get-min-matrices.ts';
import { getMinRuns } from './get-min-runs.ts';
import { plan } from './plan.ts';
import { rustcCfg } from './rustc-cfg.ts';

/** Reads targets.toml and writes the settings of every target. */
async function main(): Promise<void> {
    const { target, family, qemu }: Config = await readConfig();
    const entries: Record<string, Entry> = await plan(
        target,
        family,
        rustcCfg,
        qemu,
    );

    const active: Target[] = target.filter((t) => entries[t.triple]);

    await writeOutputs([
        `targets=${JSON.stringify(entries)}`,
        `matrices=${JSON.stringify(getMatrices(active))}`,
        `min_matrices=${JSON.stringify(getMinMatrices(active, family))}`,
        `min_runs=${JSON.stringify(getMinRuns(active, entries))}`,
    ]);
    console.error(`${Object.keys(entries).length} targets`);
}

if (import.meta.main) await main();
