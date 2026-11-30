import React, { useState } from "react";

export default function ReportsTabs() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Financial", "Sales & Rentals", "Inventory", "Customers"];

  return (
    <div className="overflow-x-auto no-scrollbar border-b border-[#00000014] mb-4 pt-4">
      <div className="flex gap-4 sm:gap-6 w-max sm:w-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={`shrink-0 pb-2 text-sm whitespace-nowrap ${
              active === tab ? "text-pink-600 border-b-2 border-pink-500" : "text-gray-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
