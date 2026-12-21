import type { Update } from './update.ts';

export type ReportDep = Omit<Update, 'packageFile'> & {
    updates?: Pick<Update, 'newValue' | 'newDigest'>[];
    warnings?: { message: string }[];
};
