import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { functionDocs } from './function-docs.ts';
import { oneItem } from './one-item.ts';
import { variableType } from './variable-type.ts';

const SCRIPTS: string = '**/*.bun.ts';
const TESTS: string = '**/*.test.ts';
const CONFIGS: string = '**/*.config.ts';
const ITEM: string =
    ':matches(Program, Program > ExportNamedDeclaration, Program > ExportDefaultDeclaration) > :matches(FunctionDeclaration, TSDeclareFunction, ClassDeclaration, VariableDeclaration, TSTypeAliasDeclaration, TSInterfaceDeclaration, TSEnumDeclaration, TSModuleDeclaration)';

const LAYOUT: Linter.Config['rules'] = stylistic.configs.customize({
    indent: 4,
    semi: true,
    quotes: 'single',
    braceStyle: '1tbs',
    arrowParens: true,
    jsx: false,
}).rules;

const DECLARATION: string[] = ['const', 'let', 'var', 'using'];
const BLOCK: { selector: string; lineMode: string } = {
    selector:
        ':matches(DoWhileStatement, ForInStatement, ForOfStatement, ForStatement, IfStatement, SwitchStatement, TryStatement, WhileStatement)',
    lineMode: 'multiline',
};
const UNCHECKED: string[] = [
    'import',
    'export',
    'function',
    'function-overload',
    'class',
    'interface',
    'type',
];

export default defineConfig(
    {
        files: ['**/*.ts'],
        extends: [
            js.configs.recommended,
            tseslint.configs.recommendedTypeChecked,
        ],
        plugins: {
            '@stylistic': stylistic,
            local: {
                meta: { name: 'local' },
                rules: {
                    'function-docs': functionDocs,
                    'one-item': oneItem,
                    'variable-type': variableType,
                },
            } as typeof tseslint.plugin,
        },
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: `${import.meta.dirname}/../..`,
            },
        },
        linterOptions: { reportUnusedDisableDirectives: 'error' },
        rules: {
            ...LAYOUT,
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
            '@stylistic/indent-binary-ops': 'off',
            '@stylistic/list-style': 'off',
            '@stylistic/operator-linebreak': 'off',
            '@stylistic/quote-props': 'off',
            '@typescript-eslint/require-await': 'off',
            'local/function-docs': 'error',
            'local/variable-type': 'error',
            '@stylistic/padding-line-between-statements': [
                'error',
                { blankLine: 'never', prev: '*', next: 'return' },
                { blankLine: 'always', prev: 'return', next: '*' },
                { blankLine: 'any', prev: 'return', next: 'return' },
                { blankLine: 'always', prev: '*', next: DECLARATION },
                { blankLine: 'always', prev: DECLARATION, next: '*' },
                { blankLine: 'any', prev: DECLARATION, next: DECLARATION },
                { blankLine: 'always', prev: '*', next: BLOCK },
                { blankLine: 'always', prev: BLOCK, next: '*' },
                { blankLine: 'any', prev: UNCHECKED, next: '*' },
                { blankLine: 'any', prev: '*', next: UNCHECKED },
            ],
        },
    },
    {
        files: ['**/*.ts'],
        ignores: [SCRIPTS, TESTS, CONFIGS],
        rules: { 'local/one-item': 'error' },
    },
    {
        files: [SCRIPTS],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'Program:not(:has(> FunctionDeclaration[id.name="main"]))',
                    message: 'a script needs a function main',
                },
                {
                    selector: `${ITEM}:not([id.name="main"])`,
                    message:
                        'needs a file of its own: a script holds only main',
                },
            ],
        },
    },
    {
        files: [TESTS],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: ITEM,
                    message:
                        'needs a file of its own: a test file holds only tests',
                },
            ],
        },
    },
);
