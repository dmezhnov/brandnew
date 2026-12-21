import { copy } from '../../common/copy.ts';
import { output } from '../../common/output.ts';
import { LIBS } from './libs.ts';
import { STARTUP } from './startup.ts';

/** Replaces the C library in lib by the one of the mounted system. */
export async function replaceLibc(root: string, lib: string): Promise<void> {
    for (const name of [...LIBS, ...STARTUP]) {
        await output(['rm', '-f', `${lib}/${name}`]); // may be a link to another one
        await copy(`${root}/usr/lib/${name}`, `${lib}/${name}`);
    }

    // Programs are linked statically; the old shared library must not be picked.
    await output(['rm', '-f', `${lib}/libc.so`, `${lib}/libc.so.6`]);
}
