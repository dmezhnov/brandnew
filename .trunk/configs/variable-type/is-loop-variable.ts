import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

/** Whether it is the variable of a for-of or for-in loop: TypeScript allows no type there. */
export function isLoopVariable({
    parent,
}: TSESTree.VariableDeclarator): boolean {
    const loop: TSESTree.Node = parent.parent;

    return (
        (loop.type === AST_NODE_TYPES.ForOfStatement ||
            loop.type === AST_NODE_TYPES.ForInStatement) &&
        loop.left === parent
    );
}
