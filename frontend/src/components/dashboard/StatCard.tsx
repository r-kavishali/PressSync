
import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  color: "blue" | "red" | "purple";
  onClick: () => void;
};

const colorStyles = {
  blue: {
    icon: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
    border: "border-blue-100 dark:border-blue-900/50",
  },
  red: {
    icon: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",
    border: "border-red-100 dark:border-red-900/50",
  },
  purple: {
    icon: "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400",
    border: "border-violet-100 dark:border-violet-900/50",
  },
};

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  onClick,
}: StatCardProps) {
  const styles = colorStyles[color];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border ${styles.border} bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-slate-900`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${styles.icon}`}>
          <Icon size={23} strokeWidth={1.8} />
        </div>
      </div>
    </button>
  );
}
