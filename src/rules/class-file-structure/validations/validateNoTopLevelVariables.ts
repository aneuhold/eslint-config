import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import { newInstanceBinding } from '../../../utils/newInstanceBinding';
import type { ClassFileValidation } from '../classFileModel';

/**
 * Forbids variables declared at the top level of a class file, both exported
 * named declarations (`export const x = ...`) and bare ones. Constants belong
 * inside the class as private static or instance fields. The sole exception is
 * a bare singleton binding of one of the file's classes, such as
 * `const fooService = new FooService();`.
 *
 * @param context The rule context
 * @param model The shared class file model
 */
export const validateNoTopLevelVariables: ClassFileValidation = (context, model) => {
  for (const statement of model.body) {
    if (
      statement.type === AST_NODE_TYPES.ExportNamedDeclaration &&
      statement.declaration?.type === AST_NODE_TYPES.VariableDeclaration
    ) {
      context.report({ node: statement, messageId: 'noTopLevelVariable' });
      continue;
    }

    if (statement.type !== AST_NODE_TYPES.VariableDeclaration) {
      continue;
    }
    const binding = newInstanceBinding(statement);
    if (!binding || !model.classNames.has(binding.className)) {
      context.report({ node: statement, messageId: 'noTopLevelVariable' });
    }
  }
};
