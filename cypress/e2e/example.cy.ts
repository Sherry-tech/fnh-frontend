// https://on.cypress.io/api
// https://docs.cypress.io/guides/references/assertions
// https://docs.cypress.io/guides/references/cypress-studio
// https://docs.cypress.io/guides/guides/network-requests
// https://docs.cypress.io/guides/continuous-integration/circleci
// https://docs.cypress.io/guides/references/best-practices

describe('My First Test', () => {
	it('Visits the app root url', () => {
		cy.visit('/')
		cy.contains('div', 'Welcome to Metru')
	})
})