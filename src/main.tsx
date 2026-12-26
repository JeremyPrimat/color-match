import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ColorMatch } from './ColorMatch';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 py-6">
      <header className="mb-10 flex items-center justify-between gap-4 md:mb-14">
        <p className="flex items-center gap-2.5 font-semibold">
          <span className="size-4 rounded-full bg-accent" aria-hidden="true" />
          Color Match
        </p>
        <a href="https://github.com/JeremyPrimat/color-match" className="text-sm text-muted hover:text-foreground">
          Source on GitHub
        </a>
      </header>
      <main className="flex-1">
        <ColorMatch />
      </main>
      <footer className="mt-14 text-sm text-muted">
        Logos belong to their respective owners. This is a fan game, with no affiliation or endorsement.
      </footer>
    </div>
  </StrictMode>,
);
