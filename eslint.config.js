// Lints the React registry and the admin package for the Rules of React and the React Compiler's rules only.
// typescript-eslint needs the TypeScript 6 API: `typescript` is @typescript/typescript6,
// while `tsc` (type-check) comes from TypeScript 7 (@typescript/native).
import tsParser from '@typescript-eslint/parser'
import reactHooks from 'eslint-plugin-react-hooks'

export default [
  {
    files: ['registry/**/*.{ts,tsx}', 'packages/admin/src/**/*.{ts,tsx}'],
    languageOptions: { parser: tsParser },
    ...reactHooks.configs.flat.recommended
  }
]
