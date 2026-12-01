import React, { useState, useEffect } from "react";

import {
  FiX,
  FiPlus,
  FiCheck,
  FiRefreshCw,
} from "react-icons/fi";

import {
  addExpense,
  getExpenseCategories,
  createExpenseCategory,
} from "../../api/financialApi";

export default function AddExpenseModal({
  onClose,
  onSuccess,
}) {
  const [amount, setAmount] = useState("");

  const [category, setCategory] = useState("other");

  const [description, setDescription] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [categories, setCategories] = useState([]);

  const [loadingCategories, setLoadingCategories] =
    useState(true);

  const [categoryLoadError, setCategoryLoadError] =
    useState(false);

  const [showAddCategory, setShowAddCategory] =
    useState(false);

  const [newCategory, setNewCategory] = useState("");

  const [creatingCategory, setCreatingCategory] =
    useState(false);

  const [error, setError] = useState("");

  const [categoryError, setCategoryError] =
    useState("");

  const [reload, setReload] = useState(0);

  const busy = isLoading || creatingCategory;

  // LOAD EXPENSE CATEGORIES

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      setLoadingCategories(true);
      setCategoryLoadError(false);

      try {
        const response = await getExpenseCategories();

        if (!cancelled) {
          setCategories(response.data);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setCategoryLoadError(true);
        }
      } finally {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, [reload]);

  // CREATE NEW CATEGORY

  const handleAddCategory = async () => {
    if (creatingCategory || isLoading) return;

    const name = newCategory.trim();

    if (!name) {
      setCategoryError("Please enter a category name");
      return;
    }

    setCreatingCategory(true);
    setCategoryError("");

    try {
      const response = await createExpenseCategory({
        name,
      });

      const createdCategory = response.data;

      setCategories((prev) => {
        const exists = prev.some(
          (item) => item.value === createdCategory.value
        );

        if (exists) return prev;

        return [...prev, createdCategory];
      });

      // AUTOMATICALLY SELECT NEW CATEGORY

      setCategory(createdCategory.value);

      setNewCategory("");

      setShowAddCategory(false);

      setCategoryError("");
    } catch (err) {
      console.error(err);

      setCategoryError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          "Failed to create category"
      );
    } finally {
      setCreatingCategory(false);
    }
  };

  // SAVE EXPENSE

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      busy ||
      loadingCategories ||
      categoryLoadError ||
      showAddCategory
    ) {
      return;
    }

    setError("");

    if (
      !amount ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      setError("Please enter a valid amount");
      return;
    }

    if (!category) {
      setError("Please select a category");
      return;
    }

    setIsLoading(true);

    try {
      await addExpense({
        amount,
        category,
        description,
        method: "CASH",
      });

      if (onSuccess) {
        onSuccess();
      }

      onClose();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          "Failed to add expense"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6">

      <div className="bg-white w-full max-w-md rounded-xl border border-[#00000014] max-h-[90vh] flex flex-col">

        {/* HEADER */}

        <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-[#00000014] shrink-0">

          <h2 className="font-semibold text-lg">
            Add New Expense
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="p-1.5 hover:bg-gray-100 rounded-full transition disabled:opacity-50"
          >
            <FiX className="text-gray-500" />
          </button>

        </div>

        {/* FORM BODY */}

        <form
          id="add-expense-form"
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-5 text-sm flex-1 overflow-y-auto"
        >

          {/* EXPENSE CATEGORY */}

          <div className="space-y-2">

            <label className="text-xs text-gray-500 block mb-1">
              Category{" "}
              <span className="text-red-500">*</span>
            </label>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setError("");
              }}
              disabled={
                loadingCategories ||
                busy ||
                categoryLoadError
              }
              required
              className="input w-full"
            >

              {loadingCategories ? (
                <option value="">
                  Loading categories...
                </option>
              ) : categoryLoadError ? (
                <option value="">
                  Unable to load categories
                </option>
              ) : (
                categories.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.name}
                  </option>
                ))
              )}

            </select>

            {/* RETRY CATEGORY LOADING */}

            {categoryLoadError && (
              <button
                type="button"
                onClick={() => setReload((prev) => prev + 1)}
                className="text-xs text-red-500 font-semibold flex items-center gap-2"
              >
                <FiRefreshCw />
                Retry loading categories
              </button>
            )}

            {/* ADD CATEGORY BUTTON */}

            {!showAddCategory &&
              !loadingCategories &&
              !categoryLoadError && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setShowAddCategory(true);
                    setCategoryError("");
                  }}
                  className="flex items-center gap-2 text-xs font-semibold text-pink-500 hover:text-pink-600 disabled:opacity-50"
                >
                  <FiPlus size={15} />

                  Add New Category
                </button>
              )}

            {/* NEW CATEGORY FORM */}

            {showAddCategory && (

              <div className="p-3 rounded-xl border border-pink-100 bg-pink-50/50 space-y-3">

                <label className="text-xs text-pink-600 font-bold">
                  New Expense Category
                </label>

                <input
                  type="text"
                  value={newCategory}
                  maxLength={50}
                  placeholder="e.g. Electricity Bill"
                  disabled={busy}
                  onChange={(e) => {
                    setNewCategory(e.target.value);
                    setCategoryError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  className="input w-full bg-white"
                />

                {categoryError && (
                  <p className="text-xs text-red-500">
                    {categoryError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2">

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setShowAddCategory(false);
                      setNewCategory("");
                      setCategoryError("");
                    }}
                    className="px-3 py-2 text-xs font-medium text-gray-500 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleAddCategory}
                    disabled={
                      busy || !newCategory.trim()
                    }
                    className="px-4 py-2 rounded-lg bg-pink-500 text-white text-xs font-bold flex items-center gap-2 hover:bg-pink-600 disabled:opacity-50"
                  >

                    {creatingCategory ? (
                      <>
                        <FiRefreshCw className="animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <FiCheck />
                        Save Category
                      </>
                    )}

                  </button>

                </div>

              </div>
            )}

          </div>

          {/* DESCRIPTION */}

          <div>

            <label className="text-xs text-gray-500 block mb-1">
              Description
            </label>

            <textarea
              placeholder="Enter expense description..."
              value={description}
              maxLength={2000}
              disabled={busy}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              className="input w-full h-20 resize-none"
            />

          </div>

          {/* AMOUNT */}

          <div>

            <label className="text-xs text-gray-500 block mb-1">

              Amount (₹){" "}

              <span className="text-red-500">*</span>

            </label>

            <input
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              placeholder="0.00"
              value={amount}
              required
              disabled={busy}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              className="input w-full"
            />

          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-500 text-xs font-medium"
            >
              {error}
            </div>
          )}

        </form>

        {/* FOOTER */}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 px-5 sm:px-6 py-4 border-t border-[#00000014] shrink-0">

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="w-full sm:w-auto px-4 py-2.5 border border-[#00000014] rounded-lg text-sm cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="add-expense-form"
            disabled={
              busy ||
              loadingCategories ||
              categoryLoadError ||
              showAddCategory ||
              !category ||
              !amount
            }
            className="w-full sm:w-auto px-5 py-2.5 bg-pink-500 text-white rounded-lg text-sm cursor-pointer hover:bg-pink-600 disabled:opacity-50 flex items-center justify-center gap-2"
          >

            {isLoading && (
              <FiRefreshCw className="animate-spin" />
            )}

            {isLoading ? "Saving..." : "Add Expense"}

          </button>

        </div>

      </div>

    </div>
  );
}