# CLAUDE.md

`echat` é um protótipo front-end de chat em Next.js (App Router, TypeScript), com dados mockados (sem backend). Usa a mesma stack do projeto `service center`: Next.js 16, React 19, MUI v6 + Emotion, next-intl (pt-BR fixo), zod, zustand, Vitest e Playwright.

## Comandos

```bash
npm run dev       # http://localhost:3000
npm run build
npm run lint
npm test          # vitest
npx tsc --noEmit  # rode `npx next typegen` antes num clone novo (LayoutProps)
```

## Convenções

- Alias `@/*` -> `src/*`. Tema em `src/theme/echatTheme.ts` (tokens Voalle), aplicado por `ThemeRegistry`.
- Estrutura: pasta com o nome do componente, hook `use{Nome}` em `hooks/`, `.tsx` só com JSX (skill `struct-react-voalle`).
- Textos em `messages/pt-BR.json`, consumidos via `useTranslations`.
