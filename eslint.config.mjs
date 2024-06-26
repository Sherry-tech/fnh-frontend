import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({})
	.append
// ...append other flat config items
	()
	.prepend
// ...prepend other flat config items before the base config
	()
// override a specific config item based on their name
	.override(
		'nuxt/vue/rules',
		{
			rules: {
				'vue/attribute-hyphenation': 'off',
				'vue/multi-word-component-names': 'off',
			},
		},
		// 'nuxt/typescript', // specify the name of the target config, or index
		// {
		// 	rules: {
		// 		// ...override the rules
		// 		'@typescript-eslint/no-unsafe-assignment': 'off',
		// 	},
		// },
	)
// an so on, operations are chainable