
import { useEffect, useState } from "react";

import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import SummaryCards from "./components/dashboard/SummaryCards";
import ProductionChart from "./components/dashboard/ProductionChart";
import RecentJobs from "./components/dashboard/RecentJobs";
import Notifications from "./components/dashboard/Notifications";
import QuickActions from "./components/dashboard/QuickActions";
import UsersRolesPage from "./pages/UsersRolesPage";

import ProductionPage from "./pages/ProductionPage";
import CustomerPage from "./pages/CustomerPage";
import QuotationPage from "./pages/QuotationPage";
import OrderPage from "./pages/OrderPage";
import InventoryPage from "./pages/InventoryPage";
import InvoicePage from "./pages/InvoicePage";

type Theme = "light" | "dark";

function DashboardPage() {
  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-7">

      {/* Welcome Section */}

      <section>
        <h1 className="text-xl font-bold sm:text-2xl">
          Good Afternoon 👋
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Here's what's happening at PressSync today.
        </p>
      </section>

      {/* Dashboard Statistics */}

      <SummaryCards />

      {/* Dashboard Content */}

      <section className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-5 xl:gap-6">

        <div className="min-w-0 space-y-6 xl:col-span-3">
          <ProductionChart />
          <RecentJobs />
        </div>

        <div className="min-w-0 space-y-6 xl:col-span-2">
          <Notifications />
          <QuickActions />
        </div>

      </section>
    </main>
  );
}

function ModulePage({ title }: { title: string }) {
  return (
    <main className="min-w-0 p-4 sm:p-6 lg:p-7">

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">

        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
          {title}
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The {title.toLowerCase()} module is being prepared.
        </p>

      </div>
    </main>
  );
}

function App() {
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth >= 1024
  );

  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme =
      localStorage.getItem("presssync-theme");

    return savedTheme === "dark"
      ? "dark"
      : "light";
  });

  // Apply and save the selected theme.

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    localStorage.setItem("presssync-theme", theme);
  }, [theme]);

  // Update sidebar when screen size changes.

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 1024);
    };

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, []);

  // Close sidebar after mobile navigation.

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  // Update browser title.

  useEffect(() => {
    const pageName =
      location.pathname === "/"
        ? "Dashboard"
        : location.pathname
            .split("/")
            .filter(Boolean)
            .pop()
            ?.replace(/-/g, " ");

    const formattedName = pageName
      ? pageName.charAt(0).toUpperCase() +
        pageName.slice(1)
      : "Dashboard";

    document.title =
      `${formattedName} | PressSync`;
  }, [location.pathname]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light"
        ? "dark"
        : "light"
    );
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((current) => !current);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">

      {/* Sidebar */}

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      {/* Main Application */}

      <div
        className={`min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out ${
          isSidebarOpen
            ? "lg:ml-[260px]"
            : "lg:ml-0"
        }`}
      >

        {/* Top Navigation */}

        <Topbar
          theme={theme}
          toggleTheme={toggleTheme}
          onMenuClick={toggleSidebar}
        />

        {/* Application Routes */}

        <Routes>

          <Route
            path="/"
            element={<DashboardPage />}
          />

          <Route
            path="/customers"
            element={<CustomerPage />}
          />

          <Route
            path="/quotations"
            element={<QuotationPage />}
          />

          <Route
            path="/orders"
            element={<OrderPage />}
          />

          <Route
            path="/production"
            element={<ProductionPage />}
          />

          <Route
            path="/inventory"
            element={<InventoryPage />}
          />

          <Route
             path="/invoices-payments"
             element={<InvoicePage />}
          />

          <Route
            path="/users-roles"
            element={<UsersRolesPage />}
          />
          
          <Route
            path="/settings"
            element={<ModulePage title="Settings" />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </div>
    </div>
  );
}

export default App;
