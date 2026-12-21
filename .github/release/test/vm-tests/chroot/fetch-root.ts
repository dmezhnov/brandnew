import { download } from '../../../common/download.ts';
import type { VmRoot } from '../vm-root.ts';

/** Downloads a VmRoot and checks its hash. */
export async function fetchRoot(root: VmRoot, to: string): Promise<void> {
    await Bun.write(to, await download(root.url, 'sha512', root.sha512));
}
