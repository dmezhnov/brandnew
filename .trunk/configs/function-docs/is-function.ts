import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

/** Whether the initial value of a variable is a function. */
export const isFunction: ({ init }: TSESTree.VariableDeclarator) => boolean = ({
    init,
}: TSESTree.VariableDeclarator): boolean =>
    init?.type === AST_NODE_TYPES.ArrowFunctionExpression ||
    init?.type === AST_NODE_TYPES.FunctionExpression;
