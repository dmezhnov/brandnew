import { MIRRORS } from './mirrors.ts';

/** The URLs that have the file: its own first, then those of the mirrors. */
export function getSources(url: string): string[] {
    const mirrors: string[] = Object.entries(MIRRORS)
        .filter(([server]) => url.startsWith(server))
        .flatMap(([server, others]) =>
            others.map((other) => other + url.slice(server.length)),
        );

    return [url, ...mirrors];
}
