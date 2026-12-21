import { AST_NODE_TYPES, type TSESLint } from '@typescript-eslint/utils';
import { hasCast } from './variable-type/has-cast.ts';
import { isLoopVariable } from './variable-type/is-loop-variable.ts';

export const variableType: TSESLint.RuleModule<'missing'> = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: { missing: '{{name}} needs a type' },
    },
    create: (context) => ({
        VariableDeclarator(node) {
            const { id }: typeof node = node;

            if (id.typeAnnotation || hasCast(node) || isLoopVariable(node))
                return;

            context.report({
                node: id,
                messageId: 'missing',
                data: {
                    name:
                        id.type === AST_NODE_TYPES.Identifier
                            ? id.name
                            : 'a destructuring declaration',
                },
            });
        },
    }),
};
