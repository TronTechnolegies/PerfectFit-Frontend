import {
  FiMapPin,
  FiCalendar,
  FiChevronDown,
  FiLogOut,
  FiMenu,
} from "react-icons/fi";

import { useLocation } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";

const Header = ({
  sidebarOpen = false,
  setSidebarOpen,
}) => {

  const location = useLocation();

  const [open, setOpen] = useState(false);

  const { user, logout, isPasswordEnabled } = useAuth();

  const displayName =
    user?.first_name ||
    user?.username ||
    "Owner";

  const getTitle = () => {
    const path = location.pathname.split("/")[1];

    if (!path) return "Dashboard";

    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const today = new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    setCurrentDate(today);
  }, []);

  return (
    <header className="sticky top-0 z-30 shrink-0 flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 bg-white border-b border-[#00000014] transition-all duration-300">

      {/* LEFT SECTION */}
      <div className="flex gap-2 sm:gap-4 items-center min-w-0">

        {/* MOBILE MENU */}
        <button
          type="button"
          onClick={() => setSidebarOpen?.(!sidebarOpen)}
          className="lg:hidden shrink-0 p-2 -ml-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg focus:outline-none transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={sidebarOpen}
        >
          <FiMenu size={22} />
        </button>

        {/* PAGE TITLE */}
        <h1 className="text-base sm:text-lg font-semibold text-gray-800 truncate">
          {getTitle()}
        </h1>

        {/* DIVIDER */}
        <div className="hidden sm:block border border-[#00000014] h-[20px]" />

        {/* COMPANY LOCATION */}
        <div className="hidden sm:flex items-center gap-2 text-xs sm:text-sm text-[#7A2A3F] bg-[#FFF5F8] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-[#00000014] max-w-[150px] md:max-w-xs truncate">

          <FiMapPin className="shrink-0" />

          <span className="truncate">
            {user?.company?.location?.trim() ||
              "Location not set"}
          </span>

        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">

        {/* CURRENT DATE */}
        <div className="hidden md:flex items-center gap-2 text-xs sm:text-sm text-gray-500 font-medium whitespace-nowrap">

          <FiCalendar className="text-pink-500 shrink-0" />

          {currentDate}

        </div>

        {/* DIVIDER */}
        <div className="hidden md:block border border-[#00000014] h-[20px]" />

        {/* PROFILE */}
        <div className="relative">

          <div
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 cursor-pointer rounded-lg hover:bg-gray-50 select-none"
          >

            {/* AVATAR */}
            <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-white font-bold shadow-sm shrink-0 text-sm">

              {displayName.charAt(0).toUpperCase()}

            </div>

            {/* USER DETAILS */}
            <div className="hidden md:block text-left min-w-0 max-w-[140px] xl:max-w-[240px]">

              <p className="text-sm font-medium leading-tight truncate">
                {displayName}
              </p>

              <p className="text-xs text-gray-500 leading-tight">
                Company Owner
              </p>

            </div>

            <FiChevronDown className="text-gray-500 shrink-0 text-xs sm:text-sm" />

          </div>

          {/* PROFILE DROPDOWN */}
          {open && isPasswordEnabled && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-[#00000014] rounded-lg shadow-md overflow-hidden z-50">

              <button
                onClick={logout}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-gray-50 cursor-pointer transition-colors text-left"
              >
                <FiLogOut />

                Logout

              </button>

            </div>
          )}

        </div>
      </div>
    </header>
  );
};

export default Header;