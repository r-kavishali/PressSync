
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  addMaterial,
  categories,
  formatMoney,
  quantityStep,
  readInventory,
  recordMovement,
  stockStatus,
  units,
  updateMaterial,
  type Category,
  type Material,
  type MaterialInput,
  type StockStatus,
  type Unit,
} from "../services/inventoryService";

const panel =
  "rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900";

const field =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const primary =
  "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700";

const secondary =
  "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium dark:border-gray-600";

const label =
  "mb-1.5 block text-sm font-medium";

const colors: Record<StockStatus, string> = {
  "In Stock":
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",

  "Low Stock":
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",

  "Out of Stock":
    "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

type MaterialForm = {
  sku: string;
  name: string;
  category: Category;
  unit: Unit;
  minimumStock: string;
  unitCost: string;
  openingStock: string;
  notes: string;
};

const emptyForm = (): MaterialForm => ({
  sku: "",
  name: "",
  category: "Paper",
  unit: "Sheets",
  minimumStock: "0",
  unitCost: "0",
  openingStock: "0",
  notes: "",
});

export default function InventoryPage() {
  const [inventory, setInventory] =
    useState(readInventory);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const [modal, setModal] = useState<
    "add" | "edit" | "view" | "movement" | null
  >(null);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<MaterialForm>(emptyForm);

  const [movementType, setMovementType] =
    useState<"Received" | "Consumed">("Received");

  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = inventory.materials.find(
    (material) => material.id === selectedId
  );

  // Search and filtering.

  const visible = useMemo(() => {
    return inventory.materials.filter((material) =>
      (
        category === "All" ||
        material.category === category
      ) &&
      (
        status === "All" ||
        stockStatus(material) === status
      ) &&
      [
        material.name,
        material.sku,
        material.id,
        material.notes,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  }, [inventory.materials, category, status, search]);

  // Inventory summary.

  const summary = [
    {
      name: "Total Materials",
      value: inventory.materials.length,
    },
    {
      name: "Low Stock",
      value: inventory.materials.filter(
        (material) =>
          stockStatus(material) === "Low Stock"
      ).length,
    },
    {
      name: "Out of Stock",
      value: inventory.materials.filter(
        (material) =>
          stockStatus(material) === "Out of Stock"
      ).length,
    },
    {
      name: "Estimated Stock Value",
      value: formatMoney(
        inventory.materials.reduce(
          (sum, material) =>
            sum + material.quantity * material.unitCost,
          0
        )
      ),
    },
  ];

  function close() {
    setModal(null);
    setSelectedId(null);
    setError("");
  }

  function openAdd() {
    setForm(emptyForm());
    setSelectedId(null);
    setError("");
    setModal("add");
  }

  function openEdit(material: Material) {
    setSelectedId(material.id);

    setForm({
      sku: material.sku,
      name: material.name,
      category: material.category,
      unit: material.unit,
      minimumStock: String(material.minimumStock),
      unitCost: String(material.unitCost),
      openingStock: "0",
      notes: material.notes,
    });

    setError("");
    setModal("edit");
  }

  function openMovement(material: Material) {
    setSelectedId(material.id);
    setMovementType("Received");
    setQuantity("");
    setReason("");
    setError("");
    setModal("movement");
  }

  function saveMaterial(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      const input: MaterialInput = {
        sku: form.sku,
        name: form.name,
        category: form.category,
        unit: form.unit,
        minimumStock: Number(form.minimumStock),
        unitCost: Number(form.unitCost),
        notes: form.notes,
      };

      const data =
        modal === "add"
          ? addMaterial(
              input,
              Number(form.openingStock)
            )
          : updateMaterial(selectedId!, input);

      setInventory(data);

      setNotice(
        modal === "add"
          ? "Material added."
          : "Material updated."
      );

      close();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save material."
      );
    }
  }

  function saveMovement(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selected) return;

    try {
      setInventory(
        recordMovement(
          selected.id,
          movementType,
          Number(quantity),
          reason
        )
      );

      setNotice("Stock movement recorded.");
      close();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to record stock movement."
      );
    }
  }

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6">

      {/* Page Header */}

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Inventory
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage printing materials, stock levels and movements.
          </p>
        </div>

        <button
          className={primary}
          onClick={openAdd}
        >
          + Add Material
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

      {/* Material Directory */}

      <section className={panel}>

        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700 xl:flex-row xl:items-center">

          <h2 className="font-semibold">
            Material Directory
          </h2>

          <div className="flex flex-col gap-2 sm:flex-row">

            <input
              className={`${field} sm:w-56`}
              aria-label="Search materials"
              placeholder="Search materials..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              className={`${field} sm:w-40`}
              aria-label="Category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              <option value="All">
                All Categories
              </option>

              {categories.map((item) => (
                <option key={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              className={`${field} sm:w-40`}
              aria-label="Stock status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
            >
              <option value="All">
                All Statuses
              </option>

              {Object.keys(colors).map((item) => (
                <option key={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Material Table */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[900px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                {[
                  "Material",
                  "Category",
                  "Stock",
                  "Minimum",
                  "Unit Cost",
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

              {visible.map((material) => (
                <tr
                  key={material.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
                >

                  <td className="px-4 py-4 font-semibold">
                    {material.name}

                    <p className="mt-1 text-xs font-normal text-gray-500">
                      {material.sku}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    {material.category}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {material.quantity} {material.unit}
                  </td>

                  <td className="px-4 py-4">
                    {material.minimumStock}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {formatMoney(material.unitCost)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${colors[stockStatus(material)]}`}
                    >
                      {stockStatus(material)}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex gap-3">

                      <button
                        className="font-medium text-blue-600 dark:text-blue-400"
                        onClick={() => {
                          setSelectedId(material.id);
                          setError("");
                          setModal("view");
                        }}
                      >
                        View
                      </button>

                      <button
                        className="font-medium text-gray-600 dark:text-gray-300"
                        onClick={() => openEdit(material)}
                      >
                        Edit
                      </button>

                      <button
                        className="whitespace-nowrap font-medium text-blue-600 dark:text-blue-400"
                        onClick={() => openMovement(material)}
                      >
                        Stock ±
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {!visible.length && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-gray-500"
                  >
                    No materials found. Add a material to start
                    tracking stock.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <footer className="border-t border-gray-200 p-4 text-xs text-gray-500 dark:border-gray-700">
          Showing {visible.length} of{" "}
          {inventory.materials.length} materials
        </footer>

      </section>

      {/* Recent Stock Movements */}

      <section className={panel}>

        <h2 className="border-b border-gray-200 p-4 font-semibold dark:border-gray-700">
          Recent Stock Movements
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[750px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                {[
                  "Material",
                  "Movement",
                  "Quantity",
                  "Balance After",
                  "Reason",
                  "Date",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-3"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

              {inventory.movements
                .slice(0, 10)
                .map((movement) => {

                  const material = inventory.materials.find(
                    (item) => item.id === movement.materialId
                  );

                  return (
                    <tr key={movement.id}>

                      <td className="px-4 py-3">
                        {material?.name ?? movement.materialId}
                      </td>

                      <td className="px-4 py-3">
                        {movement.type}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {movement.type === "Consumed"
                          ? "−"
                          : "+"}
                        {movement.quantity} {material?.unit}
                      </td>

                      <td className="px-4 py-3">
                        {movement.balanceAfter}
                      </td>

                      <td className="px-4 py-3">
                        {movement.reason}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {new Date(
                          movement.createdAt
                        ).toLocaleString("en-GB")}
                      </td>

                    </tr>
                  );
                })}

              {!inventory.movements.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-gray-500"
                  >
                    No stock movements recorded.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </section>

      {/* Inventory Modal */}

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="inventory-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900 sm:p-6"
          >

            <div className="mb-5 flex items-center justify-between">

              <h2
                id="inventory-title"
                className="text-lg font-bold"
              >
                {modal === "add"
                  ? "Add Material"
                  : modal === "edit"
                    ? "Edit Material"
                    : modal === "movement"
                      ? "Record Stock Movement"
                      : selected?.name}
              </h2>

              <button
                autoFocus
                className="text-2xl text-gray-500"
                aria-label="Close"
                onClick={close}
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

            {/* View Material */}

            {modal === "view" && selected ? (

              <div className="space-y-4">

                <div className="grid grid-cols-2 gap-4 text-sm">

                  {[
                    ["SKU", selected.sku],
                    ["Category", selected.category],
                    ["Unit", selected.unit],
                    ["Current Stock", selected.quantity],
                    ["Minimum Stock", selected.minimumStock],
                    ["Unit Cost", formatMoney(selected.unitCost)],
                    [
                      "Stock Value (Estimate)",
                      formatMoney(
                        selected.quantity * selected.unitCost
                      ),
                    ],
                    ["Status", stockStatus(selected)],
                  ].map(([key, value]) => (

                    <div key={key}>
                      <p className="text-gray-500">
                        {key}
                      </p>

                      <p className="font-medium">
                        {value}
                      </p>
                    </div>

                  ))}

                </div>

                {selected.notes && (
                  <p className="whitespace-pre-wrap text-sm">
                    {selected.notes}
                  </p>
                )}

                <h3 className="font-semibold">
                  Movement History
                </h3>

                <div className="space-y-2">

                  {inventory.movements
                    .filter(
                      (movement) =>
                        movement.materialId === selected.id
                    )
                    .map((movement) => (

                      <div
                        key={movement.id}
                        className={`${panel} p-3 text-sm`}
                      >
                        <div className="flex justify-between gap-2">

                          <strong>
                            {movement.type}:{" "}
                            {movement.quantity} {selected.unit}
                          </strong>

                          <span>
                            Balance: {movement.balanceAfter}
                          </span>

                        </div>

                        <p className="text-gray-500">
                          {movement.reason}
                        </p>

                        <p className="text-xs text-gray-500">
                          {new Date(
                            movement.createdAt
                          ).toLocaleString("en-GB")}
                        </p>
                      </div>

                    ))}

                  {!inventory.movements.some(
                    (movement) =>
                      movement.materialId === selected.id
                  ) && (
                    <p className="text-sm text-gray-500">
                      No movements recorded.
                    </p>
                  )}

                </div>

                <div className="flex justify-end gap-2">

                  <button
                    className={secondary}
                    onClick={() => openEdit(selected)}
                  >
                    Edit
                  </button>

                  <button
                    className={primary}
                    onClick={() => openMovement(selected)}
                  >
                    Record Movement
                  </button>

                </div>
              </div>

            ) : modal === "movement" && selected ? (

              /* Stock Movement Form */

              <form
                className="space-y-4"
                onSubmit={saveMovement}
              >

                <div className="rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">
                  <strong>{selected.name}</strong>

                  <p>
                    Current stock: {selected.quantity}{" "}
                    {selected.unit}
                  </p>
                </div>

                <label>
                  <span className={label}>
                    Movement Type
                  </span>

                  <select
                    className={field}
                    value={movementType}
                    onChange={(event) =>
                      setMovementType(
                        event.target.value as
                          | "Received"
                          | "Consumed"
                      )
                    }
                  >
                    <option value="Received">
                      Received (Stock In)
                    </option>

                    <option value="Consumed">
                      Consumed (Stock Out)
                    </option>
                  </select>
                </label>

                <label>
                  <span className={label}>
                    Quantity ({selected.unit})
                  </span>

                  <input
                    required
                    type="number"
                    min={quantityStep(selected.unit)}
                    step={quantityStep(selected.unit)}
                    className={field}
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(event.target.value)
                    }
                  />
                </label>

                <label>
                  <span className={label}>
                    Reason / Reference *
                  </span>

                  <textarea
                    required
                    rows={3}
                    className={field}
                    value={reason}
                    onChange={(event) =>
                      setReason(event.target.value)
                    }
                    placeholder="Supplier delivery, job number, damaged stock..."
                  />
                </label>

                <div className="flex justify-end gap-2">

                  <button
                    type="button"
                    className={secondary}
                    onClick={close}
                  >
                    Cancel
                  </button>

                  <button
                    className={primary}
                    type="submit"
                  >
                    Save Movement
                  </button>

                </div>
              </form>

            ) : (

              /* Add and Edit Material Form */

              <form
                className="space-y-4"
                onSubmit={saveMaterial}
              >

                <div className="grid gap-4 sm:grid-cols-2">

                  <label>
                    <span className={label}>
                      SKU *
                    </span>

                    <input
                      required
                      className={field}
                      value={form.sku}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          sku: event.target.value,
                        })
                      }
                      placeholder="PAP-A3-130"
                    />
                  </label>

                  <label>
                    <span className={label}>
                      Material Name *
                    </span>

                    <input
                      required
                      className={field}
                      value={form.name}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          name: event.target.value,
                        })
                      }
                      placeholder="A3 Art Paper 130 GSM"
                    />
                  </label>

                  <label>
                    <span className={label}>
                      Category
                    </span>

                    <select
                      className={field}
                      value={form.category}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          category:
                            event.target.value as Category,
                        })
                      }
                    >
                      {categories.map((item) => (
                        <option key={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span className={label}>
                      Stock Unit
                    </span>

                    <select
                      disabled={modal === "edit"}
                      className={field}
                      value={form.unit}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          unit: event.target.value as Unit,
                        })
                      }
                    >
                      {units.map((item) => (
                        <option key={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span className={label}>
                      Minimum Stock
                    </span>

                    <input
                      required
                      type="number"
                      min="0"
                      step={quantityStep(form.unit)}
                      className={field}
                      value={form.minimumStock}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          minimumStock: event.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    <span className={label}>
                      Unit Cost (LKR)
                    </span>

                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      className={field}
                      value={form.unitCost}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          unitCost: event.target.value,
                        })
                      }
                    />
                  </label>

                  {modal === "add" && (
                    <label>
                      <span className={label}>
                        Opening Stock
                      </span>

                      <input
                        required
                        type="number"
                        min="0"
                        step={quantityStep(form.unit)}
                        className={field}
                        value={form.openingStock}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            openingStock: event.target.value,
                          })
                        }
                      />
                    </label>
                  )}

                </div>

                {modal === "edit" && (
                  <p className="text-xs text-gray-500">
                    Use Stock ± to change the quantity and
                    preserve movement history.
                  </p>
                )}

                <label>
                  <span className={label}>
                    Notes
                  </span>

                  <textarea
                    rows={3}
                    className={field}
                    value={form.notes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        notes: event.target.value,
                      })
                    }
                  />
                </label>

                <div className="flex justify-end gap-2">

                  <button
                    type="button"
                    className={secondary}
                    onClick={close}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={primary}
                  >
                    Save Material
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