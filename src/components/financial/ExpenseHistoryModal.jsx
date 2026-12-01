import React, { useEffect, useState } from "react";

import {
  FiX,
  FiFilter,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiCreditCard,
  FiSearch,
} from "react-icons/fi";

import {
  getAllExpenses,
  getExpenseCategories,
} from "../../api/financialApi";

const emptyFilters = {
  from_date: "",
  to_date: "",
  category: "",
};

const formatCurrency = (value) => {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export default function ExpenseHistoryModal({
  onClose,
}) {
  const [expenses, setExpenses] = useState([]);

  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState({
    ...emptyFilters,
  });

  const [appliedFilters, setAppliedFilters] =
    useState({
      ...emptyFilters,
    });

  const [page, setPage] = useState(1);

  const [totalAmount, setTotalAmount] = useState(0);

  const [totalRecords, setTotalRecords] = useState(0);

  const [totalPages, setTotalPages] = useState(1);

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [filterError, setFilterError] = useState("");

  const [categoryError, setCategoryError] =
    useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  // LOAD EXPENSE CATEGORIES

  useEffect(() => {
    let cancelled = false;

    getExpenseCategories()
      .then((response) => {
        if (!cancelled) {
          setCategories(response.data);
          setCategoryError(false);
        }
      })
      .catch((err) => {
        console.error(err);

        if (!cancelled) {
          setCategoryError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // LOAD EXPENSE HISTORY

  useEffect(() => {
    let cancelled = false;

    const loadExpenses = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getAllExpenses({
          ...appliedFilters,
          page,
        });

        if (cancelled) return;

        const data = response.data;

        setExpenses(data.results || []);

        setTotalAmount(data.total_amount || 0);

        setTotalRecords(data.total_records || 0);

        setTotalPages(data.total_pages || 1);

        setCurrentPage(data.current_page || 1);
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setExpenses([]);
          setTotalAmount(0);
          setTotalRecords(0);
          setTotalPages(1);
          setCurrentPage(1);

          setError(
            err.response?.data?.error ||
              "Failed to load expense history"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadExpenses();

    return () => {
      cancelled = true;
    };
  }, [appliedFilters, page, refreshKey]);

  // UPDATE FILTERS

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFilterError("");
  };

  // APPLY FILTERS

  const handleApplyFilters = (e) => {
    e.preventDefault();

    if (
      filters.from_date &&
      filters.to_date &&
      filters.from_date > filters.to_date
    ) {
      setFilterError(
        "From date cannot be after to date"
      );

      return;
    }

    setFilterError("");

    setPage(1);

    setAppliedFilters({
      ...filters,
    });
  };

  // RESET FILTERS

  const handleReset = () => {
    setFilters({
      ...emptyFilters,
    });

    setAppliedFilters({
      ...emptyFilters,
    });

    setFilterError("");

    setPage(1);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5"
      onClick={onClose}
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Expense History"
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 shrink-0">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center">
              <FiCreditCard size={22} />
            </div>

            <div>

              <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                Expense History
              </h2>

              <p className="text-xs text-gray-400 mt-1">
                View and filter all expense records
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close expense history"
            className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <FiX size={22} />
          </button>

        </div>

        {/* SCROLLABLE BODY */}

        <div className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 space-y-5">

          {/* SUMMARY CARDS */}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

            <div className="rounded-xl border border-pink-100 bg-pink-50/50 p-4">

              <p className="text-xs text-gray-500">
                Filtered Total Expenses
              </p>

              <p className="text-xl sm:text-2xl font-black text-pink-600 mt-1">
                {loading
                  ? "..."
                  : `₹${formatCurrency(totalAmount)}`}
              </p>

            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">

              <p className="text-xs text-gray-500">
                Total Expense Records
              </p>

              <p className="text-xl sm:text-2xl font-black text-gray-800 mt-1">
                {loading ? "..." : totalRecords}
              </p>

            </div>

          </div>

          {/* FILTER SECTION */}

          <form
            onSubmit={handleApplyFilters}
            className="rounded-xl border border-gray-100 p-4 space-y-4"
          >

            <div className="flex items-center gap-2 text-sm text-gray-700 font-bold">

              <FiFilter className="text-pink-500" />

              Filter Expenses

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              {/* FROM DATE */}

              <div>

                <label className="block text-xs font-medium text-gray-500 mb-1">
                  From Date
                </label>

                <input
                  type="date"
                  name="from_date"
                  value={filters.from_date}
                  onChange={handleFilterChange}
                  className="input w-full"
                />

              </div>

              {/* TO DATE */}

              <div>

                <label className="block text-xs font-medium text-gray-500 mb-1">
                  To Date
                </label>

                <input
                  type="date"
                  name="to_date"
                  value={filters.to_date}
                  onChange={handleFilterChange}
                  min={filters.from_date || undefined}
                  className="input w-full"
                />

              </div>

              {/* CATEGORY */}

              <div>

                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Category
                </label>

                <select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="input w-full"
                >

                  <option value="">
                    All Categories
                  </option>

                  {categories.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.name}
                    </option>
                  ))}

                </select>

                {categoryError && (
                  <p className="text-xs text-red-500 mt-1">
                    Unable to load category options.
                    All expenses are still available.
                  </p>
                )}

              </div>

            </div>

            {filterError && (
              <p className="text-xs text-red-500">
                {filterError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">

              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-500 hover:bg-gray-50"
              >
                Reset
              </button>

              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-pink-500 text-white text-sm font-semibold flex items-center gap-2 hover:bg-pink-600"
              >
                <FiSearch />

                Apply Filters
              </button>

            </div>

          </form>

          {/* EXPENSE TABLE */}

          {loading ? (

            <div className="py-16 flex flex-col items-center gap-3 text-gray-400">

              <FiRefreshCw
                size={24}
                className="animate-spin text-pink-500"
              />

              <p className="text-sm">
                Loading expenses...
              </p>

            </div>

          ) : error ? (

            <div className="py-10 text-center space-y-3">

              <p className="text-sm text-red-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRefreshKey((prev) => prev + 1)
                }
                className="bg-pink-50 text-pink-500 px-4 py-2 rounded-lg text-sm font-semibold"
              >
                Try Again
              </button>

            </div>

          ) : expenses.length === 0 ? (

            <div className="py-16 text-center">

              <FiCreditCard
                size={30}
                className="mx-auto text-gray-300 mb-3"
              />

              <p className="text-sm text-gray-500">
                No expenses found.
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Try changing the selected filters.
              </p>

            </div>

          ) : (

            <div className="border border-gray-100 rounded-xl overflow-x-auto">

              <table className="w-full min-w-[750px] text-sm text-left">

                <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">

                  <tr>

                    <th className="px-4 py-4">
                      Date
                    </th>

                    <th className="px-4 py-4">
                      Category
                    </th>

                    <th className="px-4 py-4">
                      Description
                    </th>

                    <th className="px-4 py-4 text-right">
                      Amount
                    </th>

                    <th className="px-4 py-4">
                      Payment
                    </th>

                    <th className="px-4 py-4">
                      Status
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-100">

                  {expenses.map((expense) => (

                    <tr
                      key={expense.id}
                      className="hover:bg-gray-50 transition"
                    >

                      <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                        {expense.date}
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-800">

                        {expense.category}

                      </td>

                      <td className="px-4 py-4 text-gray-500 max-w-[250px] break-words">

                        {expense.description || "-"}

                      </td>

                      <td className="px-4 py-4 text-right whitespace-nowrap font-bold text-gray-800">

                        ₹{formatCurrency(expense.amount)}

                      </td>

                      <td className="px-4 py-4 whitespace-nowrap text-gray-600">

                        {expense.payment_method}

                      </td>

                      <td className="px-4 py-4">

                        <span className="px-2.5 py-1 rounded-md bg-green-50 text-green-600 text-xs font-semibold">

                          {expense.status}

                        </span>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* FOOTER & PAGINATION */}

        <div className="border-t border-gray-100 px-4 sm:px-6 py-4 shrink-0 flex flex-wrap items-center justify-between gap-3">

          <p className="text-xs text-gray-500">

            Showing {expenses.length} of {totalRecords} records

          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={currentPage <= 1 || loading}
              onClick={() => setPage(currentPage - 1)}
              className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <FiChevronLeft size={18} />
            </button>

            <span className="px-3 py-2 text-xs font-bold text-gray-600">

              Page {currentPage} of {totalPages}

            </span>

            <button
              type="button"
              disabled={
                currentPage >= totalPages || loading
              }
              onClick={() => setPage(currentPage + 1)}
              className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <FiChevronRight size={18} />
            </button>

          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}