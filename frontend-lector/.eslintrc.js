module.exports = {
  extends: [
    'eslint:recommended',
    'plugin:vue/vue3-recommended',
    // '@vue/eslint-config-typescript',
    'plugin:@typescript-eslint/recommended',
    'prettier',

    // 'plugin:vue/vue3-recommended',
    // 'eslint:recommended',
    // '@vue/typescript/recommended',
    // // Add under other rules
    // '@vue/prettier',
    // '@vue/prettier/@typescript-eslint',

    // 'eslint:recommended',
    // 'plugin:vue/vue3-essential',
    // '@vue/eslint-config-typescript',
  ],
  // parser: 'vue-eslint-parser',
  // parserOptions: {
  //   ecmaVersion: 'latest',
  //   sourceType: 'module',
  // },

  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    ecmaVersion: 'latest',
    // ecmaVersion: 2021,
    sourceType: 'module',
  },

  plugins: ['@typescript-eslint'],
  // root: true,
}

// module.exports = {
//   root: true,
//   env: {
//     browser: true,
//     es2021: true,
//     node: true,
//   },
//   extends: [
//     'plugin:vue/vue3-recommended',
//     'eslint:recommended',
//     '@vue/typescript/recommended',
//     // Add under other rules
//     '@vue/prettier',
//     '@vue/prettier/@typescript-eslint',
//   ],
//   parserOptions: {
//     ecmaVersion: 2021,
//   },
//   plugins: [],
//   rules: {},
// }
