/** Whether the initial value of a variable is a function. */
const isFunction = ({ init }) =>
    /^(ArrowFunction|Function)Expression$/.test(init?.type);

export default {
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
        const check = (node) => {
            const isExported = /^Export/.test(node.parent.type);
            const statement = isExported ? node.parent : node;
            const comments = context.sourceCode.getCommentsBefore(statement);

            if (
                !comments.some(
                    ({ type, value }) =>
                        type === 'Block' && /^\*[^]*[^\s*]/.test(value),
                )
            )
                context.report({ node, messageId: 'missing' });
        };

        /** Checks a declaration of variables when it holds a function. */
        const checkVariables = (node) => {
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
