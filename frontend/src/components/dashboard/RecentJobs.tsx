
import { Layers3 } from "lucide-react";

type JobStatus = "Printing" | "Finishing" | "Waiting" | "Completed";

type Job = {
  jobNo: string;
  customer: string;
  description: string;
  quantity: string;
  status: JobStatus;
  dueDate: string;
};

const recentJobs: Job[] = [
  {
    jobNo: "PS-1045",
    customer: "Lanka Media Pvt Ltd",
    description: "Brochure (A4, 4-Page)",
    quantity: "1,000",
    status: "Printing",
    dueDate: "10 Dec 2026",
  },
  {
    jobNo: "PS-1044",
    customer: "Bright Events",
    description: "Banner (6 ft × 3 ft)",
    quantity: "2",
    status: "Finishing",
    dueDate: "9 Dec 2026",
  },
  {
    jobNo: "PS-1043",
    customer: "Unitech Solutions",
    description: "Business Cards (Matt, 350 GSM)",
    quantity: "500",
    status: "Waiting",
    dueDate: "12 Dec 2026",
  },
  {
    jobNo: "PS-1042",
    customer: "Green Leaf Academy",
    description: "Notebook (A5, 100 Pages)",
    quantity: "300",
    status: "Printing",
    dueDate: "10 Dec 2026",
  },
  {
    jobNo: "PS-1041",
    customer: "Swift Marketing",
    description: "Flyer (A5, Double Sided)",
    quantity: "2,000",
    status: "Completed",
    dueDate: "8 Dec 2026",
  },
];

const statusStyles: Record<JobStatus, string> = {
  Printing:
    "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  Finishing:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  Waiting:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Completed:
    "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
};

function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

export default function RecentJobs() {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

      {/* Heading */}
      <div className="flex items-center justify-between gap-3 p-5">
        <div className="flex min-w-0 items-center gap-3">
          <Layers3
            size={21}
            className="shrink-0 text-blue-600 dark:text-blue-400"
          />

          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Print Jobs
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Latest production activity
            </p>
          </div>
        </div>

        <button
          type="button"
          className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
        >
          View All
        </button>
      </div>

      {/* Desktop and tablet table */}
      <div className="hidden md:block">
        <table className="w-full table-fixed text-left text-xs">
          <colgroup>
            <col className="w-[13%]" />
            <col className="w-[20%]" />
            <col className="w-[25%]" />
            <col className="w-[10%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
          </colgroup>

          <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <tr>
              <th className="px-2 py-3 font-semibold lg:px-3">
                Job No.
              </th>
              <th className="px-2 py-3 font-semibold lg:px-3">
                Customer
              </th>
              <th className="px-2 py-3 font-semibold lg:px-3">
                Item / Description
              </th>
              <th className="px-2 py-3 font-semibold lg:px-3">
                Qty.
              </th>
              <th className="px-2 py-3 font-semibold lg:px-3">
                Status
              </th>
              <th className="px-2 py-3 font-semibold lg:px-3">
                Due Date
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentJobs.map((job) => (
              <tr
                key={job.jobNo}
                className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <td className="truncate px-2 py-4 font-semibold text-slate-800 dark:text-slate-200 lg:px-3">
                  {job.jobNo}
                </td>

                <td
                  title={job.customer}
                  className="truncate px-2 py-4 text-slate-600 dark:text-slate-300 lg:px-3"
                >
                  {job.customer}
                </td>

                <td
                  title={job.description}
                  className="truncate px-2 py-4 text-slate-600 dark:text-slate-300 lg:px-3"
                >
                  {job.description}
                </td>

                <td className="truncate px-2 py-4 text-slate-600 dark:text-slate-300 lg:px-3">
                  {job.quantity}
                </td>

                <td className="px-2 py-4 lg:px-3">
                  <StatusBadge status={job.status} />
                </td>

                <td className="whitespace-nowrap px-2 py-4 text-slate-600 dark:text-slate-300 lg:px-3">
                  {job.dueDate}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile job cards */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
        {recentJobs.map((job) => (
          <article
            key={job.jobNo}
            className="space-y-3 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {job.jobNo}
              </span>

              <StatusBadge status={job.status} />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {job.customer}
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {job.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>Quantity: {job.quantity}</span>
              <span>Due: {job.dueDate}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
