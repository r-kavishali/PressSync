
import { useMemo, useState } from "react";
import {
  Search,
  Printer,
  Clock,
  CheckCircle2,
  Layers3,
  Eye,
  X,
} from "lucide-react";

type JobStatus = "Waiting" | "Printing" | "Finishing" | "Completed";

type Job = {
  jobNo: string;
  customer: string;
  description: string;
  quantity: string;
  status: JobStatus;
  dueDate: string;
};

const initialJobs: Job[] = [
  { jobNo: "PS-1045", customer: "Lanka Media Pvt Ltd", description: "Brochure (A4, 4-Page)", quantity: "1,000", status: "Printing", dueDate: "18 Dec 2026" },
  { jobNo: "PS-1044", customer: "Bright Events", description: "Banner (6 ft × 3 ft)", quantity: "2", status: "Finishing", dueDate: "17 Dec 2026" },
  { jobNo: "PS-1043", customer: "Unitech Solutions", description: "Business Cards (Matt, 350 GSM)", quantity: "500", status: "Waiting", dueDate: "19 Dec 2026" },
  { jobNo: "PS-1042", customer: "Green Leaf Academy", description: "Notebook (A5, 100 Pages)", quantity: "300", status: "Printing", dueDate: "18 Dec 2026" },
  { jobNo: "PS-1041", customer: "Swift Marketing", description: "Flyer (A5, Double Sided)", quantity: "2,000", status: "Completed", dueDate: "16 Dec 2026" },
  { jobNo: "PS-1040", customer: "City Bookshop", description: "Booklet (A5, 24 Pages)", quantity: "750", status: "Waiting", dueDate: "20 Dec 2026" },
];

const statuses: JobStatus[] = [
  "Waiting",
  "Printing",
  "Finishing",
  "Completed",
];

const badgeStyles: Record<JobStatus, string> = {
  Waiting: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Printing: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  Finishing: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  Completed: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
};

export default function ProductionPage() {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const counts = useMemo(() => ({
    Total: jobs.length,
    Waiting: jobs.filter((job) => job.status === "Waiting").length,
    "In Progress": jobs.filter((job) => job.status === "Printing" || job.status === "Finishing").length,
    Completed: jobs.filter((job) => job.status === "Completed").length,
  }), [jobs]);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      `${job.jobNo} ${job.customer} ${job.description}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || job.status === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = (jobNo: string, status: JobStatus) => {
    setJobs((current) =>
      current.map((job) =>
        job.jobNo === jobNo ? { ...job, status } : job
      )
    );

    setSelectedJob((current) =>
      current?.jobNo === jobNo ? { ...current, status } : current
    );
  };

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-7">
      <section>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Production Management
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Monitor production jobs and manage their progress.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Jobs", value: counts.Total, icon: Layers3, color: "text-blue-600" },
          { label: "Waiting", value: counts.Waiting, icon: Clock, color: "text-amber-600" },
          { label: "In Progress", value: counts["In Progress"], icon: Printer, color: "text-indigo-600" },
          { label: "Completed", value: counts.Completed, icon: CheckCircle2, color: "text-green-600" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                <Icon size={20} className={item.color} />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{item.value}</p>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Production Jobs</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {filteredJobs.length} jobs displayed
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search jobs or customers..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:w-64"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="All">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
              <tr>
                {["Job No.", "Customer", "Description", "Quantity", "Due Date", "Status", "Action"].map((heading) => (
                  <th key={heading} className="px-5 py-4 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredJobs.map((job) => (
                <tr key={job.jobNo} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">{job.jobNo}</td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{job.customer}</td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{job.description}</td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{job.quantity}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-300">{job.dueDate}</td>
                  <td className="px-5 py-4">
                    <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${badgeStyles[job.status]}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedJob(job)}
                      className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      <Eye size={16} /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500 dark:text-slate-400">
                    No production jobs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Production Job Details</h2>
              <button type="button" onClick={() => setSelectedJob(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div><p className="text-slate-500 dark:text-slate-400">Job Number</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{selectedJob.jobNo}</p></div>
              <div><p className="text-slate-500 dark:text-slate-400">Customer</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{selectedJob.customer}</p></div>
              <div><p className="text-slate-500 dark:text-slate-400">Description</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{selectedJob.description}</p></div>
              <div><p className="text-slate-500 dark:text-slate-400">Quantity</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{selectedJob.quantity}</p></div>
              <div><p className="text-slate-500 dark:text-slate-400">Due Date</p><p className="mt-1 font-semibold text-slate-900 dark:text-white">{selectedJob.dueDate}</p></div>

              <div>
                <label htmlFor="job-status" className="font-medium text-slate-700 dark:text-slate-300">Update Production Status</label>
                <select
                  id="job-status"
                  value={selectedJob.status}
                  onChange={(event) => updateStatus(selectedJob.jobNo, event.target.value as JobStatus)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Done
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
