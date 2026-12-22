/** @type {import("prettier").Config} */
const config = {
	useTabs: true,
	singleQuote: true,
	trailingComma: 'none',
	printWidth: 100,
	plugins: ['prettier-plugin-svelte', 'prettier-plugin-tailwindcss', 'prettier-plugin-astro'],
	overrides: [
		{ files: '*.svelte', options: { parser: 'svelte' } },
		{
			files: '*.astro',
			options: {
				parser: 'astro'
			}
		}
	],
	tailwindStylesheet: './src/styles/global.css',
	semi: false
}

export default config
