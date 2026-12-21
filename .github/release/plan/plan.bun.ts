// Builds the release CI matrix from targets.toml: one JSON list per CI job.
// Usage: bun .github/release/plan/plan.bun.ts
//   A family names the job that builds and tests its targets ([family.<f>] job).
//   In GitHub Actions (GITHUB_OUTPUT set) writes `<job>=<json>` outputs;
//   otherwise prints them. Each entry: {triple, tier, runner, os, arch, dt_flags_1, old_image, msys2, zig_sibling, zig_target, test_runner, toolchain_image, sysroot_image, static_link, libc_image, vm}, where
//   os/arch are target_os/target_arch from `rustc --print cfg --target <triple>`
//   (the values the test build bakes in as BRANDNEW_EXPECT_OS/ARCH).

import { writeOutputs } from '../common/write-outputs.ts';
import type { Family } from './config/family.ts';
import { plan } from './plan.ts';
import { rustcCfg } from './rustc-cfg.ts';
import type { Target } from './config/target.ts';

/** Reads targets.toml and writes the matrix of every job. */
async function main(): Promise<void> {
    const data = Bun.TOML.parse(
        await Bun.file(`${import.meta.dir}/../targets.toml`).text(),
    ) as {
        target: Target[];
        family: Record<string, Family>;
    };
    const matrix = await plan(data.target, data.family, rustcCfg);

    await writeOutputs(
        Object.entries(matrix).map(
            ([job, list]) => `${job}=${JSON.stringify(list)}`,
        ),
    );

    const total = Object.values(matrix).flat().length;

    console.error(`${total} targets in ${Object.keys(matrix).length} jobs`);
}

if (import.meta.main) await main();
