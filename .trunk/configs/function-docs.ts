import {
    AST_TOKEN_TYPES,
    type TSESLint,
    type TSESTree,
} from '@typescript-eslint/utils';
import { isFunction } from './function-docs/is-function.ts';

export const functionDocs: TSESLint.RuleModule<'missing'> = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: {
            missing:
                'a function needs a /** */ comment: editors show it on hover',
        },
    },
    create: (context) => {
        /** Reports a function without a JSDoc comment that has text. */
        const check: (node: TSESTree.Node) => void = (
            node: TSESTree.Node,
        ): void => {
            const { parent }: TSESTree.Node = node;
            const statement: TSESTree.Node =
                parent && /^Export/.test(parent.type) ? parent : node;
            const comments: TSESTree.Comment[] =
                context.sourceCode.getCommentsBefore(statement);

            if (
                !comments.some(
                    ({ type, value }) =>
                        type === AST_TOKEN_TYPES.Block &&
                        /^\*[^]*[^\s*]/.test(value),
                )
            )
                context.report({ node, messageId: 'missing' });
        };

        /** Checks a declaration of variables when it holds a function. */
        const checkVariables: (node: TSESTree.VariableDeclaration) => void = (
            node: TSESTree.VariableDeclaration,
        ): void => {
            if (node.declarations.some(isFunction)) check(node);
        };

        return {
            FunctionDeclaration: check,
            MethodDefinition: check,
            'ExportDefaultDeclaration > ArrowFunctionExpression': check,
            'Program > VariableDeclaration': checkVariables,
            'Program > ExportNamedDeclaration > VariableDeclaration':
                checkVariables,
        };
    },
};
