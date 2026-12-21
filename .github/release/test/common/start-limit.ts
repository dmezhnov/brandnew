/**
 * How long a command may run, in milliseconds, until the mark is in its output. hasBegun: asked
 * then, for a mark that is somewhere else.
 */
export type StartLimit = {
    mark: string;
    ms: number;
    hasBegun?: () => Promise<boolean>;
};
