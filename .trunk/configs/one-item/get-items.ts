import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';
import type { Item } from './item.ts';

/** The items a top-level statement declares, each with its name node. */
export function getItems(statement: TSESTree.ProgramStatement): Item[] {
    const node: TSESTree.Node =
        ('declaration' in statement && statement.declaration) || statement;

    if (node.type === AST_NODE_TYPES.VariableDeclaration)
        return node.declarations.map(({ id }) => ({ node, id }));
    else if (
        /Declaration$|^TSDeclareFunction$/.test(node.type) &&
        'id' in node &&
        node.id
    )
        return [{ node, id: node.id }];
    else return [];
}
