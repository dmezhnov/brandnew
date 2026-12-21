import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';

/** ESLint with the project's config, only these rules, and fixes on. */
export const getEslint: (ids: string[]) => ESLint = (ids: string[]) =>
    new ESLint({
        cwd: `${import.meta.dir}/../../..`,
        overrideConfigFile: '.trunk/configs/eslint.config.ts',
        overrideConfig: tseslint.configs.disableTypeChecked,
        ruleFilter: ({ ruleId }) => ids.includes(ruleId),
        fix: true,
    });
