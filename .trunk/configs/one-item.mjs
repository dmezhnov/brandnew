import { basename } from 'node:path';

/** The name of an item's file, without the extension. */
const getFileStem = (name) =>
    name
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .replaceAll('_', '-')
        .toLowerCase();

/** The items a top-level statement declares, each with its name node. */
function getItems(statement) {
    const node = statement.declaration ?? statement;

    if (node.type === 'VariableDeclaration')
        return node.declarations.map(({ id }) => ({ node, id }));
    else if (/Declaration$|^TSDeclareFunction$/.test(node.type) && node.id)
        return [{ node, id: node.id }];
    else return [];
}

export default {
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
            const stem = basename(context.filename, '.ts');
            const items = program.body.flatMap(getItems);

            if (!items.length)
                context.report({
                    loc: { line: 1, column: 0 },
                    messageId: 'missing',
                    data: { stem },
                });

            for (const { node, id } of items) {
                if (id.type !== 'Identifier')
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
