
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Menu,
} from "lucide-react";

type TopbarProps = {
  theme: "light" | "dark";
  toggleTheme: () => void;
  onMenuClick: () => void;
};

export default function Topbar({
  theme,
  toggleTheme,
  onMenuClick,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] w-full items-center justify-between gap-2 border-b border-slate-200 bg-white/90 px-3 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90 sm:px-5 lg:px-6">
      {/* Left section */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        {/* Hamburger: available on every screen */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle navigation sidebar"
          title="Toggle navigation"
          className="shrink-0 rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Menu size={22} />
        </button>

        {/* Search */}
        <div className="hidden w-full max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex dark:border-slate-700 dark:bg-slate-800">
          <Search size={18} className="shrink-0 text-slate-400" />

          <input
            type="text"
            placeholder="Search customers, orders, quotations..."
            aria-label="Search"
            className="w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-white"
          />

          <span className="hidden whitespace-nowrap rounded border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-400 md:inline dark:border-slate-600 dark:bg-slate-700">
            Ctrl + K
          </span>
        </div>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        {/* Theme switch */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light and dark mode"
          className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
        >
          <span
            className={`rounded-full p-1.5 transition sm:p-2 ${
              theme === "light"
                ? "bg-white text-amber-500 shadow-sm"
                : "text-slate-400"
            }`}
          >
            <Sun size={16} />
          </span>

          <span
            className={`rounded-full p-1.5 transition sm:p-2 ${
              theme === "dark"
                ? "bg-slate-700 text-blue-200 shadow-sm"
                : "text-slate-400"
            }`}
          >
            <Moon size={16} />
          </span>
        </button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
        </button>

        <div className="hidden h-8 border-l border-slate-200 sm:block dark:border-slate-700" />

        {/* User profile */}
        <button
          type="button"
          aria-label="Owner profile"
          className="flex items-center gap-1 rounded-xl p-1 transition hover:bg-slate-100 sm:gap-2 sm:p-1.5 dark:hover:bg-slate-800"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 sm:h-9 sm:w-9 dark:bg-blue-900 dark:text-blue-200">
            O
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              Owner
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Administrator
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-slate-400 sm:block"
          />
        </button>
      </div>
    </header>
  );
}
