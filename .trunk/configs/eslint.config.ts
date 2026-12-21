import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { functionDocs } from './function-docs.ts';
import { oneItem } from './one-item.ts';

const SCRIPTS = '**/*.bun.ts';
const TESTS = '**/*.test.ts';
const CONFIGS = '**/*.config.ts';
const ITEM =
    ':matches(Program, Program > ExportNamedDeclaration, Program > ExportDefaultDeclaration) > :matches(FunctionDeclaration, TSDeclareFunction, ClassDeclaration, VariableDeclaration, TSTypeAliasDeclaration, TSInterfaceDeclaration, TSEnumDeclaration, TSModuleDeclaration)';

const DECLARATION = ['const', 'let', 'var', 'using'];
const BLOCK = {
    selector:
        ':matches(DoWhileStatement, ForInStatement, ForOfStatement, ForStatement, IfStatement, SwitchStatement, TryStatement, WhileStatement)',
    lineMode: 'multiline',
};
const UNCHECKED = [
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
                rules: { 'function-docs': functionDocs, 'one-item': oneItem },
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
            '@typescript-eslint/require-await': 'off',
            'local/function-docs': 'error',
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
