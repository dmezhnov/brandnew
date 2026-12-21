import type { Family } from './family.ts';
import type { Target } from './target.ts';

export type Config = {
    target: Target[];
    family: Record<string, Family>;
};
