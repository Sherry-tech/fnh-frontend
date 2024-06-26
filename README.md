# Nuxt 3 Minimal Starter

Look at the [Nuxt 3 documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install the dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm run dev

# yarn
yarn dev

# bun
bun run dev
```

## Testing

We are using [Cypress](https://docs.cypress.io/guides/overview/why-cypress) as our testing library. To run a test locally on your machine, follow these steps:

1. Start the dev server with `bun run dev`.
2. Open the Cypress Launchpad with `bun run cy:open`.
3. A browser tab will launch. Select the type of test you wish to run (E2E or Component testing).
4. Choose the browser in which you want to run the test and press the green button.
5. A new browser window will open, listing all the implemented test suites.
6. Click on the test file you want to run.
7. The test suite will start running, and you will be able to see the individual status of each test.

**Useful links:**
* [Get started with E2E testing](https://docs.cypress.io/guides/end-to-end-testing/writing-your-first-end-to-end-test)
* [Get started with Component testing](https://docs.cypress.io/guides/component-testing/getting-started)
* [Get started with Cypress Studio](https://www.cypress.io/blog/2024/01/29/cypress-studio-a-beginners-guide)

## ESLint

You will find the `eslint.config.mjs` in the project root. We are using the [flat config system](https://eslint.org/blog/2022/08/new-config-system-part-1/). By default, the `@nuxt/eslint` module installs the JS, TS and Vue plugins with their recommended rules. For more information, refer to their official [documentation](https://eslint.nuxt.com/packages/module). Start the dev server using `bun run dev` and an ESLint config file will be generated within the `.nuxt` directory.

**Note: Linting will not work unless the `eslint.config.mjs` is generated under the `.nuxt` directory**

```bash
# Only show ESLint warnings & errors
bun run lint

# Automatically fix all ESLint warnings & errors
bun run lint:fix
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm run build

# yarn
yarn build
# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
