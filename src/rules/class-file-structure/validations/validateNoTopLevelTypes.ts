import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';
import type { ClassFileValidation } from '../classFileModel';

/**
 * The node types that count as a type declaration for this rule.
 */
const TYPE_DECLARATIONS = new Set<string>([
  AST_NODE_TYPES.TSTypeAliasDeclaration,
  AST_NODE_TYPES.TSInterfaceDeclaration,
  AST_NODE_TYPES.TSEnumDeclaration,
]);

/**
 * Decides whether a top-level statement declares a type, bare or exported.
 *
 * @param statement A top-level statement
 */
const isTypeDeclaration = (statement: TSESTree.ProgramStatement): boolean => {
  const declaration =
    statement.type === AST_NODE_TYPES.ExportNamedDeclaration ? statement.declaration : statement;
  return declaration !== null && TYPE_DECLARATIONS.has(declaration.type);
};

/**
 * Forbids type aliases, interfaces, and enums declared at the top level of a
 * class file, bare or exported. They belong in a types file, such as a
 * sibling `<file name>.types.ts` file.
 *
 * @param context The rule context
 * @param model The shared class file model
 */
export const validateNoTopLevelTypes: ClassFileValidation = (context, model) => {
  for (const statement of model.body) {
    if (isTypeDeclaration(statement)) {
      context.report({ node: statement, messageId: 'noTopLevelType' });
    }
  }
};
