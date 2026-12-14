
import {
  Printer,
  Clock3,
  CreditCard,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import StatCard from "./StatCard";

const summaryData = [
  {
    title: "Pending Jobs",
    value: "12",
    description: "Jobs waiting to start",
    icon: Printer,
    color: "blue" as const,
    path: "/production?status=waiting",
  },
  {
    title: "Delayed Jobs",
    value: "3",
    description: "Jobs past their due date",
    icon: Clock3,
    color: "red" as const,
    path: "/production?filter=delayed",
  },
  {
    title: "Outstanding Payments",
    value: "LKR 412,500",
    description: "Remaining invoice balances",
    icon: CreditCard,
    color: "purple" as const,
    path: "/invoices-payments?filter=outstanding",
  },
];

export default function SummaryCards() {
  const navigate = useNavigate();

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {summaryData.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          description={item.description}
          icon={item.icon}
          color={item.color}
          onClick={() => navigate(item.path)}
        />
      ))}
    </section>
  );
}
