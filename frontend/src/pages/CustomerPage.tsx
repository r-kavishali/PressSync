
import { useMemo, useState } from "react";

type CustomerStatus = "Active" | "Inactive";

type Customer = {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  status: CustomerStatus;
  joined: string;
};

const initialCustomers: Customer[] = [
  {
    id: 1,
    name: "John Perera",
    company: "Perera Holdings",
    email: "john@pereraholdings.com",
    phone: "077 123 4567",
    address: "Colombo, Sri Lanka",
    status: "Active",
    joined: "12 Dec 2026",
  },
  {
    id: 2,
    name: "Sarah Fernando",
    company: "SF Enterprises",
    email: "sarah@sfenterprises.com",
    phone: "071 234 5678",
    address: "Kandy, Sri Lanka",
    status: "Active",
    joined: "10 Dec 2026",
  },
  {
    id: 3,
    name: "Michael Silva",
    company: "Silva Traders",
    email: "michael@silvatraders.com",
    phone: "076 345 6789",
    address: "Galle, Sri Lanka",
    status: "Inactive",
    joined: "08 Dec 2026",
  },
  {
    id: 4,
    name: "Amanda Raj",
    company: "AR Designs",
    email: "amanda@ardesigns.com",
    phone: "075 456 7890",
    address: "Negombo, Sri Lanka",
    status: "Active",
    joined: "05 Dec 2026",
  },
  {
    id: 5,
    name: "David Kumar",
    company: "DK Solutions",
    email: "david@dksolutions.com",
    phone: "078 567 8901",
    address: "Jaffna, Sri Lanka",
    status: "Active",
    joined: "02 Dec 2026",
  },
];

const emptyForm = {
  name: "",
  company: "",
  email: "",
  phone: "",
  address: "",
};

export default function CustomerPage() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState<"add" | "edit" | "view" | null>(null);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);

  const activeCount = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const inactiveCount = customers.length - activeCount;

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch = [
        customer.name,
        customer.company,
        customer.email,
        customer.phone,
      ].some((value) => value.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        filter === "All" || customer.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, filter]);

  const openAddModal = () => {
    setSelected(null);
    setForm(emptyForm);
    setModal("add");
  };

  const openEditModal = (customer: Customer) => {
    setSelected(customer);
    setForm({
      name: customer.name,
      company: customer.company,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
    });
    setModal("edit");
  };

  const saveCustomer = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (modal === "add") {
      const newCustomer: Customer = {
        id: Date.now(),
        ...form,
        status: "Active",
        joined: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };

      setCustomers((previous) => [newCustomer, ...previous]);
    }

    if (modal === "edit" && selected) {
      setCustomers((previous) =>
        previous.map((customer) =>
          customer.id === selected.id
            ? { ...customer, ...form }
            : customer
        )
      );
    }

    setModal(null);
    setSelected(null);
    setForm(emptyForm);
  };

  const toggleStatus = (customer: Customer) => {
    setCustomers((previous) =>
      previous.map((item) =>
        item.id === customer.id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );

    if (selected?.id === customer.id) {
      setSelected({
        ...customer,
        status: customer.status === "Active" ? "Inactive" : "Active",
      });
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-blue-900";

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Customers
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your customer information and relationships.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Add Customer
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Customers", value: customers.length, icon: "👥" },
          { label: "Active Customers", value: activeCount, icon: "✓" },
          { label: "Inactive Customers", value: inactiveCount, icon: "◷" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {item.label}
              </p>
              <span className="text-xl">{item.icon}</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Customer Directory
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Search and manage registered customers.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customers..."
              className={inputClass + " sm:w-64"}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className={inputClass + " sm:w-36"}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Company</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Joined</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {customer.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {customer.address}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-gray-700 dark:text-gray-300">
                      {customer.email}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {customer.phone}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                    {customer.company || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        customer.status === "Active"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {customer.joined}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => {
                          setSelected(customer);
                          setModal("view");
                        }}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        View
                      </button>
                      <button
                        onClick={() => openEditModal(customer)}
                        className="font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300"
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    No customers found. Try another search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-700">
          Showing {filteredCustomers.length} of {customers.length} customers
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {modal === "add"
                  ? "Add Customer"
                  : modal === "edit"
                    ? "Edit Customer"
                    : "Customer Details"}
              </h2>
              <button
                onClick={() => setModal(null)}
                className="text-xl text-gray-400 hover:text-gray-700"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {modal === "view" && selected ? (
              <div className="space-y-4">
                {[
                  ["Name", selected.name],
                  ["Company", selected.company || "—"],
                  ["Email", selected.email],
                  ["Phone", selected.phone],
                  ["Address", selected.address],
                  ["Joined", selected.joined],
                  ["Status", selected.status],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                      {value}
                    </p>
                  </div>
                ))}

                <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
                  <button
                    onClick={() => toggleStatus(selected)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-600 dark:text-gray-200"
                  >
                    {selected.status === "Active"
                      ? "Deactivate"
                      : "Activate"}
                  </button>
                  <button
                    onClick={() => openEditModal(selected)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Edit Customer
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={saveCustomer} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Customer Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    className={inputClass}
                    placeholder="Enter customer name"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Company
                  </label>
                  <input
                    value={form.company}
                    onChange={(event) =>
                      setForm({ ...form, company: event.target.value })
                    }
                    className={inputClass}
                    placeholder="Company name"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    className={inputClass}
                    placeholder="customer@example.com"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Phone *
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    className={inputClass}
                    placeholder="077 123 4567"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Address
                  </label>
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={(event) =>
                      setForm({ ...form, address: event.target.value })
                    }
                    className={inputClass}
                    placeholder="Customer address"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-600 dark:text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    {modal === "add" ? "Save Customer" : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
