import React from "react";

import { LuIndianRupee, LuScissors } from "react-icons/lu";
import { FiAlertCircle } from "react-icons/fi";
import { RiTShirt2Line } from "react-icons/ri";

export default function DashboardStats({ stats: data }) {

  if (!data) return null;

  const stats = [
    {
      title: "Total Revenue",
      value: data.total_revenue.toLocaleString(),
      change: null,
      icon: <LuIndianRupee />,
      color: "text-green-600 bg-green-50",
    },
    {
      title: "Active Rentals",
      value: data.rentals.active_orders,

      extra:
        data.rentals.overdue_orders > 0
          ? `${data.rentals.overdue_orders} overdue`
          : null,

      icon: <RiTShirt2Line />,
      color: "text-pink-600 bg-pink-50",
    },
    {
      title: "Stitching Orders",

      value:
        data.stitching.pending_count +
        data.stitching.ready_count,

      extra: `${data.stitching.ready_count} ready to deliver`,

      icon: <LuScissors />,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Low Stock Items",

      value: data.accessories.low_stock_count,

      extra:
        data.accessories.low_stock_count > 0
          ? "Action required"
          : "Inventory healthy",

      icon: <FiAlertCircle />,
      color: "text-orange-600 bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

      {stats.map((stat, i) => (

        <div
          key={i}
          className="bg-white p-4 sm:p-5 rounded-xl border border-[#00000010] flex justify-between items-center transition-all hover:shadow-md"
        >

          {/* STAT DETAILS */}

          <div className="min-w-0 flex-1 break-words">

            <p className="text-xs sm:text-sm text-gray-400 font-medium">

              {stat.title}

            </p>

            <h2 className="text-xl sm:text-2xl font-black mt-1 text-gray-800">

              {stat.title.includes("Revenue") ? "₹" : ""}

              {stat.value}

            </h2>

            {/* CHANGE */}

            {stat.change && (

              <p className="text-green-500 text-xs mt-2 font-bold flex items-center gap-1">

                <span>↑</span>

                {stat.change}

              </p>

            )}

            {/* ADDITIONAL INFORMATION */}

            {stat.extra && (

              <p
                className={`text-[10px] mt-2 font-black uppercase tracking-wider ${
                  stat.extra.includes("overdue") ||
                  stat.extra.includes("Action")
                    ? "text-red-500"
                    : "text-green-500"
                }`}
              >

                {stat.extra}

              </p>

            )}

          </div>

          {/* ICON */}

          <div className="bg-[#FFF1F5] text-[#D6336C] p-2.5 sm:p-3 rounded-lg text-base sm:text-lg shrink-0 ml-3">

            {stat.icon}

          </div>

        </div>

      ))}

    </div>
  );
}