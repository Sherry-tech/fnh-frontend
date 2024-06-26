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
