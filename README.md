# Pennywise Expense Tracker

A small, responsive expense tracker for recording daily spending. It supports
adding, editing, and deleting expenses; filtering by month and category; and
viewing overall and per-category totals. Expenses are saved in the browser so
they remain after a refresh.

## Technology and languages

| Part | Technology | What it does |
| --- | --- | --- |
| Programming language | TypeScript | Adds types to the application code and helps catch mistakes during development. |
| UI framework | React | Builds the page from reusable components and manages changing UI state. |
| Markup | JSX in `.tsx` files and HTML | Describes the interface rendered by React. |
| Styling | CSS | Controls layout, colors, and responsive behavior. |
| Development/build tool | Vite | Runs the local development server and builds the app for production. |
| Data storage | Browser `localStorage` | Saves expense data in this browser; there is no remote database. |

The browser runs the JavaScript generated from the TypeScript source. React is
the front-end framework. **This project does not have a back end**: it has no
server, API, account system, or cloud database. Data saved in localStorage is
specific to this browser and browser profile.

## How the app is organized

```text
Expense Tracker/
├── public/                 Static files served as-is
├── src/
│   ├── assets/             Images and logos from the starter template
│   ├── components/         Reusable parts of the user interface
│   ├── types/              TypeScript data types
│   ├── utils/              Storage and formatting helpers
│   ├── App.tsx             Main app state and component composition
│   ├── App.css             App layout and component styles
│   ├── index.css           Global styles
│   └── main.tsx            React entry point
├── index.html              HTML shell that hosts the React app
├── package.json            Dependencies and npm commands
├── package-lock.json       Exact dependency versions for installs
├── vite.config.ts          Vite configuration
├── tsconfig*.json          TypeScript configuration
├── .gitignore              Files and folders Git should ignore
└── .oxlintrc.json          Oxlint rules
```

### Front-end source files

- [`src/main.tsx`](./src/main.tsx) starts React and renders the app into the
  `root` element from `index.html`.
- [`src/App.tsx`](./src/App.tsx) owns the expense list and filter selections.
  It passes data and event-handler functions to child components, derives the
  filtered expenses, and coordinates saving changes.
- [`src/components/ExpenseForm.tsx`](./src/components/ExpenseForm.tsx) contains
  the controlled form for adding and editing expenses.
- [`src/components/ExpenseList.tsx`](./src/components/ExpenseList.tsx) displays
  expenses and provides edit and delete buttons.
- [`src/components/ExpenseFilters.tsx`](./src/components/ExpenseFilters.tsx)
  contains the month and category selectors.
- [`src/components/ExpenseSummary.tsx`](./src/components/ExpenseSummary.tsx)
  calculates overall spending and totals for categories with expenses.
- [`src/types/expense.ts`](./src/types/expense.ts) defines the `Expense` shape
  and the fixed starter categories.
- [`src/utils/expenseStorage.ts`](./src/utils/expenseStorage.ts) reads and
  writes expenses in localStorage and checks loaded data.
- [`src/utils/formatCurrency.ts`](./src/utils/formatCurrency.ts) formats
  amounts as Philippine pesos (PHP).
- [`src/App.css`](./src/App.css) styles the app layout and components.
- [`src/index.css`](./src/index.css) applies global page styles.

### Back end

There are **no back-end files** in this project. The app runs in the browser.
`src/utils/expenseStorage.ts` uses the browser's localStorage API; despite the
name, it is not a server-side storage service.

## Other important files and folders

- `public/` has static files such as `favicon.svg` and `icons.svg`.
- `src/assets/` contains the starter template's image and logo files. The
  expense tracker UI does not currently use them.
- `index.html` is the page shell; React renders inside its `#root` element.
- `package.json` lists React, React DOM, TypeScript, Vite, and Oxlint, along
  with scripts such as `npm run dev` and `npm run build`.
- `package-lock.json` records the dependency versions used by npm. Keep it
  with the source when sharing the project.
- `vite.config.ts` enables Vite's React plugin.
- `tsconfig.json`, `tsconfig.app.json`, and `tsconfig.node.json` configure
  TypeScript for the project and its Vite configuration.

## Hidden and generated files: what to show

Files beginning with a dot are often called hidden or dotfiles. In this
project's root:

- `.gitignore` is safe to show. It tells Git to exclude generated folders and
  local-only files; it is not a secret file.
- `.oxlintrc.json` is safe to show. It configures the Oxlint code linter.
- There is currently **no `.env` file**. The app does not use API keys or
  back-end credentials.

For a portfolio, show the source code, `public/`, configuration, and this
README. You normally do not need to include:

- `node_modules/` — packages installed by npm; it is large and can be
  recreated with `npm install`.
- `dist/` — generated production output from a build; it can be recreated
  with `npm run build`.

Both generated folders are listed in `.gitignore`. They are not secret, but
they are not source code. If you later add credentials or private settings,
put them in a local `.env` file, add that file to `.gitignore`, and never
publish its contents. Use fake expenses in public screenshots; actual expense
records are saved in your browser's localStorage, not in this source folder.

## Run the project

From this folder, run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Useful additional commands:

```bash
npm run build
npm run lint
npm run preview
```

## How to describe the design

The main `App` component owns the expense data. The form sends a typed expense
to `App`, which updates the list for add, edit, or delete and saves the updated
list to localStorage. Month and category selections are used to derive one
filtered list; both the expense list and summary use that same result. This
keeps the displayed expenses and totals consistent without a database or
server.
