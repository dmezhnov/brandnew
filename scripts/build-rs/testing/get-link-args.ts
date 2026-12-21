import { inTempDir } from '../../common/in-temp-dir.ts';
import { run } from '../../common/run.ts';

/** The linker arguments build.rs asks for, given the target's environment and features. */
export async function getLinkArgs(
    env: string,
    features: string,
): Promise<string[]> {
    return inTempDir(async (dir) => {
        const program: string = `${dir}/build-script`;

        await run(
            Bun.$`rustc --edition 2024 -o ${program} ${import.meta.dir}/../../../build.rs`,
            'rustc build.rs',
        );

        const out: string = await run(
            Bun.$`${program}`.env({
                ...Bun.env,
                CARGO_CFG_TARGET_ENV: env,
                CARGO_CFG_TARGET_FEATURE: features,
            }),
            'build.rs',
        );

        return out
            .split('\n')
            .filter((line) => line.startsWith('cargo:rustc-link-arg'))
            .map((line) => line.slice(line.indexOf('=') + 1));
    });
}
