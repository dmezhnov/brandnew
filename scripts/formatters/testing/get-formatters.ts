import type { Formatter } from './formatter.ts';

/** The formatters that .trunk/trunk.yaml defines for files of a type, at least one. */
export async function getFormatters(type: string): Promise<Formatter[]> {
    const { lint } = Bun.YAML.parse(
        await Bun.file(`${import.meta.dir}/../../../.trunk/trunk.yaml`).text(),
    ) as {
        lint: {
            definitions: {
                name: string;
                files: string[];
                commands: (Formatter & { formatter?: boolean })[];
            }[];
        };
    };

    const formatters: Formatter[] = lint.definitions
        .filter(({ files }) => files.includes(type))
        .flatMap(({ name, commands }) =>
            commands
                .filter(({ formatter }) => formatter)
                .map((command) => ({ ...command, name })),
        );

    if (!formatters.length)
        throw new Error(`trunk.yaml defines no formatter of ${type} files`);

    return formatters;
}
