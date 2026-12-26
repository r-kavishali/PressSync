
export const orderStatuses = [
  "Confirmed",
  "In Production",
  "Ready for Delivery",
  "Completed",
  "Cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export type OrderItem = {
  description: string;
  specifications: string;
  quantity: number;
  unitPrice: number;
};

export type PaymentMethod =
  | "Cash"
  | "Cheque"
  | "Bank Transfer";

export type Payment = {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  reference: string;
};

export type Invoice = {
  id: string;
  issued: string;
  openingPaid: number;
  payments: Payment[];
};

export type Order = {
  id: string;
  quotationId?: string;
  customer: string;
  created: string;
  deadline: string;
  items: OrderItem[];
  paid: number;
  status: OrderStatus;
  notes: string;
  invoice?: Invoice;
};

export type OrderInput = Pick<
  Order,
  "customer" | "deadline" | "items" | "paid" | "notes"
>;

const ORDER_KEY = "presssync-orders-v1";
const QUOTATION_KEY = "presssync-quotations-v1";

export function dateToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export const money = (amount: number) =>
  "LKR " +
  amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const cents = (amount: number) =>
  Math.round(amount * 100);

export const orderTotal = (items: OrderItem[]) =>
  items.reduce(
    (sum, item) =>
      sum + cents(item.unitPrice) * item.quantity,
    0
  ) / 100;

// Quotation storage

export function readQuotations<T>(fallback: T[]): T[] {
  const raw = localStorage.getItem(QUOTATION_KEY);

  if (raw === null) return fallback;

  const value: unknown = JSON.parse(raw);

  if (!Array.isArray(value)) {
    throw new Error("Invalid saved quotations.");
  }

  return value as T[];
}

export function saveQuotations<T>(quotations: T[]) {
  localStorage.setItem(
    QUOTATION_KEY,
    JSON.stringify(quotations)
  );
}

// Order storage

export function readOrders(): Order[] {
  const raw = localStorage.getItem(ORDER_KEY);

  if (raw === null) return [];

  const value: unknown = JSON.parse(raw);

  if (!Array.isArray(value)) {
    throw new Error("Invalid saved orders.");
  }

  return value as Order[];
}

function writeOrders(orders: Order[]) {
  localStorage.setItem(
    ORDER_KEY,
    JSON.stringify(orders)
  );
}

// Order validation

export function validateOrder(input: OrderInput) {
  if (!input.customer.trim()) {
    throw new Error("Enter a customer name.");
  }

  if (!input.items.length) {
    throw new Error("Add at least one printing item.");
  }

  for (const item of input.items) {
    if (
      !item.description.trim() ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      !Number.isFinite(item.unitPrice) ||
      item.unitPrice < 0 ||
      Math.abs(
        item.unitPrice * 100 - cents(item.unitPrice)
      ) > 0.00001 ||
      !Number.isSafeInteger(
        cents(item.unitPrice) * item.quantity
      )
    ) {
      throw new Error(
        "Enter a valid description, quantity and price for every item."
      );
    }
  }

  const total = orderTotal(input.items);

  if (!Number.isSafeInteger(cents(total))) {
    throw new Error("Order total is too large.");
  }

  if (
    !Number.isFinite(input.paid) ||
    input.paid < 0 ||
    Math.abs(
      input.paid * 100 - cents(input.paid)
    ) > 0.00001 ||
    cents(input.paid) > cents(total)
  ) {
    throw new Error(
      "Amount received must be between zero and the order total."
    );
  }

  if (
    input.deadline &&
    !/^\d{4}-\d{2}-\d{2}$/.test(input.deadline)
  ) {
    throw new Error("Invalid deadline.");
  }
}

// Create a new order.

export function createOrder(
  input: OrderInput,
  quotationId?: string
): Order {
  const orders = readOrders();

  const existing =
    quotationId &&
    orders.find(
      (order) => order.quotationId === quotationId
    );

  if (existing) return existing;

  validateOrder(input);

  const nextNumber =
    Math.max(
      0,
      ...orders.map((order) =>
        Number(order.id.split("-")[1])
      )
    ) + 1;

  const order: Order = {
    ...input,
    items: input.items.map((item) => ({ ...item })),
    id: `ORD-${String(nextNumber).padStart(4, "0")}`,
    quotationId,
    created: dateToday(),
    status: "Confirmed",
  };

  writeOrders([order, ...orders]);

  return order;
}

// Update one order and save its related information together.

export function replaceOrder(
  id: string,
  updater: (order: Order) => Order
): Order {
  const orders = readOrders();

  const existing = orders.find(
    (order) => order.id === id
  );

  if (!existing) {
    throw new Error("Order no longer exists.");
  }

  const updated = updater(existing);

  if (updated.id !== existing.id) {
    throw new Error("Order ID cannot be changed.");
  }

  validateOrder(updated);

  writeOrders(
    orders.map((order) =>
      order.id === id ? updated : order
    )
  );

  return updated;
}

// Update order details.

export function updateOrder(
  id: string,
  input: OrderInput,
  status: OrderStatus
) {
  return replaceOrder(id, (existing) => {
    if (!allowedStatuses(existing.status).includes(status)) {
      throw new Error("Invalid order status transition.");
    }

    if (
      existing.invoice &&
      status === "Cancelled"
    ) {
      throw new Error(
        "An invoiced order cannot be cancelled directly."
      );
    }

    if (
      existing.invoice &&
      cents(input.paid) !== cents(existing.paid)
    ) {
      throw new Error(
        "Record payments through Invoices & Payments."
      );
    }

    const updated: Order = {
      ...existing,
      ...input,
      status,
    };

    // Preserve accepted quotation and invoiced details.

    if (existing.quotationId || existing.invoice) {
      updated.items = existing.items;
      updated.customer = existing.customer;
    }

    if (existing.invoice) {
      updated.paid = existing.paid;
    }

    return updated;
  });
}

// Allowed order status transitions.

export function allowedStatuses(
  status: OrderStatus
): OrderStatus[] {
  switch (status) {
    case "Confirmed":
      return [
        status,
        "In Production",
        "Cancelled",
      ];

    case "In Production":
      return [
        status,
        "Ready for Delivery",
        "Cancelled",
      ];

    case "Ready for Delivery":
      return [
        status,
        "Completed",
        "In Production",
        "Cancelled",
      ];

    default:
      return [status];
  }
}
