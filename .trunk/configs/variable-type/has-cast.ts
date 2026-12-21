import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

/** Whether the value names the type itself: `= value as Type`. `as const` names none. */
export function hasCast({ init }: TSESTree.VariableDeclarator): boolean {
    if (init?.type !== AST_NODE_TYPES.TSAsExpression) return false;

    const { typeAnnotation }: TSESTree.TSAsExpression = init;

    return !(
        typeAnnotation.type === AST_NODE_TYPES.TSTypeReference &&
        typeAnnotation.typeName.type === AST_NODE_TYPES.Identifier &&
        typeAnnotation.typeName.name === 'const'
    );
}
