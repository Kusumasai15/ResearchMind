import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({ showLabel = false, className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`rm-interactive-btn inline-flex items-center justify-center gap-2 h-9 px-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-[#1E293B] hover:border-[#C7D2FE] dark:hover:border-[#435570] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8] ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[#818CF8]" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
      )}
      {showLabel && (
        <span className="text-xs font-medium whitespace-nowrap">
          {isDark ? 'Light' : 'Dark'}
        </span>
      )}
    </button>
  );
}
