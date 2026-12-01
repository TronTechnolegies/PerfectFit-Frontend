import React from "react";
import {
  FiBox,
  FiCalendar,
  FiCreditCard,
  FiLayers,
  FiScissors,
  FiSettings,
  FiTag,
  FiLogOut,
  FiX,
} from "react-icons/fi";

import { MdOutlineDashboard } from "react-icons/md";
import { TbShoppingBagSearch } from "react-icons/tb";
import { useAuth } from "../../contexts/AuthContext";
import ProtectedImage from "../common/ProtectedImage";
import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
    isActive
      ? "bg-pink-100 text-pink-600 font-medium"
      : "text-gray-600 hover:bg-gray-100"
  }`;

export default function Sidebar({
  sidebarOpen = false,
  setSidebarOpen,
}) {
  const { user, logout } = useAuth();

  const company = user?.company;

  const handleNavClick = () => {
    if (setSidebarOpen) {
      setSidebarOpen(false);
    }
  };

  return (
    <aside
      className={`fixed left-0 top-0 w-64 max-w-full h-dvh bg-[#FFF7F9] border-r border-[#00000014] flex flex-col z-50 transition-transform duration-300 ease-in-out ${
        sidebarOpen
          ? "translate-x-0 shadow-2xl"
          : "-translate-x-full lg:translate-x-0"
      }`}
    >

      {/* LOGO & CLOSE BUTTON */}

      <div className="p-4 border-b border-[#00000014] relative">

        <button
          type="button"
          onClick={() => setSidebarOpen?.(false)}
          className="lg:hidden absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-700 hover:bg-pink-100/60 rounded-lg transition-colors cursor-pointer"
          aria-label="Close Sidebar"
        >
          <FiX size={20} />
        </button>

        <div className="flex flex-col items-center justify-center gap-2 p-2">

          {company?.logo ? (
            <ProtectedImage
              src={company.logo}
              alt={company.name}
              className="max-h-16 max-w-full object-contain"
            />
          ) : (
            <img
              src="/logo.png"
              alt="Perfect Fit"
              className="max-h-16 w-auto object-contain"
            />
          )}

          <h2 className="text-sm font-semibold text-gray-800 text-center break-words max-w-full">
            {company?.name || "Perfect Fit"}
          </h2>

        </div>
      </div>

      {/* MENU */}

      <div className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* DASHBOARD */}

        <NavLink
          to="/dashboard"
          className={linkClass}
          onClick={handleNavClick}
        >
          <MdOutlineDashboard /> Dashboard
        </NavLink>

        {/* CORE MODULES */}

        <div>
          <p className="text-xs font-semibold text-gray-400 mb-2 uppercase">
            Core Modules
          </p>

          <div className="space-y-1">

            <NavLink
              to="/inventory"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiBox /> Inventory Management
            </NavLink>

            <NavLink
              to="/categories"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiLayers /> Categories
            </NavLink>

            <NavLink
              to="/rental"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiCalendar /> Rental Management
            </NavLink>

            <NavLink
              to="/stitching"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiScissors /> Sales & Custom Stitching
            </NavLink>

            <NavLink
              to="/accessories"
              className={linkClass}
              onClick={handleNavClick}
            >
              <TbShoppingBagSearch /> Accessories
            </NavLink>

            <NavLink
              to="/coupons"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiTag /> Coupons & Offers
            </NavLink>

          </div>
        </div>

        {/* FINANCE */}

        <div>
          <p className="text-xs font-semibold text-gray-400 mb-2 uppercase">
            Finance & Analytics
          </p>

          <div className="space-y-1">

            {/* Billing & Payments intentionally disabled */}

            <NavLink
              to="/financial"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiCreditCard /> Financial Management
            </NavLink>

            {/* Reports intentionally disabled */}

          </div>
        </div>

        {/* ADMINISTRATION */}

        <div>
          <p className="text-xs font-semibold text-gray-400 mb-2 uppercase">
            Administration
          </p>

          <div className="space-y-1">

            {/* Multi-Branch Setup intentionally disabled */}

            <NavLink
              to="/settings"
              className={linkClass}
              onClick={handleNavClick}
            >
              <FiSettings /> System Settings
            </NavLink>

          </div>
        </div>

      </div>

      {/* LOGOUT */}
      <div className="mt-auto shrink-0 border-t border-pink-100 p-4">
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
        >
          <FiLogOut size={18} />
          Logout
        </button>
      </div>

    </aside>
  );
}
