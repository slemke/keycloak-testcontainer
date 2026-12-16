import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';

export default defineConfig([
	globalIgnores(['dist/', 'coverage/']),
	{
		files: ['**/*.ts'],
		extends: [
			js.configs.recommended,
			tseslint.configs.recommended
		],
		plugins: {
			'@stylistic': stylistic
		},
		rules: {
			'@stylistic/semi': 'error',
			'@stylistic/quotes': ['error', 'single'],
			'prefer-template': 'error',
			'@stylistic/template-curly-spacing': ['error', 'never'],
			'@stylistic/list-style': ['error', {
				singleLine: {
					spacing: 'always'
				},
				overrides: {
					'()': 'off',
					'[]': 'off',
					'<>': 'off',
					ObjectExpression: {
						singleLine: {
							spacing: 'always',
							maxItems: 1
						}
					},
					TSTypeLiteral: {
						singleLine: {
							spacing: 'always',
							maxItems: 1
						}
					}
				}
			}],
			'no-console': 'error'
		}
	}
]);
