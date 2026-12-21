import type { Update } from './update.ts';

/** The part of a report of Renovate that names the dependencies, by manager and file. */
export type Report = {
    repositories: Record<
        string,
        {
            packageFiles?: Record<
                string,
                {
                    packageFile: string;
                    deps: (Omit<Update, 'packageFile'> & {
                        updates?: Pick<Update, 'newValue' | 'newDigest'>[];
                        warnings?: { message: string }[];
                    })[];
                }[]
            >;
        }
    >;
};
