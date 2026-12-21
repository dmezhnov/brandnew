import type { BunLock } from './bun-lock.ts';
import type { CargoLock } from './cargo-lock.ts';

/** The packages in the text of Cargo.lock or bun.lock, each as name@version. */
export function getLockedIds(file: string, text: string): string[] {
    if (file === 'Cargo.lock') {
        const lock = Bun.TOML.parse(text) as CargoLock;

        return lock.package.map(({ name, version }) => `${name}@${version}`);
    } else if (file === 'bun.lock') {
        const lock = Bun.JSONC.parse(text) as BunLock;

        return Object.values(lock.packages).map(([id]) => id);
    } else throw new Error(`${file} is neither Cargo.lock nor bun.lock`);
}
