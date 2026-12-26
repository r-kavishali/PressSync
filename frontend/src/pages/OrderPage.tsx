
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  allowedStatuses,
  createOrder,
  dateToday,
  money,
  orderStatuses,
  orderTotal,
  readOrders,
  updateOrder,
  type Order,
  type OrderInput,
  type OrderStatus,
} from "../services/orderService";

const panelClass =
  "rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500";

const primaryButton =
  "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700";

const secondaryButton =
  "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium dark:border-gray-600";

const labelClass =
  "mb-1 block text-sm font-medium";

const statusColors: Record<OrderStatus, string> = {
  Confirmed:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",

  "In Production":
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",

  "Ready for Delivery":
    "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",

  Completed:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",

  Cancelled:
    "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

const emptyItem = () => ({
  description: "",
  specifications: "",
  quantity: 1,
  unitPrice: 0,
});

const emptyForm = (): OrderInput => ({
  customer: "",
  deadline: "",
  items: [emptyItem()],
  paid: 0,
  notes: "",
});

export default function OrderPage() {
  const [orders, setOrders] = useState(readOrders);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [modal, setModal] =
    useState<"add" | "view" | "edit" | null>(null);

  const [selected, setSelected] =
    useState<Order | null>(null);

  const [form, setForm] =
    useState<OrderInput>(emptyForm);

  const [status, setStatus] =
    useState<OrderStatus>("Confirmed");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const total = orderTotal(form.items);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        filter === "All" || order.status === filter;

      const matchesSearch = [
        order.id,
        order.quotationId ?? "",
        order.customer,
        ...order.items.map((item) => item.description),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [orders, search, filter]);

  const summary = [
    {
      label: "Total Orders",
      value: orders.length,
    },
    {
      label: "In Progress",
      value: orders.filter((order) =>
        [
          "Confirmed",
          "In Production",
          "Ready for Delivery",
        ].includes(order.status)
      ).length,
    },
    {
      label: "Completed",
      value: orders.filter(
        (order) => order.status === "Completed"
      ).length,
    },
    {
      label: "Outstanding",
      value: money(
        orders
          .filter(
            (order) => order.status !== "Cancelled"
          )
          .reduce(
            (sum, order) =>
              sum + orderTotal(order.items) - order.paid,
            0
          )
      ),
    },
  ];

  function closeModal() {
    setModal(null);
    setSelected(null);
    setError("");
  }

  function openAddModal() {
    setForm(emptyForm());
    setStatus("Confirmed");
    setSelected(null);
    setError("");
    setModal("add");
  }

  function openEditModal(order: Order) {
    setSelected(order);

    setForm({
      customer: order.customer,
      deadline: order.deadline,
      items: order.items.map((item) => ({
        ...item,
      })),
      paid: order.paid,
      notes: order.notes,
    });

    setStatus(order.status);
    setError("");
    setModal("edit");
  }

  function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      if (modal === "add") {
        if (
          !form.deadline ||
          form.deadline < dateToday()
        ) {
          throw new Error(
            "Choose a deadline today or later."
          );
        }

        const order = createOrder(form);

        setNotice(
          `${order.id} created successfully.`
        );
      } else if (selected && modal === "edit") {
        if (
          form.deadline !== selected.deadline &&
          (
            !form.deadline ||
            form.deadline < dateToday()
          )
        ) {
          throw new Error(
            "Choose a deadline today or later."
          );
        }

        updateOrder(selected.id, form, status);

        setNotice(
          `${selected.id} updated successfully.`
        );
      }

      setOrders(readOrders());
      closeModal();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save order."
      );
    }
  }

  const locked =
  modal === "edit" &&
  Boolean(
    selected?.quotationId || selected?.invoice
  );

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6">

      {/* Page Header */}

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Orders
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage print orders, deadlines and payments.
          </p>
        </div>

        <button
          className={primaryButton}
          onClick={openAddModal}
        >
          + New Order
        </button>
      </header>

      {/* Notifications */}

      {notice && (
        <div
          role="status"
          className="flex justify-between rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950 dark:text-blue-200"
        >
          {notice}

          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      {/* Summary Cards */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className={`${panelClass} min-w-0 p-5`}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.label}
            </p>

            <p className="mt-3 break-words text-xl font-bold sm:text-2xl">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Order Directory */}

      <section className={panelClass}>
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700 lg:flex-row lg:items-center">

          <h2 className="font-semibold">
            Order Directory
          </h2>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              aria-label="Search orders"
              className={`${inputClass} sm:w-64`}
              placeholder="Search orders..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
            {selected?.invoice && (
             <p className="mt-1 text-xs text-gray-500">
             Payments for this order are managed through
             Invoices & Payments.
             </p>
            )}

            <select
              aria-label="Filter orders"
              className={`${inputClass} sm:w-48`}
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="All">
                All Statuses
              </option>

              {orderStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Orders Table */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                {[
                  "Order",
                  "Customer",
                  "Deadline",
                  "Total",
                  "Balance",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-4"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
                >
                  <td className="px-4 py-4 font-semibold">
                    {order.id}

                    <p className="mt-1 text-xs font-normal text-gray-500">
                      {order.quotationId ?? "Direct order"}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    {order.customer}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {order.deadline || "Not set"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {money(orderTotal(order.items))}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {money(
                      orderTotal(order.items) - order.paid
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${statusColors[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex gap-3">

                      <button
                        className="font-medium text-blue-600 dark:text-blue-400"
                        onClick={() => {
                          setSelected(order);
                          setModal("view");
                        }}
                      >
                        View
                      </button>

                      {order.status !== "Cancelled" && (
                        <button
                          className="font-medium text-gray-600 dark:text-gray-300"
                          onClick={() => openEditModal(order)}
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {!filteredOrders.length && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-gray-500"
                  >
                    No orders found. Create an order or convert
                    an accepted quotation.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <footer className="border-t border-gray-200 p-4 text-xs text-gray-500 dark:border-gray-700">
          Showing {filteredOrders.length} of {orders.length} orders
        </footer>
      </section>

      {/* Order Modal */}

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900 sm:p-6"
          >

            <div className="mb-5 flex items-center justify-between">
              <h2
                id="order-title"
                className="text-lg font-bold"
              >
                {modal === "add"
                  ? "New Order"
                  : modal === "edit"
                    ? `Edit ${selected?.id}`
                    : selected?.id}
              </h2>

              <button
                autoFocus
                aria-label="Close"
                onClick={closeModal}
                className="text-2xl text-gray-500"
              >
                ×
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
              >
                {error}
              </p>
            )}

            {/* Order Details */}

            {modal === "view" && selected ? (
              <div className="space-y-4">

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Customer</p>
                    {selected.customer}
                  </div>

                  <div>
                    <p className="text-gray-500">Status</p>
                    {selected.status}
                  </div>

                  <div>
                    <p className="text-gray-500">Created</p>
                    {selected.created}
                  </div>

                  <div>
                    <p className="text-gray-500">Deadline</p>
                    {selected.deadline || "Not set"}
                  </div>

                  <div>
                    <p className="text-gray-500">Quotation</p>
                    {selected.quotationId ?? "Direct order"}
                  </div>
                </div>

                {selected.items.map((item, index) => (
                  <div
                    key={index}
                    className={`${panelClass} p-3 text-sm`}
                  >
                    <p className="font-semibold">
                      {item.description}
                    </p>

                    <p className="text-gray-500">
                      {item.specifications}
                    </p>

                    <p>
                      {item.quantity} × {money(item.unitPrice)}
                    </p>
                  </div>
                ))}

                <div className="space-y-2 rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">
                  <p>
                    Total: {money(orderTotal(selected.items))}
                  </p>

                  <p>
                    Received: {money(selected.paid)}
                  </p>

                  <p className="font-bold">
                    Balance:{" "}
                    {money(
                      orderTotal(selected.items) -
                      selected.paid
                    )}
                  </p>
                </div>

                {selected.notes && (
                  <p className="whitespace-pre-wrap text-sm">
                    {selected.notes}
                  </p>
                )}

                <div className="flex justify-end gap-2">

                  {selected.status !== "Cancelled" && (
                    <button
                      className={primaryButton}
                      onClick={() =>
                        openEditModal(selected)
                      }
                    >
                      Edit Order
                    </button>
                  )}

                  <button
                    className={secondaryButton}
                    onClick={closeModal}
                  >
                    Close
                  </button>
                </div>

              </div>
            ) : (

              /* Create and Edit Form */

              <form
                className="space-y-4"
                onSubmit={saveOrder}
              >

                <label>
                  <span className={labelClass}>
                    Customer *
                  </span>

                  <input
                    required
                    readOnly={locked}
                    className={inputClass}
                    value={form.customer}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        customer: event.target.value,
                      })
                    }
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">

                  <label>
                    <span className={labelClass}>
                      Deadline
                    </span>

                    <input
                      type="date"
                      className={inputClass}
                      required={modal === "add"}
                      min={
                        modal === "add"
                          ? dateToday()
                          : undefined
                      }
                      value={form.deadline}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          deadline: event.target.value,
                        })
                      }
                    />
                  </label>

                  {modal === "edit" && selected && (
                    <label>
                      <span className={labelClass}>
                        Status
                      </span>

                      <select
                        className={inputClass}
                        value={status}
                        onChange={(event) =>
                          setStatus(
                            event.target.value as OrderStatus
                          )
                        }
                      >
                        {allowedStatuses(selected.status)
                        .filter(
                        (item) =>
                         !selected.invoice || item !== "Cancelled"
                        )
                        .map((item) => (
                         <option key={item}>{item}</option>
                     ))}
                      </select>
                    </label>
                  )}

                </div>

                <h3 className="font-semibold">
                  Printing Items
                </h3>

                {locked && (
                  <p className="text-xs text-gray-500">
                    Customer and prices are locked to the
                    accepted quotation.
                  </p>
                )}

                {form.items.map((item, index) => (
                  <div
                    key={index}
                    className={`${panelClass} space-y-3 p-3`}
                  >

                    {!locked && form.items.length > 1 && (
                      <button
                        type="button"
                        className="text-xs text-red-600"
                        onClick={() =>
                          setForm({
                            ...form,
                            items: form.items.filter(
                              (_, i) => i !== index
                            ),
                          })
                        }
                      >
                        Remove
                      </button>
                    )}

                    {(
                      ["description", "specifications"] as const
                    ).map((key) => (
                      <label key={key}>
                        <span className={labelClass}>
                          {key === "description"
                            ? "Description *"
                            : "Paper / Print Specifications"}
                        </span>

                        <input
                          required={key === "description"}
                          readOnly={locked}
                          className={inputClass}
                          value={item[key]}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              items: form.items.map(
                                (line, n) =>
                                  n === index
                                    ? {
                                        ...line,
                                        [key]: event.target.value,
                                      }
                                    : line
                              ),
                            })
                          }
                        />
                      </label>
                    ))}

                    <div className="grid grid-cols-2 gap-3">
                      {(
                        ["quantity", "unitPrice"] as const
                      ).map((key) => (
                        <label key={key}>
                          <span className={labelClass}>
                            {key === "quantity"
                              ? "Quantity"
                              : "Unit Price (LKR)"}
                          </span>

                          <input
                            required
                            readOnly={locked}
                            type="number"
                            min={key === "quantity" ? 1 : 0}
                            step={key === "quantity" ? 1 : 0.01}
                            className={inputClass}
                            value={item[key]}
                            onChange={(event) =>
                              setForm({
                                ...form,
                                items: form.items.map(
                                  (line, n) =>
                                    n === index
                                      ? {
                                          ...line,
                                          [key]: Number(
                                            event.target.value
                                          ),
                                        }
                                      : line
                                ),
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>

                  </div>
                ))}

                {!locked && (
                  <button
                    type="button"
                    className={secondaryButton}
                    onClick={() =>
                      setForm({
                        ...form,
                        items: [
                          ...form.items,
                          emptyItem(),
                        ],
                      })
                    }
                  >
                    + Add Item
                  </button>
                )}

                {/* Payment Details */}

                <label>
                  <span className={labelClass}>
                    Total Amount Received (LKR)
                  </span>

                  <input
                    required
                    type="number"
                    min="0"
                    max={total}
                    step="0.01"
                    className={inputClass}
                    value={form.paid}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        paid: Number(event.target.value),
                      })
                    }
                  />
                </label>

                <label>
                  <span className={labelClass}>
                    Notes
                  </span>

                  <textarea
                    rows={2}
                    className={inputClass}
                    value={form.notes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        notes: event.target.value,
                      })
                    }
                  />
                </label>

                <div className="space-y-2 rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">
                  <p>Total: {money(total)}</p>

                  <p className="font-bold">
                    Balance: {money(total - form.paid)}
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className={secondaryButton}
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={primaryButton}
                  >
                    Save Order
                  </button>
                </div>

              </form>
            )}

          </section>
        </div>
      )}
    </main>
  );
}
