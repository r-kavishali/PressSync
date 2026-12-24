
export const categories = [
  "Paper",
  "Board",
  "Ink",
  "Plates",
  "Consumables",
  "Other",
] as const;

export const units = [
  "Sheets",
  "Reams",
  "Pieces",
  "Rolls",
  "kg",
  "L",
] as const;

export type Category = (typeof categories)[number];
export type Unit = (typeof units)[number];

export type StockStatus =
  | "In Stock"
  | "Low Stock"
  | "Out of Stock";

export type MovementType =
  | "Opening"
  | "Received"
  | "Consumed";

export type Material = {
  id: string;
  sku: string;
  name: string;
  category: Category;
  unit: Unit;
  quantity: number;
  minimumStock: number;
  unitCost: number;
  notes: string;
};

export type MaterialInput = Omit<
  Material,
  "id" | "quantity"
>;

export type StockMovement = {
  id: string;
  materialId: string;
  type: MovementType;
  quantity: number;
  balanceAfter: number;
  reason: string;
  createdAt: string;
};

export type Inventory = {
  materials: Material[];
  movements: StockMovement[];
};

const STORAGE_KEY = "presssync-inventory-v1";

export const formatMoney = (amount: number) =>
  "LKR " +
  amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Read inventory records.

export function readInventory(): Inventory {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved === null) {
    return {
      materials: [],
      movements: [],
    };
  }

  const data = JSON.parse(saved) as Inventory;

  if (
    !Array.isArray(data.materials) ||
    !Array.isArray(data.movements)
  ) {
    throw new Error("Invalid saved inventory.");
  }

  return data;
}

// Save inventory records.

function saveInventory(data: Inventory): Inventory {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );

  return data;
}

// Determine stock status.

export function stockStatus(
  material: Material
): StockStatus {
  if (material.quantity === 0) {
    return "Out of Stock";
  }

  if (material.quantity <= material.minimumStock) {
    return "Low Stock";
  }

  return "In Stock";
}

// Kilograms and litres allow fractional quantities.

export function quantityStep(unit: Unit) {
  return unit === "kg" || unit === "L"
    ? 0.001
    : 1;
}

function validQuantity(value: number, unit: Unit) {
  const scale =
    quantityStep(unit) === 1 ? 1 : 1000;

  return (
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1000000000 &&
    Math.abs(
      value * scale - Math.round(value * scale)
    ) < 0.00001
  );
}

// Validate material details.

function validateMaterial(
  input: MaterialInput,
  data: Inventory,
  id?: string
) {
  if (!input.name.trim() || !input.sku.trim()) {
    throw new Error("Enter a material name and SKU.");
  }

  if (
    !categories.includes(input.category) ||
    !units.includes(input.unit)
  ) {
    throw new Error("Select a valid category and unit.");
  }

  const duplicate = data.materials.some(
    (material) =>
      material.id !== id &&
      material.sku.toLowerCase() ===
        input.sku.trim().toLowerCase()
  );

  if (duplicate) {
    throw new Error("This SKU already exists.");
  }

  if (!validQuantity(input.minimumStock, input.unit)) {
    throw new Error("Enter a valid minimum stock level.");
  }

  if (
    !Number.isFinite(input.unitCost) ||
    input.unitCost < 0 ||
    input.unitCost > 100000000 ||
    Math.abs(
      input.unitCost * 100 -
        Math.round(input.unitCost * 100)
    ) > 0.00001
  ) {
    throw new Error(
      "Enter a valid unit cost with up to two decimal places."
    );
  }
}

// Create a stock movement record.

function movement(
  data: Inventory,
  material: Material,
  type: MovementType,
  quantity: number,
  balanceAfter: number,
  reason: string
): StockMovement {
  return {
    id:
      "MOV-" +
      String(data.movements.length + 1).padStart(4, "0"),

    materialId: material.id,
    type,
    quantity,
    balanceAfter,
    reason,
    createdAt: new Date().toISOString(),
  };
}

// Add a new material.

export function addMaterial(
  input: MaterialInput,
  openingStock: number
): Inventory {
  const data = readInventory();

  validateMaterial(input, data);

  if (!validQuantity(openingStock, input.unit)) {
    throw new Error("Enter a valid opening stock quantity.");
  }

  const material: Material = {
    ...input,
    name: input.name.trim(),
    sku: input.sku.trim(),

    id:
      "MAT-" +
      String(data.materials.length + 1).padStart(4, "0"),

    quantity: openingStock,
  };

  return saveInventory({
    materials: [material, ...data.materials],

    movements:
      openingStock > 0
        ? [
            movement(
              data,
              material,
              "Opening",
              openingStock,
              openingStock,
              "Opening stock"
            ),
            ...data.movements,
          ]
        : data.movements,
  });
}

// Update material details.

export function updateMaterial(
  id: string,
  input: MaterialInput
): Inventory {
  const data = readInventory();

  const old = data.materials.find(
    (material) => material.id === id
  );

  if (!old) {
    throw new Error("Material not found.");
  }

  if (input.unit !== old.unit) {
    throw new Error("The stock unit cannot be changed.");
  }

  validateMaterial(input, data, id);

  return saveInventory({
    ...data,

    materials: data.materials.map((material) =>
      material.id === id
        ? {
            ...material,
            ...input,
            name: input.name.trim(),
            sku: input.sku.trim(),
          }
        : material
    ),
  });
}

// Receive or consume stock.

export function recordMovement(
  id: string,
  type: "Received" | "Consumed",
  quantity: number,
  reason: string
): Inventory {
  const data = readInventory();

  const material = data.materials.find(
    (item) => item.id === id
  );

  if (!material) {
    throw new Error("Material not found.");
  }

  if (type !== "Received" && type !== "Consumed") {
    throw new Error("Invalid movement type.");
  }

  if (
    !validQuantity(quantity, material.unit) ||
    quantity <= 0
  ) {
    throw new Error(
      "Enter a positive quantity in the correct unit."
    );
  }

  if (!reason.trim()) {
    throw new Error("Enter a reason or reference.");
  }

  const scale =
    quantityStep(material.unit) === 1 ? 1 : 1000;

  const current = Math.round(
    material.quantity * scale
  );

  const change = Math.round(quantity * scale);

  const balance =
    (
      current +
      (type === "Received" ? change : -change)
    ) / scale;

  if (balance < 0) {
    throw new Error(
      "Not enough stock for this movement."
    );
  }

  if (!validQuantity(balance, material.unit)) {
    throw new Error("Stock quantity is too large.");
  }

  return saveInventory({
    materials: data.materials.map((item) =>
      item.id === id
        ? { ...item, quantity: balance }
        : item
    ),

    movements: [
      movement(
        data,
        material,
        type,
        quantity,
        balance,
        reason.trim()
      ),
      ...data.movements,
    ],
  });
}
