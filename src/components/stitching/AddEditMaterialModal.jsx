
import React, { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import { createMaterial, updateMaterial } from "../../api/materialApi";

const MAX_VALUE = 99999999.99;

const emptyForm = {
  name: "",
  description: "",
  price_per_meter: "",
  colour: "",
  total_stock: 0,
  available_stock: 0,
};

export default function AddEditMaterialModal({
  material,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (material) {
      setForm({
        name: material.name || "",
        description: material.description || "",
        price_per_meter: material.price_per_meter ?? "",
        colour: material.colour || "",
        total_stock: material.total_stock ?? 0,
        available_stock: material.available_stock ?? 0,
      });
    } else {
      setForm({ ...emptyForm });
    }
  }, [material]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    // VALIDATE REQUIRED FIELDS

    if (!form.name.trim()) {
      alert("Enter material name.");
      return;
    }

    if (!form.colour.trim()) {
      alert("Enter material colour.");
      return;
    }

    if (
      String(form.price_per_meter).trim() === "" ||
      String(form.total_stock).trim() === "" ||
      String(form.available_stock).trim() === ""
    ) {
      alert("Enter all price and stock details.");
      return;
    }

    const price = Number(form.price_per_meter);
    const totalStock = Number(form.total_stock);
    const availableStock = Number(form.available_stock);

    // VALIDATE NUMERIC VALUES

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(totalStock) ||
      !Number.isFinite(availableStock)
    ) {
      alert("Enter valid price and stock values.");
      return;
    }

    // PREVENT NEGATIVE VALUES

    if (price < 0) {
      alert("Price cannot be negative.");
      return;
    }

    if (totalStock < 0 || availableStock < 0) {
      alert("Stock cannot be negative.");
      return;
    }

    // MAXIMUM VALUE VALIDATION

    if (
      price > MAX_VALUE ||
      totalStock > MAX_VALUE ||
      availableStock > MAX_VALUE
    ) {
      alert("Price or stock exceeds the allowed limit.");
      return;
    }

    // AVAILABLE STOCK VALIDATION

    if (availableStock > totalStock) {
      alert("Available stock cannot exceed total stock.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        colour: form.colour.trim(),
        price_per_meter: price,
        total_stock: totalStock,
        available_stock: availableStock,
      };

      if (material) {
        await updateMaterial(material.id, payload);
      } else {
        await createMaterial(payload);
      }

      onSave();
      onClose();

    } catch (err) {
      const data = err.response?.data;

      alert(
        data?.error ||
        data?.detail ||
        "Failed to save material."
      );

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6 overflow-hidden">

      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-lg max-h-[90vh] rounded-xl overflow-hidden shadow-xl flex flex-col"
      >

        {/* HEADER */}

        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#00000014] shrink-0">

          <h2 className="font-bold text-gray-800 text-base sm:text-lg">
            {material ? "Edit Material" : "Add New Material"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
          >
            <FiX size={20} />
          </button>

        </div>

        {/* FORM */}

        <div className="p-4 sm:p-6 space-y-4 text-sm flex-1 overflow-y-auto">

          {/* MATERIAL NAME */}

          <div className="space-y-1">

            <label className="text-xs font-semibold text-gray-500 uppercase">
              Material Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Premium Wool, Silk Blend"
              maxLength={255}
              className="w-full border px-4 py-2 rounded-lg outline-none focus:border-pink-500"
              required
            />

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

            {/* COLOUR */}

            <div className="space-y-1">

              <label className="text-xs font-semibold text-gray-500 uppercase">
                Colour
              </label>

              <input
                name="colour"
                value={form.colour}
                onChange={handleChange}
                placeholder="e.g. Navy Blue"
                maxLength={50}
                className="w-full border px-4 py-2 rounded-lg outline-none focus:border-pink-500"
                required
              />

            </div>

            {/* PRICE */}

            <div className="space-y-1">

              <label className="text-xs font-semibold text-gray-500 uppercase">
                Price per Meter
              </label>

              <input
                name="price_per_meter"
                type="number"
                min="0"
                max={MAX_VALUE}
                step="0.01"
                value={form.price_per_meter}
                onChange={handleChange}
                placeholder="Rs."
                className="w-full border px-4 py-2 rounded-lg outline-none focus:border-pink-500"
                required
              />

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

            {/* TOTAL STOCK */}

            <div className="space-y-1">

              <label className="text-xs font-semibold text-gray-500 uppercase">
                Total Stock (Mtrs)
              </label>

              <input
                name="total_stock"
                type="number"
                min="0"
                max={MAX_VALUE}
                step="0.01"
                value={form.total_stock}
                onChange={handleChange}
                className="w-full border px-4 py-2 rounded-lg outline-none focus:border-pink-500"
                required
              />

            </div>

            {/* AVAILABLE STOCK */}

            <div className="space-y-1">

              <label className="text-xs font-semibold text-gray-500 uppercase">
                Available Stock (Mtrs)
              </label>

              <input
                name="available_stock"
                type="number"
                min="0"
                max={Number(form.total_stock) || 0}
                step="0.01"
                value={form.available_stock}
                onChange={handleChange}
                className="w-full border px-4 py-2 rounded-lg outline-none focus:border-pink-500"
                required
              />

            </div>

          </div>

          {/* STOCK ERROR */}

          {Number(form.available_stock) > Number(form.total_stock) && (
            <p className="text-xs text-red-500 font-medium">
              Available stock cannot exceed total stock.
            </p>
          )}

          {/* DESCRIPTION */}

          <div className="space-y-1">

            <label className="text-xs font-semibold text-gray-500 uppercase">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Details about quality, thread count, etc."
              className="w-full border px-4 py-2 rounded-lg outline-none h-24 resize-none focus:border-pink-500"
            />

          </div>

        </div>

        {/* FOOTER */}

        <div className="p-4 sm:p-6 border-t border-[#00000014] flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 bg-gray-50 shrink-0">

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-full sm:w-auto px-4 py-2 text-gray-600 hover:text-gray-800 font-medium border border-gray-200 sm:border-transparent rounded-lg cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              Number(form.available_stock) > Number(form.total_stock)
            }
            className="w-full sm:w-auto bg-pink-500 text-white px-8 py-2 rounded-lg font-bold shadow-lg shadow-pink-100 hover:bg-pink-600 transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Material"}
          </button>

        </div>

      </form>

    </div>
  );
}
