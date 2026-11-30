import React from "react";

import {
  FiBox,
  FiAlertCircle,
  FiClock,
  FiCalendar,
} from "react-icons/fi";

export default function RentalStats({ rentals = [] }) {

  // STATISTICS CALCULATIONS

  const activeRentals = rentals.filter(
    (r) => r.status === "ACTIVE"
  ).length;

  const overdueRentals = rentals.filter(
    (r) => r.status === "OVERDUE"
  ).length;

  const returnedRentals = rentals.filter(
    (r) => r.status === "RETURNED"
  ).length;

  const preBooked = rentals.filter(
    (r) => r.status === "PRE_BOOKED"
  );

// UPCOMING PICKUPS

const formatLocalDate = (date) => {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const today = new Date();

const nextWeek = new Date(today);

nextWeek.setDate(today.getDate() + 6);

const todayStr = formatLocalDate(today);

const nextWeekStr = formatLocalDate(nextWeek);

const upcomingPickups = preBooked.filter((r) => {
  if (!r.rental_date) return false;

  const pickupDate = r.rental_date.slice(0, 10);

  return (
    pickupDate >= todayStr &&
    pickupDate <= nextWeekStr
  );
}).length;

  const stats = [

    {
      title: "Pre-Bookings",
      value: preBooked.length,
      sub: `${upcomingPickups} pickups in 7 days`,
      icon: <FiCalendar />,
      color: "bg-blue-100 text-blue-600",
    },

    {
      title: "Active Rentals",
      value: activeRentals,
      sub: "Currently with customers",
      icon: <FiBox />,
      color: "bg-pink-100 text-pink-600",
    },

    {
      title: "Overdue Returns",
      value: overdueRentals,
      sub: "Immediate attention required",
      icon: <FiAlertCircle />,
      color: "bg-red-100 text-red-500",
    },

    {
      title: "Total Returns",
      value: returnedRentals,
      sub: "All successfully returned rentals",
      icon: <FiClock />,
      color: "bg-purple-100 text-purple-500",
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

            <p className="text-xs sm:text-sm text-gray-400 font-bold uppercase tracking-tight break-words">

              {s.title}

            </p>

            <h2 className="text-xl sm:text-2xl font-bold mt-1 text-gray-800">

              {s.value}

            </h2>

            <p className="text-[10px] sm:text-[11px] font-medium text-gray-500 mt-1 break-words">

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