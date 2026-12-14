
import {
  LayoutDashboard,
  Users,
  FileText,
  ShoppingBag,
  Printer,
  Boxes,
  CreditCard,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "Customers", icon: Users, path: "/customers" },
  { label: "Quotations", icon: FileText, path: "/quotations" },
  { label: "Orders", icon: ShoppingBag, path: "/orders" },
  { label: "Production", icon: Printer, path: "/production" },
  { label: "Inventory", icon: Boxes, path: "/inventory" },
  {
    label: "Invoices & Payments",
    icon: CreditCard,
    path: "/invoices-payments",
  },
];

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
      isActive
        ? "bg-blue-600 text-white shadow-lg"
        : "text-blue-100 hover:bg-white/10"
    }`;

  const handleNavigation = () => {
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile and tablet overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        aria-label="Sidebar navigation"
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[260px] flex-col bg-[#0B2A55] text-white shadow-xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-2xl font-bold">
              P
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                PressSync
              </h1>
              <p className="text-[11px] text-blue-200">
                Printing Business Management
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-blue-100 transition-colors hover:bg-white/10 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-3 py-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">
            Workspace
          </p>

          <div className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={handleNavigation}
                  className={linkClass}
                  tabIndex={isOpen ? 0 : -1}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="my-7 border-t border-white/15" />

          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">
            Management
          </p>

          <div className="space-y-1">
            <NavLink
              to="/users-roles"
              onClick={handleNavigation}
              className={linkClass}
              tabIndex={isOpen ? 0 : -1}
            >
              <ShieldCheck size={20} strokeWidth={1.8} />
              <span>Users & Roles</span>
            </NavLink>

            <NavLink
              to="/settings"
              onClick={handleNavigation}
              className={linkClass}
              tabIndex={isOpen ? 0 : -1}
            >
              <Settings size={20} strokeWidth={1.8} />
              <span>Settings</span>
            </NavLink>
          </div>
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-white/10 p-5">
          <p className="text-center text-xs text-blue-300/70">
            PressSync · Version 1.0
          </p>
        </div>
      </aside>
    </>
  );
}
