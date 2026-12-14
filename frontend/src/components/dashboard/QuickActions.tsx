
import {
  FileText,
  Layers3,
  CreditCard,
  PackagePlus,
  ArrowUpRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const actions = [
  {
    title: "New Quotation",
    description: "Prepare a customer quotation",
    icon: FileText,
    color: "blue",
    path: "/quotations",
  },
  {
    title: "Create Order",
    description: "Start a confirmed order",
    icon: Layers3,
    color: "purple",
    path: "/orders",
  },
  {
    title: "Record Payment",
    description: "Update customer payments",
    icon: CreditCard,
    color: "green",
    path: "/invoices-payments",
  },
  {
    title: "Add Inventory",
    description: "Update paper stock",
    icon: PackagePlus,
    color: "amber",
    path: "/inventory",
  },
];

const actionStyles: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
  purple:
    "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
  green:
    "bg-green-50 text-green-600 dark:bg-green-950/60 dark:text-green-400",
  amber:
    "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
};

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center gap-2">
        <ArrowUpRight
          size={20}
          className="text-blue-600 dark:text-blue-400"
        />

        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Quick Actions
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              onClick={() => navigate(action.path)}
              className="group flex min-h-[105px] items-center gap-3 rounded-xl border border-slate-100 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:hover:border-slate-600"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${actionStyles[action.color]}`}
              >
                <Icon size={21} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {action.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {action.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
