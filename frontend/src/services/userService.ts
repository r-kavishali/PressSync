
export const roles = [
  "Admin",
  "Manager",
  "Operator",
] as const;

export const modules = [
  "Dashboard",
  "Customers",
  "Quotations",
  "Orders",
  "Production",
  "Inventory",
  "Invoices & Payments",
  "Users & Roles",
  "Settings",
] as const;

export const accessLevels = [
  "None",
  "View",
  "Manage",
] as const;

export type Role = (typeof roles)[number];
export type Module = (typeof modules)[number];
export type Access = (typeof accessLevels)[number];

export type UserStatus = "Active" | "Inactive";

export type Permissions = Record<
  Role,
  Record<Module, Access>
>;

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
};

export type UserInput = Pick<
  User,
  "name" | "email" | "role"
>;

export type UserData = {
  users: User[];
  permissions: Permissions;
};

const STORAGE_KEY = "presssync-users-v1";

// Default role permissions.

function defaultPermissions(): Permissions {
  const admin = Object.fromEntries(
    modules.map((module) => [module, "Manage"])
  ) as Record<Module, Access>;

  return {
    Admin: admin,

    Manager: {
      Dashboard: "View",
      Customers: "Manage",
      Quotations: "Manage",
      Orders: "Manage",
      Production: "Manage",
      Inventory: "Manage",
      "Invoices & Payments": "Manage",
      "Users & Roles": "None",
      Settings: "None",
    },

    Operator: {
      Dashboard: "View",
      Customers: "None",
      Quotations: "None",
      Orders: "View",
      Production: "Manage",
      Inventory: "View",
      "Invoices & Payments": "None",
      "Users & Roles": "None",
      Settings: "None",
    },
  };
}

// Read user records.

export function readUserData(): UserData {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (raw === null) {
    return {
      users: [
        {
          id: "USR-0001",
          name: "PressSync Admin",
          email: "admin@presssync.example",
          role: "Admin",
          status: "Active",
          createdAt: new Date().toISOString(),
        },
      ],

      permissions: defaultPermissions(),
    };
  }

  const data = JSON.parse(raw) as UserData;

  if (
    !Array.isArray(data.users) ||
    !data.permissions
  ) {
    throw new Error("Invalid saved user data.");
  }

  return data;
}

// Save user records and permissions.

function saveUserData(data: UserData): UserData {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );

  return data;
}

// Validate user information.

function validateUser(
  input: UserInput,
  data: UserData,
  id?: string
) {
  if (!input.name.trim()) {
    throw new Error("Enter a full name.");
  }

  const email = input.email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  if (!roles.includes(input.role)) {
    throw new Error("Select a valid role.");
  }

  const duplicate = data.users.some(
    (user) =>
      user.id !== id &&
      user.email.toLowerCase() === email
  );

  if (duplicate) {
    throw new Error(
      "This email address is already registered."
    );
  }
}

// Prevent removal of the last active admin.

function ensureActiveAdmin(users: User[]) {
  const hasActiveAdmin = users.some(
    (user) =>
      user.role === "Admin" &&
      user.status === "Active"
  );

  if (!hasActiveAdmin) {
    throw new Error(
      "At least one active administrator must remain."
    );
  }
}

// Add a new user.

export function addUser(input: UserInput): UserData {
  const data = readUserData();

  validateUser(input, data);

  const next =
    Math.max(
      0,
      ...data.users.map((user) =>
        Number(user.id.split("-")[1])
      )
    ) + 1;

  const user: User = {
    id: "USR-" + String(next).padStart(4, "0"),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    status: "Active",
    createdAt: new Date().toISOString(),
  };

  return saveUserData({
    ...data,
    users: [user, ...data.users],
  });
}

// Update an existing user.

export function updateUser(
  id: string,
  input: UserInput
): UserData {
  const data = readUserData();

  if (!data.users.some((user) => user.id === id)) {
    throw new Error("User not found.");
  }

  validateUser(input, data, id);

  const users = data.users.map((user) =>
    user.id === id
      ? {
          ...user,
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          role: input.role,
        }
      : user
  );

  ensureActiveAdmin(users);

  return saveUserData({
    ...data,
    users,
  });
}

// Activate or deactivate a user.

export function setUserStatus(
  id: string,
  status: UserStatus
): UserData {
  const data = readUserData();

  if (!data.users.some((user) => user.id === id)) {
    throw new Error("User not found.");
  }

  if (
    status !== "Active" &&
    status !== "Inactive"
  ) {
    throw new Error("Invalid user status.");
  }

  const users = data.users.map((user) =>
    user.id === id
      ? { ...user, status }
      : user
  );

  ensureActiveAdmin(users);

  return saveUserData({
    ...data,
    users,
  });
}

// Save the role permission configuration.

export function savePermissions(
  permissions: Permissions
): UserData {
  const data = readUserData();

  for (const role of roles) {
    for (const module of modules) {
      const access = permissions[role]?.[module];

      if (!accessLevels.includes(access)) {
        throw new Error("Invalid permission.");
      }

      if (role === "Admin" && access !== "Manage") {
        throw new Error(
          "Administrator permissions cannot be removed."
        );
      }
    }
  }

  return saveUserData({
    ...data,
    permissions,
  });
}
