import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

/**
 * Reads a variable declaration as a `const <name> = new <ClassName>(...)`
 * binding, or returns `null` when the declaration has any other shape.
 *
 * @param node The variable declaration statement
 */
export const newInstanceBinding = (
  node: TSESTree.VariableDeclaration
): {
  name: string;
  className: string;
  declarator: TSESTree.LetOrConstOrVarDeclarator;
} | null => {
  if (node.kind !== 'const' || node.declarations.length !== 1) {
    return null;
  }
  const [declarator] = node.declarations;
  const { id, init } = declarator;
  if (
    id.type !== AST_NODE_TYPES.Identifier ||
    init?.type !== AST_NODE_TYPES.NewExpression ||
    init.callee.type !== AST_NODE_TYPES.Identifier
  ) {
    return null;
  }
  return { name: id.name, className: init.callee.name, declarator };
};
