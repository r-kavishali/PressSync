
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { createPortal } from "react-dom";

import {
  dateToday,
  money,
  orderTotal,
  readOrders,
  type PaymentMethod,
} from "../services/orderService";

import {
  generateInvoice,
  invoiceBalance,
  paymentMethods,
  paymentStatus,
  recordPayment,
  type PaymentStatus,
} from "../services/invoiceService";

const panel =
  "rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900";

const field =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const primary =
  "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

const secondary =
  "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium dark:border-gray-600";

const label =
  "mb-1.5 block text-sm font-medium";

const colors: Record<PaymentStatus, string> = {
  Unpaid:
    "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",

  "Partially Paid":
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",

  Paid:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
};

const emptyPayment = () => ({
  amount: "",
  method: "Cash" as PaymentMethod,
  date: dateToday(),
  reference: "",
});

const formatDate = (date: string) =>
  new Date(date + "T00:00:00").toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

export default function InvoicePage() {
  const [orders, setOrders] = useState(readOrders);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [modal, setModal] = useState<
    "generate" | "view" | null
  >(null);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [orderId, setOrderId] = useState("");

  const [showPayment, setShowPayment] =
    useState(false);

  const [payment, setPayment] =
    useState(emptyPayment);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const invoices = orders.filter(
    (order) => Boolean(order.invoice)
  );

  const eligible = orders.filter(
    (order) =>
      !order.invoice &&
      order.status !== "Cancelled"
  );

  const selected = orders.find(
    (order) => order.id === selectedId
  );

  const selectedInvoice = selected?.invoice;

  // Invoice search and filtering.

  const visible = useMemo(() => {
    return orders
      .filter((order) => Boolean(order.invoice))
      .filter((order) => {
        const matchesSearch = [
          order.id,
          order.invoice?.id ?? "",
          order.customer,
        ]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase());

        const matchesStatus =
          filter === "All" ||
          paymentStatus(order) === filter;

        return matchesSearch && matchesStatus;
      });
  }, [orders, search, filter]);

  // Financial summary.

  const totalInvoiced = invoices.reduce(
    (sum, order) =>
      sum + orderTotal(order.items),
    0
  );

  const totalReceived = invoices.reduce(
    (sum, order) =>
      sum + order.paid,
    0
  );

  const totalOutstanding = invoices.reduce(
    (sum, order) =>
      sum + invoiceBalance(order),
    0
  );

  const summary = [
    {
      name: "Total Invoices",
      value: invoices.length,
    },
    {
      name: "Total Invoiced",
      value: money(totalInvoiced),
    },
    {
      name: "Total Received",
      value: money(totalReceived),
    },
    {
      name: "Outstanding",
      value: money(totalOutstanding),
    },
  ];

  function closeModal() {
    setModal(null);
    setSelectedId(null);
    setShowPayment(false);
    setError("");
  }

  function openGenerate() {
    setOrderId("");
    setError("");
    setModal("generate");
  }

  function openView(id: string) {
    setSelectedId(id);
    setShowPayment(false);
    setPayment(emptyPayment());
    setError("");
    setModal("view");
  }

  // Generate invoice.

  function saveInvoice(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      if (!orderId) {
        throw new Error("Select an order.");
      }

      const order = generateInvoice(orderId);

      setOrders(readOrders());

      setNotice(
        `Invoice ${order.invoice?.id} generated successfully.`
      );

      openView(order.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate invoice."
      );
    }
  }

  function openPayment() {
    setPayment(emptyPayment());
    setError("");
    setShowPayment(true);
  }

  // Record payment and refresh order balance.

  function savePayment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selected) return;

    try {
      recordPayment(selected.id, {
        amount: Number(payment.amount),
        method: payment.method,
        date: payment.date,
        reference: payment.reference,
      });

      setOrders(readOrders());

      setNotice("Payment recorded successfully.");

      setPayment(emptyPayment());
      setShowPayment(false);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to record payment."
      );
    }
  }

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6">

      {/* Page Header */}

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Invoices & Payments
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage invoices, customer payments and outstanding balances.
          </p>
        </div>

        <button
          className={primary}
          onClick={openGenerate}
        >
          + Generate Invoice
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
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* Summary Cards */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {summary.map((item) => (
          <div
            key={item.name}
            className={`${panel} min-w-0 p-5`}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.name}
            </p>

            <p className="mt-3 break-words text-xl font-bold sm:text-2xl">
              {item.value}
            </p>
          </div>
        ))}

      </section>

      {/* Invoice Directory */}

      <section className={panel}>

        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700 lg:flex-row lg:items-center">

          <h2 className="font-semibold">
            Invoice Directory
          </h2>

          <div className="flex flex-col gap-2 sm:flex-row">

            <input
              className={`${field} sm:w-64`}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search invoices..."
              aria-label="Search invoices"
            />

            <select
              className={`${field} sm:w-44`}
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              aria-label="Payment status filter"
            >
              <option value="All">
                All Statuses
              </option>

              <option value="Unpaid">
                Unpaid
              </option>

              <option value="Partially Paid">
                Partially Paid
              </option>

              <option value="Paid">
                Paid
              </option>
            </select>

          </div>
        </div>

        {/* Invoice Table */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[950px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                {[
                  "Invoice",
                  "Customer",
                  "Date",
                  "Total",
                  "Received",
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

              {visible.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
                >

                  <td className="px-4 py-4 font-semibold">
                    {order.invoice?.id}

                    <p className="mt-1 text-xs font-normal text-gray-500">
                      {order.id}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    {order.customer}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {formatDate(
                      order.invoice!.issued
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {money(orderTotal(order.items))}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-green-600 dark:text-green-400">
                    {money(order.paid)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {money(invoiceBalance(order))}
                  </td>

                  <td className="px-4 py-4">

                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${colors[paymentStatus(order)]}`}
                    >
                      {paymentStatus(order)}
                    </span>

                  </td>

                  <td className="px-4 py-4">
                    <button
                      className="font-medium text-blue-600 dark:text-blue-400"
                      onClick={() => openView(order.id)}
                    >
                      View
                    </button>
                  </td>

                </tr>
              ))}

              {!visible.length && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-10 text-center text-gray-500"
                  >
                    No invoices found. Generate an invoice
                    from an existing order.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <footer className="border-t border-gray-200 p-4 text-xs text-gray-500 dark:border-gray-700">
          Showing {visible.length} of{" "}
          {invoices.length} invoices
        </footer>

      </section>

      {/* Invoice Modal */}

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
            aria-labelledby="invoice-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900 sm:p-6"
          >

            <div className="mb-5 flex items-center justify-between">

              <h2
                id="invoice-title"
                className="text-lg font-bold"
              >
                {modal === "generate"
                  ? "Generate Invoice"
                  : selectedInvoice?.id}
              </h2>

              <button
                autoFocus
                onClick={closeModal}
                className="text-2xl text-gray-500"
                aria-label="Close"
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

            {/* Generate Invoice Form */}

            {modal === "generate" && (

              <form
                className="space-y-4"
                onSubmit={saveInvoice}
              >

                <label>
                  <span className={label}>
                    Select Order
                  </span>

                  <select
                    required
                    value={orderId}
                    onChange={(event) =>
                      setOrderId(event.target.value)
                    }
                    className={field}
                  >

                    <option value="">
                      Select an existing order
                    </option>

                    {eligible.map((order) => (
                      <option
                        key={order.id}
                        value={order.id}
                      >
                        {order.id} — {order.customer} —{" "}
                        {money(orderTotal(order.items))}
                      </option>
                    ))}

                  </select>
                </label>

                {!eligible.length && (
                  <p className="text-sm text-gray-500">
                    No eligible orders are available.
                    Create an order first.
                  </p>
                )}

                {orderId && (() => {
                  const order = eligible.find(
                    (item) => item.id === orderId
                  );

                  if (!order) return null;

                  return (
                    <div className="space-y-2 rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">

                      <p>Customer: {order.customer}</p>

                      <p>
                        Order Total:{" "}
                        {money(orderTotal(order.items))}
                      </p>

                      <p>
                        Previously Received:{" "}
                        {money(order.paid)}
                      </p>

                      <p className="font-bold">
                        Balance:{" "}
                        {money(invoiceBalance(order))}
                      </p>

                    </div>
                  );
                })()}

                <div className="flex justify-end gap-2">

                  <button
                    type="button"
                    className={secondary}
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={primary}
                    disabled={!orderId || !eligible.length}
                  >
                    Generate Invoice
                  </button>

                </div>

              </form>
            )}

            {/* View Invoice */}

            {modal === "view" &&
              selected &&
              selectedInvoice && (

                <div className="space-y-5">

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${colors[paymentStatus(selected)]}`}
                  >
                    {paymentStatus(selected)}
                  </span>

                  <div className="grid grid-cols-2 gap-4 text-sm">

                    <div>
                      <p className="text-gray-500">
                        Customer
                      </p>

                      <p className="font-semibold">
                        {selected.customer}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500">
                        Order Reference
                      </p>

                      <p>{selected.id}</p>
                    </div>

                    <div>
                      <p className="text-gray-500">
                        Invoice Date
                      </p>

                      <p>
                        {formatDate(selectedInvoice.issued)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500">
                        Production Status
                      </p>

                      <p>{selected.status}</p>
                    </div>

                  </div>

                  {/* Invoice Items */}

                  <h3 className="font-semibold">
                    Printing Items
                  </h3>

                  {selected.items.map((item, index) => (
                    <div
                      key={index}
                      className={`${panel} flex justify-between gap-4 p-3 text-sm`}
                    >

                      <div>
                        <p className="font-semibold">
                          {item.description}
                        </p>

                        <p className="text-gray-500">
                          {item.specifications}
                        </p>

                        <p className="mt-1 text-xs">
                          {item.quantity} ×{" "}
                          {money(item.unitPrice)}
                        </p>
                      </div>

                      <p className="whitespace-nowrap font-semibold">
                        {money(orderTotal([item]))}
                      </p>

                    </div>
                  ))}

                  {/* Payment Summary */}

                  <div className="space-y-3 rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">

                    <div className="flex justify-between">
                      <span>Invoice Total</span>

                      <strong>
                        {money(orderTotal(selected.items))}
                      </strong>
                    </div>

                    <div className="flex justify-between">
                      <span>Total Received</span>

                      <strong className="text-green-600 dark:text-green-400">
                        {money(selected.paid)}
                      </strong>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-3 font-bold dark:border-gray-700">
                      <span>Outstanding Balance</span>

                      <span>
                        {money(invoiceBalance(selected))}
                      </span>
                    </div>

                  </div>

                  {/* Payment History */}

                  <h3 className="font-semibold">
                    Payment History
                  </h3>

                  <div className="space-y-2">

                    {selectedInvoice.openingPaid > 0 && (
                      <div className={`${panel} flex justify-between gap-3 p-3 text-sm`}>

                        <div>
                          <p className="font-semibold">
                            Previous Advance
                          </p>

                          <p className="text-xs text-gray-500">
                            Carried forward from the original order
                          </p>
                        </div>

                        <p className="font-semibold text-green-600 dark:text-green-400">
                          {money(selectedInvoice.openingPaid)}
                        </p>

                      </div>
                    )}

                    {selectedInvoice.payments.map((item) => (
                      <div
                        key={item.id}
                        className={`${panel} flex justify-between gap-3 p-3 text-sm`}
                      >

                        <div>
                          <p className="font-medium">
                            {item.method}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {formatDate(item.date)}
                          </p>

                          {item.reference && (
                            <p className="text-xs text-gray-500">
                              Reference: {item.reference}
                            </p>
                          )}
                        </div>

                        <p className="whitespace-nowrap font-semibold text-green-600 dark:text-green-400">
                          {money(item.amount)}
                        </p>

                      </div>
                    ))}

                    {selectedInvoice.openingPaid === 0 &&
                      !selectedInvoice.payments.length && (
                        <p className="text-sm text-gray-500">
                          No payments recorded.
                        </p>
                      )}

                  </div>

                  {/* Record Payment Form */}

                  {showPayment && (

                    <form
                      onSubmit={savePayment}
                      className={`${panel} space-y-4 p-4`}
                    >

                      <h3 className="font-semibold">
                        Record Payment
                      </h3>

                      <div className="grid gap-3 sm:grid-cols-2">

                        <label>
                          <span className={label}>
                            Amount (LKR)
                          </span>

                          <input
                            required
                            type="number"
                            min="0.01"
                            step="0.01"
                            max={invoiceBalance(selected)}
                            value={payment.amount}
                            onChange={(event) =>
                              setPayment({
                                ...payment,
                                amount: event.target.value,
                              })
                            }
                            className={field}
                          />
                        </label>

                        <label>
                          <span className={label}>
                            Payment Method
                          </span>

                          <select
                            value={payment.method}
                            onChange={(event) =>
                              setPayment({
                                ...payment,
                                method:
                                  event.target.value as PaymentMethod,
                              })
                            }
                            className={field}
                          >

                            {paymentMethods.map((method) => (
                              <option key={method}>
                                {method}
                              </option>
                            ))}

                          </select>
                        </label>

                        <label>
                          <span className={label}>
                            Payment Date
                          </span>

                          <input
                            required
                            type="date"
                            min={selectedInvoice.issued}
                            max={dateToday()}
                            value={payment.date}
                            onChange={(event) =>
                              setPayment({
                                ...payment,
                                date: event.target.value,
                              })
                            }
                            className={field}
                          />
                        </label>

                        <label>
                          <span className={label}>
                            Reference
                          </span>

                          <input
                            required={payment.method !== "Cash"}
                            value={payment.reference}
                            onChange={(event) =>
                              setPayment({
                                ...payment,
                                reference: event.target.value,
                              })
                            }
                            placeholder="Receipt or transaction number"
                            className={field}
                          />
                        </label>

                      </div>

                      {payment.method === "Cheque" && (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                          Record cheque payments here only
                          after they have cleared.
                        </p>
                      )}

                      <div className="flex justify-end gap-2">

                        <button
                          type="button"
                          className={secondary}
                          onClick={() => {
                            setShowPayment(false);
                            setError("");
                          }}
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className={primary}
                        >
                          Save Payment
                        </button>

                      </div>

                    </form>
                  )}

                  {/* Invoice Actions */}

                  <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">

                    <button
                      className={secondary}
                      onClick={() => window.print()}
                    >
                      Print Invoice
                    </button>

                    {invoiceBalance(selected) > 0 &&
                      !showPayment && (
                        <button
                          className={primary}
                          onClick={openPayment}
                        >
                          + Record Payment
                        </button>
                      )}

                    <button
                      className={secondary}
                      onClick={closeModal}
                    >
                      Close
                    </button>

                  </div>

                </div>
              )}

          </section>
        </div>
      )}

      {/* Printable Invoice */}

      {selected &&
        selectedInvoice &&
        modal === "view" &&
        createPortal(
          <div
            id="presssync-print-invoice"
            className="hidden"
          >

            <style>{`
              @media print {
                @page {
                  size: A4;
                  margin: 16mm;
                }

                body > *:not(#presssync-print-invoice) {
                  display: none !important;
                }

                #presssync-print-invoice {
                  display: block !important;
                  color: #111827;
                  background: white;
                  font-family: Arial, sans-serif;
                  font-size: 12px;
                }

                #presssync-print-invoice table {
                  width: 100%;
                  border-collapse: collapse;
                }

                #presssync-print-invoice th,
                #presssync-print-invoice td {
                  padding: 10px;
                  border-bottom: 1px solid #d1d5db;
                  text-align: left;
                }

                #presssync-print-invoice tr {
                  break-inside: avoid;
                }
              }
            `}</style>

            <div style={{
              borderBottom: "2px solid #1e3a5f",
              paddingBottom: "20px",
              marginBottom: "24px",
            }}>

              <h1 style={{
                fontSize: "28px",
                fontWeight: "bold",
                color: "#1e3a5f",
              }}>
                PressSync
              </h1>

              <p>Printing Operations</p>

              <h2 style={{
                fontSize: "22px",
                fontWeight: "bold",
                marginTop: "20px",
              }}>
                INVOICE
              </h2>

              <p>{selectedInvoice.id}</p>

            </div>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "24px",
              gap: "20px",
            }}>

              <div>
                <strong>Bill To</strong>
                <p>{selected.customer}</p>
              </div>

              <div>
                <p>
                  Invoice Date:{" "}
                  {formatDate(selectedInvoice.issued)}
                </p>

                <p>Order: {selected.id}</p>

                <p>
                  Status: {paymentStatus(selected)}
                </p>
              </div>

            </div>

            <table>

              <thead>
                <tr style={{
                  background: "#f1f5f9",
                }}>
                  <th>Description</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {selected.items.map((item, index) => (
                  <tr key={index}>

                    <td>
                      <strong>{item.description}</strong>
                      <p>{item.specifications}</p>
                    </td>

                    <td>{item.quantity}</td>

                    <td>{money(item.unitPrice)}</td>

                    <td>{money(orderTotal([item]))}</td>

                  </tr>
                ))}
              </tbody>

            </table>

            <div style={{
              marginTop: "24px",
              marginLeft: "auto",
              width: "280px",
              lineHeight: "2",
            }}>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
              }}>
                <span>Total</span>
                <strong>
                  {money(orderTotal(selected.items))}
                </strong>
              </div>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
              }}>
                <span>Received</span>
                <strong>{money(selected.paid)}</strong>
              </div>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                borderTop: "2px solid #1e3a5f",
                paddingTop: "8px",
              }}>
                <strong>Balance</strong>
                <strong>
                  {money(invoiceBalance(selected))}
                </strong>
              </div>

            </div>

            <p style={{
              marginTop: "40px",
              color: "#64748b",
              textAlign: "center",
            }}>
              Thank you for your business.
            </p>

          </div>,

          document.body
        )}

    </main>
  );
}
