
import React, { useState } from "react";
import {
  FiSearch,
  FiShoppingCart,
  FiEdit2,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiCreditCard,
} from "react-icons/fi";
import Loader from "../common/Loader";

export default function SalesHistoryTable({
  sales = [],
  loading,
  onEditSale,
  onDeleteSale,
  onRecordPayment,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const filteredSales = sales.filter(
    (s) =>
      (s.customer_name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (s.accessory_name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(
    filteredSales.length / itemsPerPage
  );

  const activePage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const indexOfLastItem = activePage * itemsPerPage;
  const indexOfFirstItem =
    indexOfLastItem - itemsPerPage;

  const currentItems = filteredSales.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

      {/* TABLE HEADER */}

      <div className="p-3.5 sm:p-5 border-b border-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">

        <div className="relative w-full sm:w-72">

          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            placeholder="Search sales history..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-green-100 outline-none transition-all"
          />

        </div>

        <div className="text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

          <FiShoppingCart className="text-green-500" />

          Total Records: {sales.length}

        </div>

      </div>

      {/* TABLE */}

      <div className="overflow-x-auto min-w-0">

        <table className="w-full text-left border-collapse min-w-[1000px]">

          <thead>

            <tr className="bg-gray-50/50">

              {[
                "Date & Customer",
                "Product",
                "Qty",
                "Discount",
                "Total",
                "Paid",
                "Balance",
                "Status",
                "Actions",
              ].map((heading, index) => (
                <th
                  key={heading}
                  className={`px-5 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 ${
                    index === 8
                      ? "text-right"
                      : index >= 2
                        ? "text-center"
                        : "text-left"
                  }`}
                >
                  {heading}
                </th>
              ))}

            </tr>

          </thead>

          <tbody className="divide-y divide-gray-50">

            {loading ? (

              <tr>
                <td colSpan={9} className="px-6 py-12 text-center">
                  <Loader />
                </td>
              </tr>

            ) : currentItems.length > 0 ? (

              currentItems.map((s) => {

                const total = Number(s.total_price || 0);
                const paid = Number(s.paid_amount || 0);
                const due = Number(s.due_amount || 0);

                const isFullyPaid = due <= 0;
                const isPartiallyPaid = paid > 0 && due > 0;

                return (

                  <tr
                    key={s.id}
                    className="hover:bg-gray-50/50 transition-colors group"
                  >

                    {/* CUSTOMER */}

                    <td className="px-5 py-4 whitespace-nowrap">

                      <p className="text-xs text-gray-400 font-bold mb-1">
                        {s.date}
                      </p>

                      <p className="text-sm font-bold text-gray-800 uppercase">
                        {s.customer_name}
                      </p>

                      {s.customer_phone && (
                        <p className="text-[10px] text-gray-400 font-medium">
                          {s.customer_phone}
                        </p>
                      )}

                    </td>

                    {/* PRODUCT */}

                    <td className="px-5 py-4 whitespace-nowrap">

                      <p className="text-sm font-bold text-pink-600 uppercase tracking-tight">
                        {s.accessory_name}
                      </p>

                    </td>

                    {/* QUANTITY */}

                    <td className="px-5 py-4 whitespace-nowrap text-center">

                      <span className="text-sm font-bold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-lg">
                        {s.quantity}
                      </span>

                    </td>

                    {/* DISCOUNT */}

                    <td className="px-5 py-4 whitespace-nowrap text-center">

                      <p className="text-sm font-bold text-red-400">

                        {Number(s.discount) > 0
                          ? `-₹${formatMoney(s.discount)}`
                          : "-"}

                      </p>

                    </td>

                    {/* TOTAL AMOUNT */}

                    <td className="px-5 py-4 whitespace-nowrap text-center">

                      <p className="text-sm font-black text-gray-800">
                        ₹{formatMoney(total)}
                      </p>

                    </td>

                    {/* PAID AMOUNT */}

                    <td className="px-5 py-4 whitespace-nowrap text-center">

                      <p className="text-sm font-bold text-green-600">
                        ₹{formatMoney(paid)}
                      </p>

                    </td>

                    {/* BALANCE DUE */}

                    <td className="px-5 py-4 whitespace-nowrap text-center">

                      <p
                        className={`text-sm font-bold ${
                          due > 0
                            ? "text-red-500"
                            : "text-green-600"
                        }`}
                      >
                        ₹{formatMoney(Math.max(0, due))}
                      </p>

                    </td>

                    {/* PAYMENT STATUS */}

                    <td className="px-5 py-4 whitespace-nowrap text-center">

                      {isFullyPaid ? (

                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-green-100 text-green-700">
                          FULLY PAID
                        </span>

                      ) : isPartiallyPaid ? (

                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700">
                          PARTIAL
                        </span>

                      ) : (

                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-red-100 text-red-600">
                          UNPAID
                        </span>

                      )}

                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4 whitespace-nowrap text-right">

                      <div className="flex justify-end items-center gap-2">

                        {due > 0 && (

                          <button
                            type="button"
                            onClick={() => onRecordPayment(s)}
                            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-green-600 bg-green-50 hover:bg-green-100 rounded-lg cursor-pointer transition-colors"
                          >
                            <FiCreditCard size={14} />
                            Collect Balance
                          </button>

                        )}

                        <button
                          type="button"
                          title="Edit sale"
                          onClick={() => onEditSale(s)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <FiEdit2 size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete sale"
                          onClick={() => onDeleteSale(s)}
                          className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <FiTrash2 size={16} />
                        </button>

                      </div>

                    </td>

                  </tr>

                );

              })

            ) : (

              <tr>

                <td
                  colSpan={9}
                  className="px-6 py-12 text-center text-gray-400 text-sm font-medium italic"
                >
                  No sales history found matching your search.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* PAGINATION */}

      {filteredSales.length > 0 && (

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3.5 sm:p-4 border-t border-gray-50 bg-gray-50/30">

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center sm:text-left">

            Showing {indexOfFirstItem + 1} to{" "}
            {Math.min(
              indexOfLastItem,
              filteredSales.length
            )}{" "}
            of {filteredSales.length} records

          </p>

          <div className="flex items-center flex-wrap justify-center gap-1">

            <button
              disabled={activePage === 1}
              onClick={() => setCurrentPage(activePage - 1)}
              className="p-1.5 sm:p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Previous Page"
            >
              <FiChevronLeft size={16} />
            </button>

            {Array.from(
              { length: totalPages },
              (_, i) => i + 1
            ).map((page) => (

              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activePage === page
                    ? "bg-green-500 text-white shadow-md shadow-green-100"
                    : "text-gray-400 hover:bg-white border border-transparent hover:border-gray-200"
                }`}
              >
                {page}
              </button>

            ))}

            <button
              disabled={
                activePage >= totalPages
              }
              onClick={() => setCurrentPage(activePage + 1)}
              className="p-1.5 sm:p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Next Page"
            >
              <FiChevronRight size={16} />
            </button>

          </div>

        </div>

      )}

    </div>
  );
}
