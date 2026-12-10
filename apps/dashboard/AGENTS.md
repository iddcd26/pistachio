## Application

- The dashboard uses React, TypeScript, Vite, and React Router in data mode. The browser router is defined outside the React tree in `src/main.tsx`.
- Use the `@/` alias for imports from `src/`.

## UI and styling

- Use Tailwind CSS and the shadcn configuration in `components.json`. Shared UI components live in `src/components/ui/`.
- Theme variables and global styles are in `src/index.css`.
- Keep non-component exports separate from component files for React Fast Refresh; button variants are in `src/components/ui/button-variants.ts`.

## Verification

- Run `npm run lint` and `npm run build` from `apps/dashboard` after changes.
