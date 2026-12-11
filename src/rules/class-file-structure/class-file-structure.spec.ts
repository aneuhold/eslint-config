import { RuleTester } from '@typescript-eslint/rule-tester';
import { setupEslintRuleTester } from '../../utils/eslintTestSetup';
import { joinLines } from '../../utils/joinLines';
import { classFileStructure } from './class-file-structure';

setupEslintRuleTester();

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  },
});

ruleTester.run('class-file-structure', classFileStructure, {
  valid: [
    // Only imports and an exported class.
    { code: joinLines(`import { Bar } from './types';`, `export class Foo { #bar?: Bar; }`) },
    // Singleton service: the class is not exported, its instance is.
    {
      code: joinLines(
        `class FooService {}`,
        `const fooService = new FooService();`,
        `export default fooService;`
      ),
    },
    // Type-only re-exports carry no declarations.
    { code: joinLines(`export class Foo {}`, `export type { Bar } from './types';`) },
    // A file whose class is not exported is out of scope.
    { code: joinLines(`class Foo {}`, `export const make = () => new Foo();`, `type A = string;`) },
    // A file with no class is out of scope.
    { code: joinLines(`export const value = 1;`, `export type A = string;`) },
    // Declaration files are out of scope.
    { filename: 'env.d.ts', code: joinLines(`export type A = string;`, `export class Foo {}`) },
  ],
  invalid: [
    // A top-level function declaration.
    {
      code: joinLines(`export class Foo {}`, `function helper() {}`),
      errors: [{ messageId: 'noTopLevelFunction' }],
    },
    // An exported function declaration.
    {
      code: joinLines(`export class Foo {}`, `export function helper() {}`),
      errors: [{ messageId: 'noTopLevelFunction' }],
    },
    // A top-level constant.
    {
      code: joinLines(`export default class Foo {}`, `const MAX = 5;`),
      errors: [{ messageId: 'noTopLevelVariable' }],
    },
    // A top-level arrow function constant.
    {
      code: joinLines(`class Foo {}`, `const helper = () => {};`, `export { Foo };`),
      errors: [{ messageId: 'noTopLevelVariable' }],
    },
    // An exported constant, even next to a singleton service.
    {
      code: joinLines(
        `class FooService {}`,
        `export const value = 1;`,
        `const fooService = new FooService();`,
        `export default fooService;`
      ),
      errors: [{ messageId: 'noTopLevelVariable' }],
    },
    // An instance of a class from another file is a plain variable.
    {
      code: joinLines(
        `import { Bar } from './Bar';`,
        `export class Foo {}`,
        `const bar = new Bar();`
      ),
      errors: [{ messageId: 'noTopLevelVariable' }],
    },
    // Type aliases, interfaces, and enums, bare or exported.
    {
      code: joinLines(
        `export class Foo {}`,
        `type A = string;`,
        `export interface B { a: A }`,
        `export enum C { D = 'D' }`
      ),
      errors: [
        { messageId: 'noTopLevelType' },
        { messageId: 'noTopLevelType' },
        { messageId: 'noTopLevelType' },
      ],
    },
    // A class in a `types.ts` file is held to the same check.
    {
      filename: 'types.ts',
      code: joinLines(`export type A = string;`, `export class FooError {}`),
      errors: [{ messageId: 'noTopLevelType' }],
    },
    // An inline default-exported instance puts the file in scope.
    {
      code: joinLines(
        `class FooService {}`,
        `type A = string;`,
        `export default new FooService();`
      ),
      errors: [{ messageId: 'noTopLevelType' }],
    },
  ],
});
