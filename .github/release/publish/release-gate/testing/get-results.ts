import type { Result } from '../result.ts';
import { targets } from './targets.ts';

/** The results of all targets, green but for the steps given. */
export const getResults: (
    steps?: Record<string, Partial<Result>>,
) => Result[] = (steps: Record<string, Partial<Result>> = {}): Result[] =>
    targets.map((triple) => ({
        triple,
        build: 'success',
        test: 'success',
        ...steps[triple],
    }));
