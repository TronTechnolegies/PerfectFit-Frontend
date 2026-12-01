import React, { useState, useEffect, useRef } from "react";

import {
  FiX,
  FiPackage,
  FiTag,
  FiDollarSign,
  FiCheck,
  FiRefreshCw,
  FiFileText,
  FiPlus,
} from "react-icons/fi";

import ProtectedImage from "../common/ProtectedImage";

import {
  getAccessoryCategories,
  createAccessoryCategory,
} from "../../api/accessoriesApi";

export default function AddEditAccessoryModal({
  onClose,
  onSave,
  accessory = null,
}) {
  // FORM STATE

  const [form, setForm] = useState({
    name: "",
    category: "Formal",
    price: "",
    stock: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState(null);

  // CATEGORY STATES

  const [categories, setCategories] = useState([]);

  const [loadingCategories, setLoadingCategories] =
    useState(true);

  const [categoryLoadError, setCategoryLoadError] =
    useState(false);

  const [categoryRetry, setCategoryRetry] =
    useState(0);

  const [showAddCategory, setShowAddCategory] =
    useState(false);

  const [newCategory, setNewCategory] =
    useState("");

  const [addingCategory, setAddingCategory] =
    useState(false);

  const categoryLock = useRef(false);
  const saveLock = useRef(false);

  // IMAGE STATES

  const [imagePreview, setImagePreview] =
    useState(null);

  const [imageFile, setImageFile] =
    useState(null);

  const busy = saving || addingCategory;

  const cannotSave =
    busy ||
    loadingCategories ||
    categoryLoadError ||
    showAddCategory ||
    categories.length === 0;

  // LOAD EXISTING ACCESSORY

  useEffect(() => {
    if (accessory) {
      setForm({
        name: accessory.name || "",
        category: accessory.category || "Formal",
        price: accessory.price ?? "",
        stock: accessory.stock ?? "",
        description: accessory.description || "",
      });
    } else {
      setForm({
        name: "",
        category: "Formal",
        price: "",
        stock: "",
        description: "",
      });
    }

    setImageFile(null);

  }, [accessory]);

  // IMAGE PREVIEW

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(accessory?.image_url || null);
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);

    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };

  }, [imageFile, accessory]);

  // LOAD DYNAMIC CATEGORIES

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      setLoadingCategories(true);
      setCategoryLoadError(false);

      try {
        const response = await getAccessoryCategories();

        if (!active) return;

        const categoryList = response.data
          .map((item) => item.name)
          .filter(Boolean);

        setCategories(categoryList);

        setForm((prev) => ({
          ...prev,
          category:
            prev.category ||
            categoryList[0] ||
            "",
        }));

      } catch (err) {

        if (active) {
          setCategoryLoadError(true);

          setToast({
            message: "Failed to load categories",
            type: "error",
          });
        }

      } finally {

        if (active) {
          setLoadingCategories(false);
        }

      }
    };

    loadCategories();

    return () => {
      active = false;
    };

  }, [categoryRetry]);

  // HANDLE FORM CHANGE

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE IMAGE CHANGE

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setToast({
        message: "Please select a valid image",
        type: "error",
      });
      return;
    }

    setImageFile(file);
  };

  // CREATE NEW CATEGORY

  const handleAddCategory = async () => {

    const name = newCategory
      .trim()
      .replace(/\s+/g, " ");

    if (
      !name ||
      categoryLock.current ||
      saveLock.current ||
      loadingCategories
    ) {
      return;
    }

    if (name.length > 100) {
      setToast({
        message: "Category name is too long",
        type: "error",
      });
      return;
    }

    // CHECK EXISTING CATEGORY

    const existingCategory = categories.find(
      (cat) =>
        cat.toLowerCase() === name.toLowerCase()
    );

    if (existingCategory) {

      setForm((prev) => ({
        ...prev,
        category: existingCategory,
      }));

      setNewCategory("");
      setShowAddCategory(false);

      setToast({
        message: "Category already exists. Selected existing category.",
        type: "info",
      });

      return;
    }

    categoryLock.current = true;
    setAddingCategory(true);
    setToast(null);

    try {

      const response = await createAccessoryCategory({
        name,
      });

      const categoryName = response.data.name;

      // UPDATE DROPDOWN

      setCategories((prev) =>
        [...new Set([...prev, categoryName])].sort(
          (a, b) => a.localeCompare(b)
        )
      );

      // AUTO SELECT NEW CATEGORY

      setForm((prev) => ({
        ...prev,
        category: categoryName,
      }));

      setNewCategory("");
      setShowAddCategory(false);

      setToast({
        message:
          response.data.message ||
          "Category created successfully",
        type: "success",
      });

    } catch (err) {

      setToast({
        message:
          err.response?.data?.error ||
          "Failed to create category",
        type: "error",
      });

    } finally {

      categoryLock.current = false;
      setAddingCategory(false);

    }
  };

  // CANCEL CATEGORY CREATION

  const handleCancelCategory = () => {

    if (addingCategory) return;

    setShowAddCategory(false);
    setNewCategory("");
  };

  // SAVE ACCESSORY

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      cannotSave ||
      saveLock.current ||
      categoryLock.current
    ) {
      return;
    }

    // VALIDATE REQUIRED FIELDS

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      form.price === "" ||
      form.stock === "" ||
      form.stock === null ||
      form.stock === undefined
    ) {
      setToast({
        message: "Please fill all required fields",
        type: "error",
      });

      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      price > 99999999.99
    ) {
      setToast({
        message: "Please enter a valid selling price",
        type: "error",
      });

      return;
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0 ||
      stock > 2147483647
    ) {
      setToast({
        message: "Please enter a valid stock quantity",
        type: "error",
      });

      return;
    }

    saveLock.current = true;
    setSaving(true);
    setToast(null);

    const formData = new FormData();

    formData.append("name", form.name.trim());

    formData.append("category", form.category);

    formData.append("price", form.price);

    formData.append("stock", form.stock);

    formData.append(
      "description",
      form.description || ""
    );

    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {

      await onSave(formData);

      onClose();

    } catch (err) {

      setToast({
        message:
          err.response?.data?.error ||
          "Failed to save accessory",
        type: "error",
      });

    } finally {

      saveLock.current = false;
      setSaving(false);

    }
  };

  // CATEGORY OPTIONS
  // Preserve existing accessory category while editing.

  const categoryOptions = [
    ...new Set([
      ...categories,
      form.category,
    ].filter(Boolean)),
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[60] p-3 sm:p-4 md:p-6 backdrop-blur-sm overflow-hidden">

      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col"
      >

        {/* HEADER */}

        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-5 border-b border-gray-100 bg-gray-50/30 shrink-0">

          <div className="flex items-center gap-3">

            <div className="p-2 bg-pink-100 rounded-lg">

              <FiPackage className="text-pink-600" />

            </div>

            <div>

              <h2 className="text-base sm:text-lg font-bold text-gray-800">

                {accessory
                  ? "Edit Accessory"
                  : "Add New Accessory"}

              </h2>

              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">

                Product Inventory Management

              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="p-2 hover:bg-white hover:shadow-sm rounded-full transition-all text-gray-400 hover:text-gray-600 cursor-pointer disabled:opacity-50"
            aria-label="Close modal"
          >

            <FiX />

          </button>

        </div>

        {/* FORM CONTENT */}

        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 flex-1 overflow-y-auto">

          {/* LEFT COLUMN - IMAGE */}

          <div className="space-y-3 sm:space-y-4">

            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">

              Product Image

            </label>

            <div className="relative group aspect-square max-w-[200px] sm:max-w-none mx-auto w-full rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 overflow-hidden flex items-center justify-center hover:border-pink-300 transition-colors">

              {imagePreview ? (

                <ProtectedImage
                  src={imagePreview}
                  alt="Accessory Preview"
                  className="w-full h-full object-cover"
                />

              ) : (

                <div className="text-center p-4">

                  <FiPackage
                    className="mx-auto text-gray-300 mb-2"
                    size={48}
                  />

                  <p className="text-[10px] text-gray-400 font-bold uppercase">

                    No Image Uploaded

                  </p>

                </div>

              )}

              <label className="absolute inset-0 cursor-pointer bg-black/30 sm:bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold uppercase tracking-widest">

                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  disabled={busy}
                  onChange={handleImageChange}
                />

                Change Image

              </label>

            </div>

            <p className="text-[10px] text-gray-400 italic text-center">

              Recommended: Square aspect ratio, under 2MB

            </p>

          </div>

          {/* RIGHT COLUMN - FIELDS */}

          <div className="space-y-4">

            {/* PRODUCT NAME */}

            <div className="space-y-1.5">

              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">

                <FiPackage size={12} />

                Product Name

              </label>

              <input
                type="text"
                name="name"
                maxLength={255}
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Bridal Necklace"
                disabled={busy}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 focus:ring focus:ring-pink-50 outline-none text-sm transition-all"
              />

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

              {/* DYNAMIC CATEGORY */}

              <div className="space-y-1.5">

                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">

                  <FiTag size={12} />

                  Category

                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  disabled={
                    loadingCategories ||
                    categoryLoadError ||
                    busy
                  }
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm bg-white disabled:opacity-50"
                >

                  {loadingCategories ? (

                    <option value={form.category}>

                      Loading categories...

                    </option>

                  ) : categoryLoadError ? (

                    <option value={form.category}>

                      Unable to load categories

                    </option>

                  ) : (

                    categoryOptions.map((cat) => (

                      <option
                        key={cat}
                        value={cat}
                      >

                        {cat}

                      </option>

                    ))

                  )}

                </select>

                {/* RETRY CATEGORY LOADING */}

                {categoryLoadError && (

                  <button
                    type="button"
                    onClick={() =>
                      setCategoryRetry((prev) => prev + 1)
                    }
                    className="flex items-center gap-1 text-xs font-bold text-pink-500 hover:text-pink-600"
                  >

                    <FiRefreshCw size={12} />

                    Retry loading categories

                  </button>

                )}

                {/* ADD NEW CATEGORY BUTTON */}

                {!showAddCategory &&
                  !categoryLoadError && (

                  <button
                    type="button"
                    disabled={loadingCategories || busy}
                    onClick={() => {
                      setShowAddCategory(true);
                      setToast(null);
                    }}
                    className="flex items-center gap-1 text-xs font-bold text-pink-500 hover:text-pink-600 mt-1 disabled:opacity-50 cursor-pointer"
                  >

                    <FiPlus size={13} />

                    Add New Category

                  </button>

                )}

                {/* ADD CATEGORY FORM */}

                {showAddCategory && (

                  <div className="p-3 border border-pink-100 bg-pink-50 rounded-xl space-y-2 mt-2">

                    <label className="text-[10px] font-bold text-gray-500 uppercase">

                      New Category Name

                    </label>

                    <input
                      type="text"
                      value={newCategory}
                      maxLength={100}
                      disabled={addingCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCategory();
                        }
                      }}
                      placeholder="e.g. Handbags"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-pink-400 bg-white"
                    />

                    <div className="flex gap-2">

                      <button
                        type="button"
                        disabled={addingCategory}
                        onClick={handleCancelCategory}
                        className="flex-1 px-2 py-2 text-xs font-bold text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                      >

                        Cancel

                      </button>

                      <button
                        type="button"
                        onClick={handleAddCategory}
                        disabled={
                          addingCategory ||
                          !newCategory.trim() ||
                          saving
                        }
                        className="flex-1 px-2 py-2 text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 rounded-lg disabled:opacity-50 flex items-center justify-center gap-1"
                      >

                        {addingCategory ? (

                          <FiRefreshCw className="animate-spin" />

                        ) : (

                          <FiCheck />

                        )}

                        {addingCategory
                          ? "Saving..."
                          : "Save"}

                      </button>

                    </div>

                  </div>

                )}

              </div>

              {/* SELLING PRICE */}

              <div className="space-y-1.5">

                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">

                  <FiDollarSign size={12} />

                  Selling Price

                </label>

                <div className="relative">

                  <input
                    type="number"
                    name="price"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    disabled={busy}
                    required
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm"
                  />

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">

                    ₹

                  </span>

                </div>

              </div>

            </div>

            {/* STOCK */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

              <div className="space-y-1.5">

                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">

                  <FiPackage size={12} />

                  Stock Quantity

                </label>

                <input
                  type="number"
                  name="stock"
                  min="0"
                  max="2147483647"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="0"
                  disabled={busy}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm"
                />

              </div>

              <div className="flex items-end text-[10px] text-gray-400 italic pb-2">

                Stock will be updated on every sale automatically.

              </div>

            </div>

            {/* DESCRIPTION */}

            <div className="space-y-1.5">

              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">

                <FiFileText size={12} />

                Description (Optional)

              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="3"
                disabled={busy}
                placeholder="Add some details about the product..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm resize-none"
              />

            </div>

          </div>

        </div>

        {/* SUCCESS / ERROR MESSAGE */}

        {toast && (

          <div
            role="status"
            className={`mx-4 sm:mx-6 mb-3 px-4 py-3 rounded-xl text-sm flex items-center justify-between gap-2 shrink-0 ${
              toast.type === "error"
                ? "bg-red-50 text-red-600"
                : toast.type === "info"
                ? "bg-blue-50 text-blue-600"
                : "bg-green-50 text-green-600"
            }`}
          >

            <span>{toast.message}</span>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
            >

              <FiX size={16} />

            </button>

          </div>

        )}

        {/* FOOTER */}

        <div className="px-4 sm:px-6 py-3.5 sm:py-5 bg-gray-50/30 border-t border-gray-100 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 shrink-0">

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-white hover:shadow-sm transition-all text-sm cursor-pointer disabled:opacity-50"
          >

            Cancel

          </button>

          <button
            type="submit"
            disabled={cannotSave}
            className="w-full sm:w-auto px-8 py-2.5 bg-pink-500 text-white rounded-xl font-bold shadow-lg shadow-pink-200 hover:bg-pink-600 active:scale-95 disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
          >

            {saving ? (

              <FiRefreshCw className="animate-spin" />

            ) : (

              <FiCheck />

            )}

            {saving
              ? "Saving..."
              : accessory
              ? "Update Accessory"
              : "Add Accessory"}

          </button>

        </div>

      </form>

    </div>
  );
}