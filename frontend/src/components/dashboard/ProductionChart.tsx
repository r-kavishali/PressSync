
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const productionData = [
  { name: "Waiting", value: 10, color: "#EAB308" },
  { name: "Printing", value: 12, color: "#3B82F6" },
  { name: "Finishing", value: 8, color: "#22C55E" },
  { name: "Completed", value: 6, color: "#94A3B8" },
];

const totalJobs = productionData.reduce(
  (total, item) => total + item.value,
  0
);

export default function ProductionChart() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Production Status
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Current distribution of production jobs
        </p>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-[220px] w-full min-w-0 sm:w-1/2">
          {totalJobs > 0 ? (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={productionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {productionData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      `${value} jobs`,
                      name,
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900 dark:text-white">
                  {totalJobs}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Total Jobs
                </span>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No production jobs available
            </div>
          )}
        </div>

        <div className="w-full space-y-4 sm:flex-1">
          {productionData.map((item) => {
            const percentage =
              totalJobs > 0
                ? Math.round((item.value / totalJobs) * 100)
                : 0;

            return (
              <div
                key={item.name}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    {item.name}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.value}
                  </span>
                  <span className="ml-1 text-xs text-slate-400">
                    ({percentage}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
