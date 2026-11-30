import React from "react";

export default function SettingsSidebar({
  active,
  setActive,
}) {

  const items = [
    "Store Details",
    "Access & Security",
  ];

  return (
    <div className="w-full xl:w-56 shrink-0">

      {/* MOBILE & TABLET TABS */}

      <div className="flex xl:hidden overflow-x-auto no-scrollbar gap-2 border-b border-[#00000014] pb-1">

        {items.map((item) => (

          <button
            key={item}
            onClick={() => setActive(item)}
            className={`shrink-0 px-4 py-2 rounded-lg text-sm whitespace-nowrap ${
              active === item
                ? "bg-[#FFF5F8] text-pink-600 font-medium"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >

            {item}

          </button>

        ))}

      </div>

      {/* DESKTOP SIDEBAR */}

      <div className="hidden xl:block space-y-2">

        {items.map((item) => (

          <div
            key={item}
            onClick={() => setActive(item)}
            className={`px-4 py-3 rounded-lg cursor-pointer text-sm ${
              active === item
                ? "bg-[#FFF5F8] text-pink-600 font-medium"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >

            {item}

          </div>

        ))}

      </div>

    </div>
  );
}