import React from "react";

import {
  FiScissors,
  FiTag,
  FiCheckSquare,
  FiCheckCircle,
} from "react-icons/fi";

export default function StitchingStats({ orders = [] }) {

  // STATISTICS CALCULATIONS

  const activeOrders = orders.filter(
    (o) =>
      o.status === "in_progress" ||
      o.status === "pending"
  ).length;

  const readyOrders = orders.filter(
    (o) => o.status === "ready"
  ).length;

  const deliveredOrders = orders.filter(
    (o) => o.status === "delivered"
  ).length;

  const stats = [

    {
      title: "Active Custom Orders",
      value: activeOrders,
      sub: "Currently in production",
      icon: <FiScissors />,
      color: "bg-pink-100 text-pink-600",
    },

    {
      title: "Ready for Delivery",
      value: readyOrders,
      sub: "Awaiting customer pickup",
      icon: <FiCheckSquare />,
      color: "bg-green-100 text-green-600",
    },

    {
      title: "Completed Orders",
      value: deliveredOrders,
      sub: "All successfully delivered orders",
      icon: <FiCheckCircle />,
      color: "bg-pink-100 text-pink-500",
    },

    {
      title: "Total Orders",
      value: orders.length,
      sub: "Across all time",
      icon: <FiTag />,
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

          {/* STAT DETAILS */}

          <div className="min-w-0 flex-1">

            <p className="text-xs sm:text-sm text-gray-400 font-medium break-words">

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