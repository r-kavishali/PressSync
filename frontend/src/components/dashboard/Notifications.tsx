
import {
  FileText,
  CircleCheck,
  AlertTriangle,
  Printer,
  Bell,
} from "lucide-react";

const notifications = [
  {
    id: 1,
    title: "Production update",
    message: "Order #PS-1045 moved to Printing.",
    time: "10 minutes ago",
    icon: Printer,
    color: "blue",
  },
  {
    id: 2,
    title: "Payment received",
    message: "LKR 125,000 received for INV-0783.",
    time: "32 minutes ago",
    icon: CircleCheck,
    color: "green",
  },
  {
    id: 3,
    title: "Low paper stock",
    message: "Art Card 300 GSM stock is running low.",
    time: "1 hour ago",
    icon: AlertTriangle,
    color: "amber",
  },
  {
    id: 4,
    title: "Job completed",
    message: "Order #PS-1041 is ready for delivery.",
    time: "2 hours ago",
    icon: FileText,
    color: "blue",
  },
];

const iconStyles: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  green: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
};

export default function Notifications() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

      {/* Heading */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell
            size={20}
            className="text-slate-800 dark:text-white"
          />

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Notifications
          </h2>
        </div>

        <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
          View All
        </button>
      </div>

      {/* Notification list */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {notifications.map((notification) => {
          const Icon = notification.icon;

          return (
            <div
              key={notification.id}
              className="flex gap-3 py-4 first:pt-1 last:pb-1"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyles[notification.color]}`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {notification.title}
                </h3>

                <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-400">
                  {notification.message}
                </p>

                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                  {notification.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
