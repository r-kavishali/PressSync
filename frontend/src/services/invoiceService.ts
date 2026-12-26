
import {
  cents,
  dateToday,
  orderTotal,
  readOrders,
  replaceOrder,
  type Order,
  type Payment,
  type PaymentMethod,
} from "./orderService";

export const paymentMethods: PaymentMethod[] = [
  "Cash",
  "Cheque",
  "Bank Transfer",
];

export type PaymentStatus =
  | "Unpaid"
  | "Partially Paid"
  | "Paid";

export type PaymentInput = {
  amount: number;
  method: PaymentMethod;
  date: string;
  reference: string;
};

// Calculate outstanding balance.

export function invoiceBalance(order: Order): number {
  return (
    cents(orderTotal(order.items)) -
    cents(order.paid)
  ) / 100;
}

// Determine payment status.

export function paymentStatus(
  order: Order
): PaymentStatus {
  if (invoiceBalance(order) === 0) {
    return "Paid";
  }

  if (order.paid === 0) {
    return "Unpaid";
  }

  return "Partially Paid";
}

// Retrieve existing invoices.

export function readInvoices(): Order[] {
  return readOrders().filter(
    (order) => Boolean(order.invoice)
  );
}

// Retrieve orders available for invoicing.

export function eligibleOrders(): Order[] {
  return readOrders().filter(
    (order) =>
      !order.invoice &&
      order.status !== "Cancelled"
  );
}

// Generate an invoice from an existing order.

export function generateInvoice(
  orderId: string
): Order {
  return replaceOrder(orderId, (order) => {
    if (order.invoice) {
      throw new Error(
        "An invoice already exists for this order."
      );
    }

    if (order.status === "Cancelled") {
      throw new Error(
        "Cancelled orders cannot be invoiced."
      );
    }

    return {
      ...order,

      invoice: {
        id: `INV-${order.id.split("-")[1]}`,
        issued: dateToday(),

        // Preserve the existing advance payment.
        openingPaid: order.paid,

        payments: [],
      },
    };
  });
}

// Record a new confirmed payment.

export function recordPayment(
  orderId: string,
  input: PaymentInput
): Order {
  return replaceOrder(orderId, (order) => {
    const invoice = order.invoice;

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    if (order.status === "Cancelled") {
      throw new Error(
        "Cannot record payment for a cancelled order."
      );
    }

    if (
      !Number.isFinite(input.amount) ||
      input.amount <= 0 ||
      Math.abs(
        input.amount * 100 - cents(input.amount)
      ) > 0.00001
    ) {
      throw new Error(
        "Enter a valid positive payment amount."
      );
    }

    if (
      cents(input.amount) >
      cents(invoiceBalance(order))
    ) {
      throw new Error(
        "Payment cannot exceed the outstanding balance."
      );
    }

    if (!paymentMethods.includes(input.method)) {
      throw new Error("Select a valid payment method.");
    }

    if (
      !input.date ||
      input.date > dateToday() ||
      input.date < invoice.issued
    ) {
      throw new Error(
        "Choose a payment date between the invoice date and today."
      );
    }

    const reference = input.reference.trim();

    if (
      input.method !== "Cash" &&
      !reference
    ) {
      throw new Error(
        "Enter a cheque or bank transfer reference."
      );
    }

    if (
      input.method !== "Cash" &&
      invoice.payments.some(
        (payment) =>
          payment.method === input.method &&
          payment.reference.toLowerCase() ===
            reference.toLowerCase()
      )
    ) {
      throw new Error(
        "This payment reference has already been recorded."
      );
    }

    const payment: Payment = {
      id:
        `${invoice.id}-PAY-` +
        String(invoice.payments.length + 1)
          .padStart(3, "0"),

      amount: cents(input.amount) / 100,
      method: input.method,
      date: input.date,
      reference,
    };

    const payments = [
      ...invoice.payments,
      payment,
    ];

    const paid =
      (
        cents(invoice.openingPaid) +
        payments.reduce(
          (sum, item) =>
            sum + cents(item.amount),
          0
        )
      ) / 100;

    return {
      ...order,
      paid,

      invoice: {
        ...invoice,
        payments,
      },
    };
  });
}
