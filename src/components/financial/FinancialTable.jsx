import React, { useState } from "react";

import { FiArrowRight } from "react-icons/fi";

import ExpenseHistoryModal from "./ExpenseHistoryModal";

export default function FinancialTable({
  data = [],
}) {
  const [showHistory, setShowHistory] =
    useState(false);

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  return (
    <>

      <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#00000014]">

        {/* HEADER */}

        <div className="flex justify-between items-center mb-4">

          <h3 className="font-semibold">
            Recent Expenses
          </h3>

          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className="text-sm font-medium text-pink-500 hover:text-pink-600 cursor-pointer shrink-0 flex items-center gap-1"
          >

            View All

            <FiArrowRight size={15} />

          </button>

        </div>

        {/* RECENT EXPENSES */}

        <div className="space-y-3">

          {data && data.length > 0 ? (

            data.map((d, i) => (

              <div
                key={i}
                className="flex flex-wrap sm:flex-nowrap justify-between items-start border-b border-[#00000014] pb-2 text-sm gap-2"
              >

                <div className="min-w-0 flex-1">

                  <p className="truncate">
                    {d.date}
                  </p>

                  <p className="text-xs text-gray-400 truncate">

                    {d.desc}

                  </p>

                </div>

                <p className="text-gray-700 shrink-0 text-xs sm:text-sm">

                  {d.category}

                </p>

                <p className="font-medium shrink-0 text-xs sm:text-sm">

                  ₹{formatCurrency(d.amount)}

                </p>

                <span
                  className={`text-xs px-2 py-1 rounded shrink-0 whitespace-nowrap ${
                    d.status === "Paid"
                      ? "bg-green-100 text-green-600"
                      : "bg-orange-100 text-orange-500"
                  }`}
                >

                  {d.status}

                </span>

              </div>

            ))

          ) : (

            <p className="text-sm text-gray-500 py-4 text-center">

              No recent expenses.

            </p>

          )}

        </div>

      </div>

      {/* FULL EXPENSE HISTORY MODAL */}

      {showHistory && (

        <ExpenseHistoryModal
          onClose={() => setShowHistory(false)}
        />

      )}

    </>
  );
}