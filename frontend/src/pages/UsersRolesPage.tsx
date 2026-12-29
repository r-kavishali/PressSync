
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  accessLevels,
  addUser,
  modules,
  readUserData,
  roles,
  savePermissions,
  setUserStatus,
  updateUser,
  type Access,
  type Module,
  type Permissions,
  type Role,
  type User,
  type UserInput,
} from "../services/userService";

const panel =
  "rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900";

const field =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const primary =
  "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";

const secondary =
  "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium dark:border-gray-600";

const label =
  "mb-1.5 block text-sm font-medium";

const roleColors: Record<Role, string> = {
  Admin:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",

  Manager:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",

  Operator:
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const emptyForm = (): UserInput => ({
  name: "",
  email: "",
  role: "Operator",
});

export default function UsersRolesPage() {
  const [data, setData] = useState(readUserData);

  const [tab, setTab] = useState<
    "users" | "permissions"
  >("users");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modal, setModal] = useState<
    "add" | "edit" | "view" | null
  >(null);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<UserInput>(emptyForm);

  const [draft, setDraft] =
    useState<Permissions>(() => data.permissions);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = data.users.find(
    (user) => user.id === selectedId
  );

  const changed =
    JSON.stringify(draft) !==
    JSON.stringify(data.permissions);

  // Search and filter users.

  const visible = useMemo(() => {
    return data.users.filter((user) => {
      const matchesRole =
        roleFilter === "All" ||
        user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" ||
        user.status === statusFilter;

      const matchesSearch = [
        user.id,
        user.name,
        user.email,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      return (
        matchesRole &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [
    data.users,
    roleFilter,
    statusFilter,
    search,
  ]);

  // User summary cards.

  const summary = [
    {
      name: "Total Users",
      value: data.users.length,
    },
    {
      name: "Active Users",
      value: data.users.filter(
        (user) => user.status === "Active"
      ).length,
    },
    {
      name: "Inactive Users",
      value: data.users.filter(
        (user) => user.status === "Inactive"
      ).length,
    },
    {
      name: "Active Admins",
      value: data.users.filter(
        (user) =>
          user.role === "Admin" &&
          user.status === "Active"
      ).length,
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

  function openEdit(user: User) {
    setSelectedId(user.id);

    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
    });

    setError("");
    setModal("edit");
  }

  // Create or edit user.

  function saveUser(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      const next =
        modal === "add"
          ? addUser(form)
          : updateUser(selectedId!, form);

      setData(next);

      setNotice(
        modal === "add"
          ? "User added."
          : "User updated."
      );

      close();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save user."
      );
    }
  }

  // Activate or deactivate user.

  function toggleStatus(user: User) {
    const next =
      user.status === "Active"
        ? "Inactive"
        : "Active";

    try {
      setData(setUserStatus(user.id, next));

      setNotice(
        user.name +
          " is now " +
          next.toLowerCase() +
          "."
      );

      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update status."
      );
    }
  }

  // Update permission draft.

  function changePermission(
    role: Role,
    module: Module,
    access: Access
  ) {
    setDraft((previous) => ({
      ...previous,

      [role]: {
        ...previous[role],
        [module]: access,
      },
    }));
  }

  // Save all role permissions.

  function saveRolePermissions() {
    try {
      const next = savePermissions(draft);

      setData(next);
      setDraft(next.permissions);
      setNotice("Role permissions saved.");
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save permissions."
      );
    }
  }

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6">

      {/* Page Header */}

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold">
            Users &amp; Roles
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage staff profiles and configure role permissions.
          </p>
        </div>

        {tab === "users" && (
          <button
            className={primary}
            onClick={openAdd}
          >
            + Add User
          </button>
        )}

      </header>

      {/* Prototype Notice */}

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        Frontend prototype: these profiles and permissions
        are stored locally. They do not grant or restrict
        actual system access.
      </div>

      {/* Notifications */}

      {notice && (
        <div
          role="status"
          className="flex justify-between rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950 dark:text-blue-200"
        >
          {notice}

          <button
            aria-label="Dismiss"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}

      {error && !modal && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {/* Summary Cards */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {summary.map((item) => (
          <div
            key={item.name}
            className={`${panel} p-5`}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.name}
            </p>

            <p className="mt-3 text-2xl font-bold">
              {item.value}
            </p>
          </div>
        ))}

      </section>

      {/* Page Tabs */}

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">

        {(["users", "permissions"] as const).map(
          (item) => (
            <button
              key={item}
              onClick={() => {
                setTab(item);
                setError("");
              }}
              className={`border-b-2 px-4 py-3 text-sm font-semibold ${
                tab === item
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-500"
              }`}
            >
              {item === "users"
                ? "User Directory"
                : "Role Permissions"}
            </button>
          )
        )}

      </div>

      {tab === "users" ? (

        /* User Directory */

        <section className={panel}>

          <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700 xl:flex-row xl:items-center">

            <h2 className="font-semibold">
              User Directory
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row">

              <input
                className={`${field} sm:w-56`}
                placeholder="Search users..."
                aria-label="Search users"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              <select
                className={`${field} sm:w-40`}
                aria-label="Filter role"
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value)
                }
              >

                <option value="All">
                  All Roles
                </option>

                {roles.map((role) => (
                  <option key={role}>
                    {role}
                  </option>
                ))}

              </select>

              <select
                className={`${field} sm:w-40`}
                aria-label="Filter status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >

                <option value="All">
                  All Statuses
                </option>

                <option>Active</option>
                <option>Inactive</option>

              </select>

            </div>

          </div>

          {/* Users Table */}

          <div className="overflow-x-auto">

            <table className="w-full min-w-[750px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">

                <tr>
                  {[
                    "User",
                    "Email",
                    "Role",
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

                {visible.map((user) => (

                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  >

                    <td className="px-4 py-4">

                      <p className="font-semibold">
                        {user.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {user.id}
                      </p>

                    </td>

                    <td className="px-4 py-4">
                      {user.email}
                    </td>

                    <td className="px-4 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${roleColors[user.role]}`}
                      >
                        {user.role}
                      </span>

                    </td>

                    <td className="px-4 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          user.status === "Active"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {user.status}
                      </span>

                    </td>

                    <td className="px-4 py-4">

                      <div className="flex gap-3">

                        <button
                          className="font-medium text-blue-600 dark:text-blue-400"
                          onClick={() => {
                            setSelectedId(user.id);
                            setError("");
                            setModal("view");
                          }}
                        >
                          View
                        </button>

                        <button
                          className="font-medium text-gray-600 dark:text-gray-300"
                          onClick={() => openEdit(user)}
                        >
                          Edit
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

                {!visible.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-10 text-center text-gray-500"
                    >
                      No users found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          <footer className="border-t border-gray-200 p-4 text-xs text-gray-500 dark:border-gray-700">
            Showing {visible.length} of{" "}
            {data.users.length} users
          </footer>

        </section>

      ) : (

        /* Role Permission Configuration */

        <section className={panel}>

          <div className="border-b border-gray-200 p-4 dark:border-gray-700">

            <h2 className="font-semibold">
              Role Permissions
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              None = no access · View = read only ·
              Manage = read and modify.
              Admin permissions remain fixed.
            </p>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">

                <tr>

                  <th className="px-4 py-4">
                    Module
                  </th>

                  {roles.map((role) => (
                    <th
                      key={role}
                      className="px-4 py-4"
                    >
                      {role}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

                {modules.map((module) => (

                  <tr key={module}>

                    <td className="px-4 py-3 font-medium">
                      {module}
                    </td>

                    {roles.map((role) => (

                      <td
                        key={role}
                        className="px-4 py-3"
                      >

                        <select
                          aria-label={role + " " + module}
                          disabled={role === "Admin"}
                          className={`${field} disabled:opacity-60`}
                          value={draft[role][module]}
                          onChange={(event) =>
                            changePermission(
                              role,
                              module,
                              event.target.value as Access
                            )
                          }
                        >

                          {accessLevels.map((access) => (
                            <option key={access}>
                              {access}
                            </option>
                          ))}

                        </select>

                      </td>

                    ))}

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* Permission Actions */}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-200 p-4 dark:border-gray-700">

            {changed && (
              <p className="mr-auto text-sm text-amber-600 dark:text-amber-400">
                Unsaved changes
              </p>
            )}

            <button
              className={secondary}
              onClick={() => {
                setDraft(data.permissions);
                setError("");
              }}
            >
              Reset Changes
            </button>

            <button
              className={primary}
              disabled={!changed}
              onClick={saveRolePermissions}
            >
              Save Permissions
            </button>

          </div>

        </section>

      )}

      {/* User Modal */}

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
            aria-labelledby="user-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl dark:bg-gray-900 sm:p-6"
          >

            <div className="mb-5 flex items-center justify-between">

              <h2
                id="user-title"
                className="text-lg font-bold"
              >
                {modal === "add"
                  ? "Add User"
                  : modal === "edit"
                    ? "Edit User"
                    : "User Details"}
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

            {/* View User */}

            {modal === "view" && selected ? (

              <div className="space-y-4">

                {[
                  ["User ID", selected.id],
                  ["Full Name", selected.name],
                  ["Email", selected.email],
                  ["Role", selected.role],
                  ["Status", selected.status],
                  [
                    "Created",
                    new Date(
                      selected.createdAt
                    ).toLocaleDateString("en-GB"),
                  ],
                ].map(([key, value]) => (

                  <div key={key}>

                    <p className="text-xs text-gray-500">
                      {key}
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {value}
                    </p>

                  </div>

                ))}

                <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">

                  <button
                    className={secondary}
                    onClick={() =>
                      toggleStatus(selected)
                    }
                  >
                    {selected.status === "Active"
                      ? "Deactivate"
                      : "Activate"}
                  </button>

                  <button
                    className={primary}
                    onClick={() =>
                      openEdit(selected)
                    }
                  >
                    Edit User
                  </button>

                </div>

              </div>

            ) : (

              /* Add and Edit User */

              <form
                className="space-y-4"
                onSubmit={saveUser}
              >

                <label>
                  <span className={label}>
                    Full Name *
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
                    placeholder="Enter staff member name"
                  />
                </label>

                <label>
                  <span className={label}>
                    Email *
                  </span>

                  <input
                    required
                    type="email"
                    className={field}
                    value={form.email}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        email: event.target.value,
                      })
                    }
                    placeholder="name@example.com"
                  />
                </label>

                <label>
                  <span className={label}>
                    Role
                  </span>

                  <select
                    className={field}
                    value={form.role}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        role: event.target.value as Role,
                      })
                    }
                  >

                    {roles.map((role) => (
                      <option key={role}>
                        {role}
                      </option>
                    ))}

                  </select>
                </label>

                <p className="text-xs text-gray-500">
                  This creates a local staff profile,
                  not a login account.
                </p>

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
                    Save User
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
