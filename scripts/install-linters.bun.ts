// The postinstall of trunk in mise.toml: clippy and rustfmt into the pinned Rust
// toolchain, the packages of package.json, the other linters from .trunk/trunk.yaml.
// mise gives a tool's hook the PATH of the tools it depends on but not their variables
// (no RUSTUP_TOOLCHAIN), so the toolchain is read from mise.toml.

import { readRustVersion } from './install-linters/read-rust-version.ts';
import { show } from './install-linters/show.ts';

/** Installs the Rust components, the packages and the linters of trunk, in this order. */
async function main(): Promise<void> {
    const root: string = `${import.meta.dir}/..`;
    const rust: string = await readRustVersion(root);

    await show(
        Bun.$`rustup component add clippy rustfmt --toolchain ${rust}`,
        'rustup component add',
    );
    await show(
        Bun.$`${process.execPath} install --frozen-lockfile`.cwd(root),
        'bun install',
    );
    await show(
        Bun.$`${process.execPath} ${import.meta.dir}/trunk.bun.ts install --no-progress`.cwd(
            root,
        ),
        'trunk install',
    );
}

if (import.meta.main) await main();
