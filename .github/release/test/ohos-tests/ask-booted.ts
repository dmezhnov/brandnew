import { hdc } from './hdc.ts';
import { KEY } from './key.ts';

/** What the guest answers when asked whether it has booted: "true" when it has. */
export function askBooted(): string {
    hdc(['tconn', KEY]);
    return hdc(['-t', KEY, 'shell', 'param get bootevent.boot.completed']).out;
}
