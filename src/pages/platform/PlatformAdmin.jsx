import React, { useState } from "react";

import {
  FiGrid,
  FiShield,
  FiLogOut,
  FiBriefcase,
  FiClock,
} from "react-icons/fi";

import { useAuth } from "../../contexts/AuthContext";
import PlatformCompanies from "./PlatformCompanies";
import PlatformDashboard from "./PlatformDashboard";


export default function PlatformAdmin() {

  const { user, logout } = useAuth();
  const [activePage, setActivePage] = useState("dashboard");


  return (

    <div className="min-h-screen bg-[#F9FAFB] flex flex-col md:flex-row">


      {/* SIDEBAR */}

      <aside className="w-full md:w-64 bg-white border-r border-gray-100 md:fixed md:inset-y-0 flex flex-col">

        <div className="p-6 border-b border-gray-100">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 bg-pink-500 rounded-xl flex items-center justify-center text-white">

              <FiShield size={24} />

            </div>

            <div>

              <h1 className="text-lg font-bold text-gray-800">
                Perfect Fit
              </h1>

              <p className="text-xs text-gray-400">
                Platform Admin
              </p>

            </div>

          </div>

        </div>


        {/* NAVIGATION */}

        <nav className="flex-1 p-4 space-y-2">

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
                onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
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
            className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl"
          >

            <FiLogOut />

            Logout

          </button>

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <div className="flex-1 min-w-0 md:ml-64">


        {/* HEADER */}

        <header className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">

          <div>

            <h2 className="font-semibold text-gray-800">
              Administration
            </h2>

            <p className="text-xs text-gray-400">
              Platform management
            </p>

          </div>


          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold">

              {(
                user?.first_name ||
                user?.username ||
                "A"
              ).charAt(0).toUpperCase()}

            </div>

            <div>

              <p className="text-sm font-semibold text-gray-800">

                {user?.first_name || user?.username}

              </p>

              <p className="text-xs text-gray-500">
                Super Admin
              </p>

            </div>

          </div>

        </header>


        {/* DASHBOARD */}

        <main className="p-4 md:p-6">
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