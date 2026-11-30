
import React, { useState, useEffect } from "react";

import {
  FiX,
  FiShoppingCart,
  FiDatabase,
  FiArrowRight,
  FiCheck,
  FiRefreshCw,
} from "react-icons/fi";

import {
  getMaterials,
  recordMaterialPurchase,
} from "../../api/materialApi";

import Toast from "../common/Toast";

const MAX_VALUE = 99999999.99;

export default function NewPurchaseModal({
  onClose,
  onSave,
  preSelectedMaterialId = "",
}) {
  const [materials, setMaterials] = useState([]);

  const [form, setForm] = useState({
    material_id: preSelectedMaterialId,
    quantity: "",
    cost_per_unit: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // LOAD MATERIALS

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const response = await getMaterials();

        setMaterials(response.data);

      } catch (err) {

        console.error("Failed to load materials", err);

        setToast({
          message: "Failed to load materials.",
          type: "error",
        });

      } finally {
        setLoading(false);
      }
    };

    fetchMaterials();
  }, []);

  // FORM CHANGE

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SELECTED MATERIAL

  const selectedMaterial = materials.find(
    (m) => m.id === Number(form.material_id)
  );

  const quantity = Number(form.quantity || 0);
  const costPerUnit = Number(form.cost_per_unit || 0);

  const totalCost = quantity * costPerUnit;

  const currentStock = Number(
    selectedMaterial?.available_stock || 0
  );

  const newStock = currentStock + quantity;

  // DISPLAY VALIDATION ERROR

  const showError = (message) => {
    setToast({
      message,
      type: "error",
    });
  };

  // CREATE PURCHASE

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!form.material_id || !selectedMaterial) {
      showError("Select a valid material.");
      return;
    }

    if (
      String(form.quantity).trim() === "" ||
      String(form.cost_per_unit).trim() === ""
    ) {
      showError("Enter quantity and cost per meter.");
      return;
    }

    // QUANTITY VALIDATION

    if (!Number.isFinite(quantity) || quantity < 0.01) {
      showError("Quantity must be greater than zero.");
      return;
    }

    // COST VALIDATION

    if (!Number.isFinite(costPerUnit) || costPerUnit < 0) {
      showError("Cost per meter cannot be negative.");
      return;
    }

    // MAXIMUM VALUE VALIDATION

    if (quantity > MAX_VALUE || costPerUnit > MAX_VALUE) {
      showError("Quantity or cost exceeds the allowed limit.");
      return;
    }

    if (totalCost > MAX_VALUE) {
      showError("Total purchase cost exceeds the allowed limit.");
      return;
    }

    if (
      Number(selectedMaterial.total_stock) + quantity > MAX_VALUE ||
      newStock > MAX_VALUE
    ) {
      showError("Material stock exceeds the allowed limit.");
      return;
    }

    setSaving(true);

    try {

      await recordMaterialPurchase({
        material_id: Number(form.material_id),
        quantity: quantity,
        cost_per_unit: costPerUnit,
      });

      onSave();
      onClose();

    } catch (err) {

      const data = err.response?.data;

      let message = "Failed to record purchase.";

      if (Array.isArray(data)) {
        message = String(data[0] || message);
      } else if (data?.error) {
        message = data.error;
      } else if (data?.detail) {
        message = data.detail;
      } else if (data && typeof data === "object") {
        const firstError = Object.values(data)[0];

        if (firstError) {
          message = Array.isArray(firstError)
            ? String(firstError[0])
            : String(firstError);
        }
      }

      showError(message);

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[60] p-3 sm:p-4 md:p-6 backdrop-blur-sm overflow-hidden">

      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col"
      >

        {/* HEADER */}

        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-5 border-b border-gray-100 bg-gray-50/30 shrink-0">

          <div className="flex items-center gap-3">

            <div className="p-2 bg-pink-100 rounded-lg">
              <FiShoppingCart className="text-pink-600" />
            </div>

            <div>

              <h2 className="text-base sm:text-lg font-bold text-gray-800">
                Record Purchase
              </h2>

              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">
                Update Material Stock
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-2 hover:bg-white hover:shadow-sm rounded-full transition-all text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <FiX />
          </button>

        </div>

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 flex-1 overflow-y-auto">

          {/* MATERIAL SELECT */}

          <div className="space-y-1.5">

            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
              Select Material
            </label>

            <select
              name="material_id"
              value={form.material_id}
              onChange={handleChange}
              disabled={loading || !!preSelectedMaterialId}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 focus:ring focus:ring-pink-50 outline-none text-sm transition-all appearance-none bg-no-repeat bg-[right_1rem_center] bg-white disabled:bg-gray-50"
            >

              <option value="">
                {loading ? "Loading materials..." : "Choose a material..."}
              </option>

              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code})
                </option>
              ))}

            </select>

            {selectedMaterial && (

              <div className="flex items-center gap-2 mt-2 ml-1">

                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />

                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                  Current Stock: {selectedMaterial.available_stock} meters
                </p>

              </div>

            )}

          </div>

          {/* QUANTITY & COST */}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

            {/* QUANTITY */}

            <div className="space-y-1.5">

              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                Quantity (Mtrs)
              </label>

              <div className="relative">

                <input
                  type="number"
                  min="0.01"
                  max={MAX_VALUE}
                  step="0.01"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                  className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm font-bold text-gray-700"
                />

              </div>

            </div>

            {/* COST PER METER */}

            <div className="space-y-1.5">

              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                Cost / Meter
              </label>

              <div className="relative">

                <input
                  type="number"
                  min="0"
                  max={MAX_VALUE}
                  step="0.01"
                  name="cost_per_unit"
                  value={form.cost_per_unit}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                  className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm font-bold text-gray-700"
                />

                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">
                  ₹
                </span>

              </div>

            </div>

          </div>

          {/* PREVIEW */}

          <div className="bg-gray-50 rounded-2xl p-5 border border-dashed border-gray-200 space-y-4">

            <div className="flex justify-between items-center text-xs">

              <span className="text-gray-400 font-bold uppercase tracking-widest flex items-center gap-2">
                <FiDatabase size={12} />
                New Entry
              </span>

              <div className="flex items-center gap-2 text-pink-500 font-bold">

                <span>
                  {currentStock}
                </span>

                <FiArrowRight size={12} />

                <span className="text-pink-600 underline">
                  {newStock.toFixed(2)}
                </span>

              </div>

            </div>

            <div className="flex justify-between items-center pt-3 border-t border-gray-200/50">

              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Estimated Total Cost
              </span>

              <span className="text-xl font-black text-gray-800 tracking-tight">
                ₹ {totalCost.toFixed(2)}
              </span>

            </div>

          </div>

        </div>

        {/* FOOTER */}

        <div className="px-4 sm:px-6 py-3.5 sm:py-5 bg-gray-50/30 border-t border-gray-100 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 shrink-0">

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-white hover:shadow-sm transition-all text-sm border border-gray-200 sm:border-transparent cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              loading ||
              !selectedMaterial ||
              form.quantity === "" ||
              form.cost_per_unit === "" ||
              !Number.isFinite(quantity) ||
              !Number.isFinite(costPerUnit) ||
              quantity < 0.01 ||
              costPerUnit < 0
            }
            className="w-full sm:w-auto px-8 py-2.5 bg-pink-500 text-white rounded-xl font-bold shadow-lg shadow-pink-200 hover:bg-pink-600 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
          >

            {saving ? (
              <FiRefreshCw className="animate-spin" />
            ) : (
              <FiCheck />
            )}

            {saving ? "Processing..." : "Confirm Purchase"}

          </button>

        </div>

      </form>

      {/* TOAST */}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

    </div>
  );
}
