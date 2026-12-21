import { output } from '../../common/output.ts';
import { getComponent } from './get-component.ts';
import { PACKAGE } from './package.ts';

/** Writes the package's own description and compiles the component of every test binary. */
export async function writeMeta(
    cmc: string,
    root: string,
    share: string,
    names: string[],
): Promise<void> {
    await Bun.write(
        `${share}/meta/package`,
        JSON.stringify({ name: PACKAGE, version: '0' }),
    );

    for (const [i, name] of names.entries()) {
        const cml: string = `${root}/t${i}.cml`;
        const cm: string = `${share}/meta/t${i}.cm`;

        await Bun.write(cml, getComponent(name));
        await output([cmc, 'compile', cml, '--output', cm]);
    }
}
