/** Arguments as the guest's /init reads them: each followed by NUL. */
export function getArgsFile(args: string[]): string {
    return args.map((a) => `${a}\0`).join('');
}
