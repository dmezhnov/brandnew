import type { Target } from '../config/target.ts';

/**
 * The GitHub runner on which the tests of a macOS target run again, on the oldest supported
 * version; "" for the targets of other systems.
 */
export function getMinRunner(t: Target, min: string, runner: string): string {
    const isMacos: boolean = t.triple.endsWith('-apple-darwin');

    if (!t.min_runner && !isMacos) return '';

    if (!t.min_runner || !isMacos)
        throw new Error(
            `${t.triple}: min_runner is for the macOS targets, which all need it`,
        );

    if (t.min_runner === runner || t.min_runner.split('-')[1] !== min)
        throw new Error(
            `${t.triple}: min_runner "${t.min_runner}" is not a second runner with macOS ${min}`,
        );

    return t.min_runner;
}
