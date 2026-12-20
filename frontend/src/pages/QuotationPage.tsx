
import { useMemo, useState, type FormEvent } from "react";

type Status = "Draft" | "Sent" | "Accepted" | "Rejected";

type LineItem = {
  id: number;
  description: string;
  specifications: string;
  quantity: number;
  unitPrice: number;
};

type QuotationForm = {
  customer: string;
  issued: string;
  validUntil: string;
  items: LineItem[];
  notes: string;
};

type Quotation = QuotationForm & {
  id: string;
  status: Status;
  orderRef?: string;
};

const customers = [
  "John Perera — Perera Holdings",
  "Sarah Fernando — SF Enterprises",
  "Amanda Raj — AR Designs",
  "David Kumar — DK Solutions",
];

const statuses: Status[] = [
  "Draft",
  "Sent",
  "Accepted",
  "Rejected",
];

const money = (value: number) =>
  "LKR " +
  value.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const lineTotal = (item: LineItem) =>
  (Math.round(item.unitPrice * 100) * item.quantity) / 100;

const quotationTotal = (items: LineItem[]) =>
  items.reduce(
    (sum, item) =>
      sum + Math.round(item.unitPrice * 100) * item.quantity,
    0
  ) / 100;

const dateString = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const today = () => dateString(new Date());

const validityDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return dateString(date);
};

const formatDate = (date: string) =>
  new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const emptyItem = (id: number): LineItem => ({
  id,
  description: "",
  specifications: "",
  quantity: 1,
  unitPrice: 0,
});

const emptyForm = (): QuotationForm => ({
  customer: "",
  issued: today(),
  validUntil: validityDate(),
  items: [emptyItem(1)],
  notes: "",
});

const initialQuotations: Quotation[] = [
  {
    id: "QT-0001",
    customer: customers[0],
    issued: today(),
    validUntil: validityDate(),
    items: [
      {
        id: 1,
        description: "Visiting Cards",
        specifications: "300 GSM, double-sided",
        quantity: 500,
        unitPrice: 12,
      },
    ],
    notes: "Artwork approval required.",
    status: "Draft",
  },
  {
    id: "QT-0002",
    customer: customers[1],
    issued: today(),
    validUntil: validityDate(),
    items: [
      {
        id: 1,
        description: "A3 Posters",
        specifications: "130 GSM, full colour",
        quantity: 1000,
        unitPrice: 35,
      },
    ],
    notes: "Delivery to be confirmed.",
    status: "Sent",
  },
  {
    id: "QT-0003",
    customer: customers[2],
    issued: today(),
    validUntil: validityDate(),
    items: [
      {
        id: 1,
        description: "Bill Books",
        specifications: "A5, duplicate, numbered",
        quantity: 100,
        unitPrice: 250,
      },
    ],
    notes: "Binding included.",
    status: "Accepted",
  },
  {
    id: "QT-0004",
    customer: customers[3],
    issued: today(),
    validUntil: validityDate(),
    items: [
      {
        id: 1,
        description: "Wedding Invitations",
        specifications: "250 GSM card",
        quantity: 200,
        unitPrice: 75,
      },
    ],
    notes: "",
    status: "Rejected",
  },
];

const statusColors: Record<Status, string> = {
  Draft:
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  Sent:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Accepted:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  Rejected:
    "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-blue-900";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

const primaryButton =
  "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50";

const secondaryButton =
  "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800";

const panelClass =
  "rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900";

export default function QuotationPage() {
  const [quotations, setQuotations] =
    useState<Quotation[]>(initialQuotations);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [modal, setModal] =
    useState<"add" | "edit" | "view" | null>(null);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<QuotationForm>(emptyForm);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = quotations.find(
    (quotation) => quotation.id === selectedId
  );

  const filteredQuotations = useMemo(() => {
    return quotations.filter((quotation) => {
      const matchesSearch = [
        quotation.id,
        quotation.customer,
        quotation.status,
        ...quotation.items.map((item) => item.description),
      ].some((value) =>
        value.toLowerCase().includes(search.trim().toLowerCase())
      );

      const matchesFilter =
        filter === "All" || quotation.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [quotations, search, filter]);

  const summary = [
    {
      label: "Total Quotations",
      value: quotations.length,
    },
    {
      label: "Draft Quotations",
      value: quotations.filter((q) => q.status === "Draft").length,
    },
    {
      label: "Awaiting Response",
      value: quotations.filter((q) => q.status === "Sent").length,
    },
    {
      label: "Accepted Value",
      value: money(
        quotations
          .filter((q) => q.status === "Accepted")
          .reduce((sum, q) => sum + quotationTotal(q.items), 0)
      ),
    },
  ];

  const closeModal = () => {
    setModal(null);
    setSelectedId(null);
    setError("");
  };

  const openAddModal = () => {
    setSelectedId(null);
    setForm(emptyForm());
    setError("");
    setModal("add");
  };

  const openViewModal = (quotation: Quotation) => {
    setSelectedId(quotation.id);
    setError("");
    setModal("view");
  };

  const openEditModal = (quotation: Quotation) => {
    if (quotation.status !== "Draft") return;

    setSelectedId(quotation.id);

    setForm({
      customer: quotation.customer,
      issued: quotation.issued,
      validUntil: quotation.validUntil,
      items: quotation.items.map((item) => ({ ...item })),
      notes: quotation.notes,
    });

    setError("");
    setModal("edit");
  };

  const addItem = () => {
    setForm((previous) => ({
      ...previous,
      items: [
        ...previous.items,
        emptyItem(
          Math.max(0, ...previous.items.map((item) => item.id)) + 1
        ),
      ],
    }));
  };

  const removeItem = (id: number) => {
    setForm((previous) => ({
      ...previous,
      items:
        previous.items.length > 1
          ? previous.items.filter((item) => item.id !== id)
          : previous.items,
    }));
  };

  const updateItem = (
    id: number,
    changes: Partial<LineItem>
  ) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((item) =>
        item.id === id ? { ...item, ...changes } : item
      ),
    }));
  };

  const saveQuotation = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.customer) {
      setError("Please select a customer.");
      return;
    }

    if (
      !form.issued ||
      !form.validUntil ||
      form.validUntil < form.issued
    ) {
      setError("The validity date cannot be before the issue date.");
      return;
    }

    const invalidItem = form.items.some(
      (item) =>
        !item.description.trim() ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 10000000 ||
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice < 0 ||
        item.unitPrice > 100000000 ||
        Math.abs(
          item.unitPrice * 100 -
          Math.round(item.unitPrice * 100)
        ) > 0.00001 ||
        !Number.isSafeInteger(
          Math.round(item.unitPrice * 100) * item.quantity
        )
    );

    if (invalidItem) {
      setError(
        "Please enter a valid description, whole-number quantity and price for every item."
      );
      return;
    }

    if (
      !Number.isSafeInteger(
        form.items.reduce(
          (sum, item) =>
            sum + Math.round(item.unitPrice * 100) * item.quantity,
          0
        )
      )
    ) {
      setError("The quotation total is too large.");
      return;
    }

    if (modal === "add") {
      setQuotations((previous) => {
        const nextNumber =
          Math.max(
            0,
            ...previous.map((q) => Number(q.id.split("-")[1]))
          ) + 1;

        const newQuotation: Quotation = {
          ...form,
          id: `QT-${String(nextNumber).padStart(4, "0")}`,
          status: "Draft",
        };

        return [newQuotation, ...previous];
      });

      setNotice("Quotation created successfully.");
    }

    if (modal === "edit" && selected?.status === "Draft") {
      setQuotations((previous) =>
        previous.map((quotation) =>
          quotation.id === selectedId
            ? { ...quotation, ...form }
            : quotation
        )
      );

      setNotice("Quotation updated successfully.");
    }

    closeModal();
  };

  const updateStatus = (
    quotation: Quotation,
    status: Status
  ) => {
    const allowed =
      (quotation.status === "Draft" && status === "Sent") ||
      (quotation.status === "Sent" &&
        ["Draft", "Accepted", "Rejected"].includes(status)) ||
      (quotation.status === "Rejected" && status === "Draft");

    if (!allowed || quotation.orderRef) return;

    if (
      (status === "Sent" || status === "Accepted") &&
      quotation.validUntil < today()
    ) {
      setError("This quotation has expired.");
      return;
    }

    setQuotations((previous) =>
      previous.map((item) =>
        item.id === quotation.id
          ? { ...item, status }
          : item
      )
    );

    setError("");
    setNotice(`Quotation ${quotation.id} marked as ${status}.`);
  };

  const convertToOrder = (quotation: Quotation) => {
    if (
      quotation.status !== "Accepted" ||
      quotation.orderRef
    ) {
      return;
    }

    const orderRef = `ORD-${quotation.id.split("-")[1]}`;

    setQuotations((previous) =>
      previous.map((item) =>
        item.id === quotation.id
          ? { ...item, orderRef }
          : item
      )
    );

    setNotice(
      `Demo order ${orderRef} recorded. Orders integration is pending.`
    );
  };

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Quotations
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create and manage printing quotations for customers.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className={primaryButton}
        >
          + New Quotation
        </button>
      </div>

      {/* Notification */}
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-800 dark:bg-blue-950 dark:text-blue-200"
        >
          <span>{notice}</span>

          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className={`${panelClass} min-w-0 p-5`}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.label}
            </p>

            <p className="mt-3 break-words text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quotation Directory */}
      <div className={panelClass}>

        {/* Search and Filter */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Quotation Directory
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Search and manage customer quotations.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search quotations..."
              aria-label="Search quotations"
              className={`${inputClass} sm:w-64`}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter quotation status"
              className={`${inputClass} sm:w-40`}
            >
              <option value="All">All Statuses</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quotation Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-5 py-4">Quotation ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Valid Until</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredQuotations.map((quotation) => (
                <tr
                  key={quotation.id}
                  className="transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold">
                      {quotation.id}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(quotation.issued)}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    {quotation.customer}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    {formatDate(quotation.validUntil)}

                    {quotation.validUntil < today() &&
                      ["Draft", "Sent"].includes(
                        quotation.status
                      ) && (
                        <p className="text-xs text-red-600">
                          Expired
                        </p>
                      )}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold">
                    {money(quotationTotal(quotation.items))}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[quotation.status]}`}
                    >
                      {quotation.status}
                    </span>

                    {quotation.orderRef && (
                      <p className="mt-2 text-xs text-gray-500">
                        {quotation.orderRef} (Demo)
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => openViewModal(quotation)}
                        className="font-medium text-blue-600 dark:text-blue-400"
                      >
                        View
                      </button>

                      {quotation.status === "Draft" && (
                        <button
                          onClick={() =>
                            openEditModal(quotation)
                          }
                          className="font-medium text-gray-600 dark:text-gray-300"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredQuotations.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    No quotations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-700">
          Showing {filteredQuotations.length} of{" "}
          {quotations.length} quotations
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quotation-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900 sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="quotation-title"
                className="text-lg font-bold"
              >
                {modal === "add"
                  ? "Create New Quotation"
                  : modal === "edit"
                  ? "Edit Quotation"
                  : `Quotation ${selectedId}`}
              </h2>

              <button
                autoFocus
                onClick={closeModal}
                className="text-2xl text-gray-400"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {/* Quotation Details */}
            {modal === "view" && selected ? (
              <div className="space-y-5">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[selected.status]}`}
                >
                  {selected.status}
                </span>

                <div className="grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-gray-500">Customer</p>
                    <p className="mt-1 font-medium">
                      {selected.customer}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Issue Date</p>
                    <p className="mt-1">
                      {formatDate(selected.issued)}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Valid Until</p>
                    <p className="mt-1">
                      {formatDate(selected.validUntil)}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
                  {selected.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 p-4 text-sm"
                    >
                      <div>
                        <p className="font-semibold">
                          {item.description}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {item.specifications || "No specifications"}
                        </p>

                        <p className="mt-1 text-xs">
                          {item.quantity} × {money(item.unitPrice)}
                        </p>
                      </div>

                      <p className="whitespace-nowrap font-semibold">
                        {money(lineTotal(item))}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between rounded-lg bg-gray-50 p-4 font-bold dark:bg-gray-800">
                  <span>Quotation Total</span>
                  <span>
                    {money(quotationTotal(selected.items))}
                  </span>
                </div>

                {selected.notes && (
                  <div>
                    <p className="text-sm font-medium">Notes</p>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-500">
                      {selected.notes}
                    </p>
                  </div>
                )}

                {selected.orderRef && (
                  <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
                    Demo order {selected.orderRef} recorded.
                  </div>
                )}

                {/* Status Actions */}
                <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">

                  {selected.status === "Draft" && (
                    <>
                      <button
                        onClick={() => openEditModal(selected)}
                        className={secondaryButton}
                      >
                        Edit Draft
                      </button>

                      <button
                        onClick={() =>
                          updateStatus(selected, "Sent")
                        }
                        className={primaryButton}
                      >
                        Mark as Sent
                      </button>
                    </>
                  )}

                  {selected.status === "Sent" && (
                    <>
                      <button
                        onClick={() =>
                          updateStatus(selected, "Draft")
                        }
                        className={secondaryButton}
                      >
                        Return to Draft
                      </button>

                      <button
                        onClick={() =>
                          updateStatus(selected, "Rejected")
                        }
                        className={secondaryButton}
                      >
                        Reject
                      </button>

                      <button
                        onClick={() =>
                          updateStatus(selected, "Accepted")
                        }
                        className={primaryButton}
                      >
                        Accept
                      </button>
                    </>
                  )}

                  {selected.status === "Rejected" && (
                    <button
                      onClick={() =>
                        updateStatus(selected, "Draft")
                      }
                      className={secondaryButton}
                    >
                      Revise Quotation
                    </button>
                  )}

                  {selected.status === "Accepted" &&
                    !selected.orderRef && (
                      <button
                        onClick={() => convertToOrder(selected)}
                        className={primaryButton}
                      >
                        Convert to Demo Order
                      </button>
                    )}

                  <button
                    onClick={closeModal}
                    className={secondaryButton}
                  >
                    Close
                  </button>
                </div>

                <p className="text-xs text-gray-500">
                  Status changes are recorded manually. No email
                  or customer notification is sent.
                </p>
              </div>
            ) : (
              /* Create and Edit Form */
              <form
                onSubmit={saveQuotation}
                className="space-y-5"
              >
                <div>
                  <label className={labelClass} htmlFor="quote-customer">
                    Customer *
                  </label>

                  <select
                    id="quote-customer"
                    required
                    value={form.customer}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        customer: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="">Select a customer</option>

                    {customers.map((customer) => (
                      <option
                        key={customer}
                        value={customer}
                      >
                        {customer}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dates */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>
                      Issue Date *
                    </span>

                    <input
                      required
                      type="date"
                      value={form.issued}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          issued: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>
                      Valid Until *
                    </span>

                    <input
                      required
                      type="date"
                      min={form.issued}
                      value={form.validUntil}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          validUntil: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>
                </div>

                {/* Printing Items */}
                <div className="space-y-3">
                  <h3 className="font-semibold">
                    Printing Items
                  </h3>

                  {form.items.map((item, index) => (
                    <div
                      key={item.id}
                      className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">
                          Item {index + 1}
                        </p>

                        <button
                          type="button"
                          disabled={form.items.length === 1}
                          onClick={() => removeItem(item.id)}
                          className="text-xs font-medium text-red-600 disabled:opacity-40 dark:text-red-400"
                        >
                          Remove
                        </button>
                      </div>

                      <label>
                        <span className={labelClass}>
                          Item Description *
                        </span>

                        <input
                          required
                          value={item.description}
                          onChange={(event) =>
                            updateItem(item.id, {
                              description: event.target.value,
                            })
                          }
                          className={inputClass}
                          placeholder="Visiting cards, posters, bill books..."
                        />
                      </label>

                      <label>
                        <span className={labelClass}>
                          Printing Specifications
                        </span>

                        <input
                          value={item.specifications}
                          onChange={(event) =>
                            updateItem(item.id, {
                              specifications: event.target.value,
                            })
                          }
                          className={inputClass}
                          placeholder="Paper type, GSM, size, colours, finishing"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <label>
                          <span className={labelClass}>
                            Quantity *
                          </span>

                          <input
                            required
                            type="number"
                            min="1"
                            max="10000000"
                            step="1"
                            value={item.quantity}
                            onChange={(event) =>
                              updateItem(item.id, {
                                quantity: Number(event.target.value),
                              })
                            }
                            className={inputClass}
                          />
                        </label>

                        <label>
                          <span className={labelClass}>
                            Unit Price (LKR) *
                          </span>

                          <input
                            required
                            type="number"
                            min="0"
                            max="100000000"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(event) =>
                              updateItem(item.id, {
                                unitPrice: Number(event.target.value),
                              })
                            }
                            className={inputClass}
                          />
                        </label>
                      </div>

                      <p className="text-right text-sm font-semibold">
                        Line Total: {money(lineTotal(item))}
                      </p>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addItem}
                    className={secondaryButton}
                  >
                    + Add Item
                  </button>
                </div>

                {/* Notes */}
                <label>
                  <span className={labelClass}>
                    Notes / Terms
                  </span>

                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        notes: event.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Payment terms, delivery details, design approval..."
                  />
                </label>

                {/* Quotation Total */}
                <div className="space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>
                      {money(quotationTotal(form.items))}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-gray-200 pt-3 font-bold dark:border-gray-700">
                    <span>Total Amount</span>
                    <span className="text-blue-600 dark:text-blue-400">
                      {money(quotationTotal(form.items))}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500">
                    No automatic tax or discount is applied.
                  </p>
                </div>

                {/* Form Buttons */}
                <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={closeModal}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={primaryButton}
                  >
                    {modal === "add"
                      ? "Save Quotation"
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
