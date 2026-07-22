# Catalyst — Learning Portal

A personal learning and documentation portal for the **Catalyst** initiative.
Beyond completing assigned tasks, this portal is a growing knowledge base:
day-by-day notes, research, progress, and outputs — each as its own page.

Built with **React** + **Vite** + **Tailwind CSS v4**, using a warm, minimal
light theme inspired by Claude AI. TypeScript throughout, with client-side
routing via **React Router** so real-time flows can be layered in later.

## Getting started

```bash
npm install        # install dependencies
npm run dev        # start the dev server at http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # preview the production build
npm run lint       # ESLint
npm run format     # format the codebase with Prettier
npm run typecheck  # type-check without emitting
```

## Project structure

```text
catalyst_fintech/
├── index.html                    # HTML shell (fonts, favicon, #root mount)
├── public/                       # static assets served as-is (favicon)
├── src/
│   ├── main.tsx                  # entry — mounts <App /> in <BrowserRouter>
│   ├── App.tsx                   # route table (see constants/routes.ts)
│   ├── assets/
│   │   ├── catalyst.png
│   │   └── Template.png         # standard-template image (Page 3, Step 2)
│   ├── components/
│   │   ├── Hero.tsx              # landing hero + image lightbox
│   │   ├── ImageZoom.tsx         # reusable click-to-zoom image + lightbox
│   │   ├── icons.tsx             # single source for all inline SVG icons
│   │   └── knowledge-base/       # everything the KB reader is built from
│   │       ├── KbReader.tsx      # header/footer shell; renders children
│   │       ├── AccordionCard.tsx # shared collapsible card primitive
│   │       ├── KbAccordion.tsx   # Page 1 cards from parsed Markdown
│   │       ├── StructureGuide.tsx# Page 2 cards (intro + reason tree)
│   │       ├── ExecutionPlan.tsx # Page 3 roadmap steps + flow diagram
│   │       ├── PageNavMenu.tsx   # "jump to page" dropdown
│   │       ├── LanguageSwitch.tsx# English / Tamil toggle
│   │       └── AiChatMock.tsx    # static AI-assistant preview
│   ├── constants/
│   │   └── routes.ts             # ROUTES — no hard-coded path strings
│   ├── content/
│   │   ├── knowledge-base.md     # Pages 1–2 (// Page N markers)
│   │   └── Page3.md              # Page 3 execution plan (own format)
│   ├── hooks/                    # small reusable hooks
│   │   ├── useDocumentMeta.ts
│   │   ├── useClickOutside.ts
│   │   └── useLockBodyScroll.ts
│   ├── layouts/
│   │   ├── BaseLayout.tsx        # landing shell (decorative background)
│   │   └── DocLayout.tsx         # minimal KB shell
│   ├── lib/
│   │   └── content.ts            # parses the markdown (Vite `?raw` import)
│   ├── pages/                    # one component per route
│   │   ├── Home.tsx
│   │   ├── Page1.tsx             # Purpose (accordion sections)
│   │   ├── Page2.tsx             # Structure (bespoke StructureGuide)
│   │   └── Page3.tsx             # Execution Plan (ExecutionPlan)
│   └── styles/
│       └── global.css            # Tailwind entry + design tokens (@theme)
├── eslint.config.js
├── .prettierrc.json
├── vite.config.ts                # React + Tailwind plugins, `@` → src alias
└── tsconfig.json
```

## Conventions

- **Imports** use the `@/` alias for `src/` (e.g. `import Hero from "@/components/Hero"`).
- **Routes** live in `src/constants/routes.ts`; never hard-code path strings.
- **Icons** live in `src/components/icons.tsx`; add new ones there rather than
  inlining `<svg>` in components.
- **Formatting/linting** are enforced by Prettier + ESLint — run `npm run lint`
  and `npm run format` before committing.

## Design tokens

Theme colors, fonts, and surfaces live in `src/styles/global.css` under the
Tailwind `@theme` block (e.g. `--color-canvas`, `--color-accent`). Reference
them anywhere as `var(--color-accent)` or Tailwind arbitrary values like
`bg-[var(--color-accent)]`. Keep new colors here so every page stays consistent.

## Adding a new page

1. Create a component in `src/pages/`, e.g. `src/pages/Day01.tsx`:

   ```tsx
   import BaseLayout from "@/layouts/BaseLayout";

   export default function Day01() {
     return (
       <BaseLayout title="Day 01 — Notes">
         <main className="mx-auto max-w-3xl px-6 py-16">
           <h1 className="text-3xl font-semibold">Day 01</h1>
           {/* your notes here */}
         </main>
       </BaseLayout>
     );
   }
   ```

2. Add the path to `src/constants/routes.ts`, then register the route in
   `src/App.tsx`:

   ```tsx
   <Route path={ROUTES.day01} element={<Day01 />} />
   ```

   It's then available at `/day-01`.
