import React from "react";

import {
  FiBox,
  FiTrendingUp,
  FiAlertCircle,
} from "react-icons/fi";

export default function InventoryStatsCard({
  items = [],
}) {

  // INVENTORY CALCULATIONS

  const totalItems = items.length;

  const availableItems = items.filter(
    (item) => item.is_available
  ).length;

  const unavailableItems =
    totalItems - availableItems;

  const lowStockItems = items.filter(
    (item) => Number(item.available_stock || 0) <= 1
  ).length;

  // STATISTICS

  const stats = [

    {
      title: "Total Items",
      value: totalItems,
      sub: "Across all categories",
      icon: <FiBox />,
      color: "bg-pink-100 text-pink-600",
    },

    {
      title: "Available",
      value: availableItems,
      sub: "Ready for rental",
      icon: <FiTrendingUp />,
      color: "bg-green-100 text-green-600",
    },

    {
      title: "Unavailable",
      value: unavailableItems,
      sub: "Rented, washing, or repair",
      icon: <FiBox />,
      color: "bg-blue-100 text-blue-600",
    },

    {
      title: "Low Stock",
      value: lowStockItems,
      sub: "Needs attention",
      icon: <FiAlertCircle />,
      color: "bg-orange-100 text-orange-500",
    },

  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

      {stats.map((s, i) => (

        <div
          key={i}
          className="bg-white p-4 sm:p-5 rounded-xl border border-[#00000014] flex justify-between items-start transition-all hover:shadow-md"
        >

          {/* STAT INFORMATION */}

          <div className="min-w-0 flex-1">

            <p className="text-xs sm:text-sm text-gray-400 font-medium">

              {s.title}

            </p>

            <h2 className="text-xl sm:text-2xl font-bold mt-1 text-gray-800">

              {s.value}

            </h2>

            <p className="text-[11px] sm:text-xs text-gray-400 mt-1 break-words">

              {s.sub}

            </p>

          </div>

          {/* ICON */}

          <div
            className={`p-2.5 sm:p-3 rounded-lg text-base sm:text-lg shrink-0 ml-3 ${s.color}`}
          >

            {s.icon}

          </div>

        </div>

      ))}

    </div>
  );
}