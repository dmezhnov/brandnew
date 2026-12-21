import type { BlankLine } from './blank-line.ts';
import type { Kind } from './kind.ts';

/** Whether a blank line between two neighbouring statements is required, forbidden or free. */
export function getBlankLine(above: Kind, below: Kind): BlankLine {
    if (above === 'plain' && below === 'result') return 'forbidden';
    else if (above === below && above !== 'block') return 'free';
    else return 'required';
}
