# Contributing

## Setup

```sh
git clone <repo>
npm install
npm run build
```

## Development

```sh
npm run dev        # watch mode
npm test           # run tests
npm run test:watch # watch tests
```

## Project Structure

```
src/
├── index.ts          # Public API
├── env-spec.ts       # Schema builders
├── validators.ts     # Validation logic
├── types.ts          # Type definitions
├── errors.ts         # Error classes
├── cli/
│   ├── index.ts      # CLI entry
│   └── commands/     # Command handlers
└── platforms/        # Platform adapters
```

## Guidelines

- **No semicolons** unless required
- **Async/await** over raw promises
- **TypeScript strict mode** — no `any`
- **Tests** required for new features
- **JSDoc** for public API surfaces
- Keep dependencies minimal
- One export per file for tree-shaking

## Adding a Platform Adapter

1. Create `src/platforms/<name>.ts`
2. Export `push`, `pull`, `diff` functions
3. Add to `exports` in `package.json`
4. Add tests
5. Document in `docs/platform-adapters.md`

## Publishing

```sh
npm run build
npm test
npm publish
```
