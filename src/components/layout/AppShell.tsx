import type { ReactNode } from "react";
import CodeBackground from "./CodeBackground";
import Sidebar from "./Sidebar";
import StorageErrorBanner from "./StorageErrorBanner";
import StatusBar from "./StatusBar";
import TopBar from "./TopBar";

type AppShellProps = {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  children: ReactNode;
};

// The frame around every page: side rail, top bar, status bar and the
// background. The page itself goes in the middle.
function AppShell({ theme, onToggleTheme, children }: AppShellProps) {
  return (
    <div className="app-background relative flex min-h-screen text-slate-950 dark:text-slate-100 lg:h-dvh lg:overflow-hidden">
      {/* The first thing a keyboard user reaches. It stays hidden until it
          receives focus, then lets them jump past the menus to the page. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-slate-950 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:bg-white dark:focus:text-slate-950"
      >
        Skip to main content
      </a>

      <CodeBackground />

      <Sidebar />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:min-h-0">
        <TopBar theme={theme} onToggleTheme={onToggleTheme} />

        <StorageErrorBanner />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 flex-col p-3 outline-none lg:min-h-0"
        >
          {children}
        </main>

        <StatusBar />
      </div>
    </div>
  );
}

export default AppShell;
