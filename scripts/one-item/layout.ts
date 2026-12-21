// What a file may hold; stem: the name its one item gives the file.
export type Layout =
    { holds: 'modules' | 'tests' } | { holds: 'item'; stem: string };
