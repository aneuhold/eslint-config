import { createRule } from '../../utils/createRule';
import { type ClassFileValidation, resolveClassFile } from './classFileModel';
import { messages } from './messages';
import { validateNoTopLevelFunctions } from './validations/validateNoTopLevelFunctions';
import { validateNoTopLevelTypes } from './validations/validateNoTopLevelTypes';
import { validateNoTopLevelVariables } from './validations/validateNoTopLevelVariables';

/**
 * Validations that run on every in-scope file, in order. Each lives in its own
 * `validations/validate<Concern>.ts` module and reports against the shared
 * model.
 */
const validations: ClassFileValidation[] = [
  validateNoTopLevelFunctions,
  validateNoTopLevelVariables,
  validateNoTopLevelTypes,
];

/**
 * Keeps a file that exports a class focused on that class: no functions,
 * variables, or types declared beside it at the top level.
 */
export const classFileStructure = createRule({
  name: 'class-file-structure',
  meta: {
    type: 'problem',
    docs: {
      description:
        'A file that exports a class must not declare top-level functions, variables, or types outside the class.',
    },
    messages,
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    if (context.filename.endsWith('.d.ts')) {
      return {};
    }
    return {
      'Program:exit'(program) {
        const model = resolveClassFile(program);
        if (!model) {
          return;
        }
        for (const validate of validations) {
          validate(context, model);
        }
      },
    };
  },
});
