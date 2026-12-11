import { AST_NODE_TYPES, type TSESLint, type TSESTree } from '@typescript-eslint/utils';
import { newInstanceBinding } from '../../utils/newInstanceBinding';
import type { ClassFileMessageId } from './messages';

/**
 * The rule context, narrowed to this rule's message ids and (empty) options, so
 * every validation module gets fully-typed `context.report` calls.
 */
export type ClassFileRuleContext = Readonly<TSESLint.RuleContext<ClassFileMessageId, []>>;

/**
 * The shared model the orchestrator builds once and hands to every validation.
 */
export type ClassFileModel = {
  body: TSESTree.ProgramStatement[];
  /** Names of the classes declared at the top level of the file. */
  classNames: Set<string>;
};

/**
 * A validation step: inspects the shared model and reports any violations.
 */
export type ClassFileValidation = (context: ClassFileRuleContext, model: ClassFileModel) => void;

/**
 * Collects the names of the classes declared at the top level of a file, bare
 * or exported.
 *
 * @param body The program body
 */
const topLevelClassNames = (body: TSESTree.ProgramStatement[]): Set<string> => {
  const names = new Set<string>();
  for (const statement of body) {
    const declaration =
      statement.type === AST_NODE_TYPES.ExportNamedDeclaration ||
      statement.type === AST_NODE_TYPES.ExportDefaultDeclaration
        ? statement.declaration
        : statement;
    if (declaration?.type === AST_NODE_TYPES.ClassDeclaration && declaration.id) {
      names.add(declaration.id.name);
    }
  }
  return names;
};

/**
 * Decides whether a single top-level statement exports one of the file's
 * classes, either the class itself or an instance of it.
 *
 * @param statement A top-level statement
 * @param classNames Names of the file's top-level classes
 * @param exportableNames Class names plus the names bound to `new` instances of them
 */
const exportsClass = (
  statement: TSESTree.ProgramStatement,
  classNames: Set<string>,
  exportableNames: Set<string>
): boolean => {
  if (statement.type === AST_NODE_TYPES.ExportDefaultDeclaration) {
    const { declaration } = statement;
    return (
      declaration.type === AST_NODE_TYPES.ClassDeclaration ||
      (declaration.type === AST_NODE_TYPES.Identifier && exportableNames.has(declaration.name)) ||
      (declaration.type === AST_NODE_TYPES.NewExpression &&
        declaration.callee.type === AST_NODE_TYPES.Identifier &&
        classNames.has(declaration.callee.name))
    );
  }
  if (statement.type !== AST_NODE_TYPES.ExportNamedDeclaration) {
    return false;
  }
  const { declaration } = statement;
  if (declaration?.type === AST_NODE_TYPES.ClassDeclaration) {
    return true;
  }
  if (declaration?.type === AST_NODE_TYPES.VariableDeclaration) {
    const binding = newInstanceBinding(declaration);
    return binding !== null && classNames.has(binding.className);
  }
  return (
    !statement.source &&
    statement.specifiers.some((specifier) => exportableNames.has(specifier.local.name))
  );
};

/**
 * Builds the shared model when the file exports one of its own classes (or an
 * instance of one), and returns `null` when the file is out of scope.
 *
 * @param program The program node
 */
export const resolveClassFile = (program: TSESTree.Program): ClassFileModel | null => {
  const { body } = program;
  const classNames = topLevelClassNames(body);
  if (classNames.size === 0) {
    return null;
  }

  const exportableNames = new Set(classNames);
  for (const statement of body) {
    if (statement.type === AST_NODE_TYPES.VariableDeclaration) {
      const binding = newInstanceBinding(statement);
      if (binding && classNames.has(binding.className)) {
        exportableNames.add(binding.name);
      }
    }
  }

  const isInScope = body.some((statement) => exportsClass(statement, classNames, exportableNames));
  return isInScope ? { body, classNames } : null;
};
