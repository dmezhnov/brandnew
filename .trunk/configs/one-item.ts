import { basename } from 'node:path';
import { AST_NODE_TYPES, type TSESLint } from '@typescript-eslint/utils';
import { getFileStem } from './one-item/get-file-stem.ts';
import { getItems } from './one-item/get-items.ts';
import type { Item } from './one-item/item.ts';

export const oneItem: TSESLint.RuleModule<
    'misplaced' | 'destructured' | 'missing'
> = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: {
            misplaced:
                '{{name}} belongs in {{stem}}.ts: one item per file, named like the file',
            destructured:
                'a destructuring declaration needs a name: one item per file, named like the file',
            missing: 'no item named like {{stem}}.ts',
        },
    },
    create: (context) => ({
        Program(program) {
            const stem: string = basename(context.filename, '.ts');
            const items: Item[] = program.body.flatMap(getItems);

            if (!items.length)
                context.report({
                    loc: { line: 1, column: 0 },
                    messageId: 'missing',
                    data: { stem },
                });

            for (const { node, id } of items) {
                if (id.type !== AST_NODE_TYPES.Identifier)
                    context.report({ node, messageId: 'destructured' });
                else if (getFileStem(id.name) !== stem)
                    context.report({
                        node,
                        messageId: 'misplaced',
                        data: { name: id.name, stem: getFileStem(id.name) },
                    });
            }
        },
    }),
};
