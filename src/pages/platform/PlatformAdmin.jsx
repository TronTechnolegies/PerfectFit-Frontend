import React, { useState } from "react";

import {
  FiGrid,
  FiShield,
  FiLogOut,
  FiBriefcase,
  FiClock,
  FiMenu,
  FiX,
} from "react-icons/fi";

import { useAuth } from "../../contexts/AuthContext";
import PlatformCompanies from "./PlatformCompanies";
import PlatformDashboard from "./PlatformDashboard";


export default function PlatformAdmin() {

  const { user, logout } = useAuth();
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);


  return (

    <div className="min-h-screen bg-[#F9FAFB] flex flex-col lg:flex-row">

      {/* MOBILE BACKDROP */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 w-64 max-w-full bg-white border-r border-gray-100 z-50 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0 shadow-2xl"
            : "-translate-x-full"
        }`}
      >

        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-pink-500 rounded-xl flex items-center justify-center text-white shrink-0">

              <FiShield size={22} />

            </div>

            <div>

              <h1 className="text-base sm:text-lg font-bold text-gray-800">
                Perfect Fit
              </h1>

              <p className="text-xs text-gray-400">
                Platform Admin
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <FiX size={20} />
          </button>

        </div>


        {/* NAVIGATION */}

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">

        {[
            {
            id: "dashboard",
            label: "Dashboard",
            icon: FiGrid,
            },
            {
            id: "companies",
            label: "Companies",
            icon: FiBriefcase,
            },
            {
            id: "trials",
            label: "Free Trials",
            icon: FiClock,
            },
        ].map((item) => {

            const Icon = item.icon;

            return (

            <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer ${
                activePage === item.id
                    ? "bg-pink-50 text-pink-600"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
            >

                <Icon size={18} />

                {item.label}

            </button>

            );

        })}

        </nav>


        {/* LOGOUT */}

        <div className="p-4 border-t border-gray-100">

          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium text-sm transition-colors cursor-pointer"
          >

            <FiLogOut />

            Logout

          </button>

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <div className="flex-1 min-w-0 lg:ml-64 flex flex-col">


        {/* HEADER */}

        <header className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3.5 sm:py-4 flex justify-between items-center">

          <div className="flex items-center gap-2 sm:gap-3 min-w-0">

            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 -ml-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg focus:outline-none transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <FiMenu size={22} />
            </button>

            <div className="truncate">

              <h2 className="font-semibold text-gray-800 text-base sm:text-lg truncate">
                Administration
              </h2>

              <p className="text-xs text-gray-400 hidden xs:block">
                Platform management
              </p>

            </div>

          </div>


          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">

            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">

              {(
                user?.first_name ||
                user?.username ||
                "A"
              ).charAt(0).toUpperCase()}

            </div>

            <div className="hidden sm:block text-left max-w-[140px] xl:max-w-[240px]">
              
              <p className="text-sm font-semibold text-gray-800 leading-tight truncate">
                {user?.first_name || user?.username}
              </p>

              <p className="text-xs text-gray-500 leading-tight">
                Super Admin
              </p>

            </div>

          </div>

        </header>


        {/* CONTENT */}

        <main className="p-3 sm:p-4 md:p-6 flex-1 min-w-0">
        {activePage === "dashboard" && (
            <PlatformDashboard />
        )}
        {activePage === "companies" && (
            <PlatformCompanies key="companies" />
        )}
        {activePage === "trials" && (
            <PlatformCompanies
            key="trials"
            trialOnly={true}
            />
        )}
        </main>

      </div>

    </div>

  );

}
