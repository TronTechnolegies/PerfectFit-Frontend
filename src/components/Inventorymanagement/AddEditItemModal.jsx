import React, { useEffect, useState } from "react";
import { FiUploadCloud, FiX, FiPlus, FiTrash2 } from "react-icons/fi";
import { getServerUrl } from "../../api/backendApi";
import ProtectedImage from "../common/ProtectedImage";

const emptyForm = {
  name: "",
  category_id: "",
  colour: "",
  description: "",
  rental_price: "",
  condition: "ready",
};

export default function AddEditItemModal({ categories = [], item, saving, onClose, onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [stockGroups, setStockGroups] = useState([{ size: "", qty: 1 }]);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    if (!item) {
      setForm(emptyForm);
      setStockGroups([{ size: "", qty: 1, original_size: null }]);
      setImagePreview("");
      setImageFile(null);
      return;
    }

    setForm({
      name: item.name || "",
      category_id: item.category_id || "",
      colour: item.colour || "",
      description: item.description || "",
      rental_price: item.rental_price ?? "",
      condition: item.condition || "ready",
    });

    if (item.stock_data && Array.isArray(item.stock_data) && item.stock_data.length > 0) {
      setStockGroups(
        item.stock_data.map((g) => ({
          size: g.size ?? "",
          qty: g.qty !== undefined ? g.qty : (g.quantity !== undefined ? g.quantity : 0),
          original_size: g.size ?? "",
        }))
      );
    } else if (item.size) {
      const sizes = item.size.split(",").map((s) => s.trim()).filter(Boolean);
      if (sizes.length > 0) {
        setStockGroups(
          sizes.map((s) => ({
            size: s,
            qty: item.total_stock !== undefined ? item.total_stock : 1,
            original_size: s,
          }))
        );
      } else {
        setStockGroups([
          { size: "Free Size", qty: item.total_stock !== undefined ? item.total_stock : 1, original_size: "Free Size" }
        ]);
      }
    } else {
      setStockGroups([
        { size: "", qty: item.total_stock !== undefined ? item.total_stock : 1, original_size: "" }
      ]);
    }

    setImagePreview(item.image_url ? getServerUrl(item.image_url) : "");
    setImageFile(null);
  }, [item]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleStockGroupChange = (index, field, value) => {
    const newGroups = [...stockGroups];
    newGroups[index] = {
      ...newGroups[index],
      [field]: field === "qty" ? (value === "" ? "" : Math.max(0, parseInt(value, 10) || 0)) : value,
    };
    setStockGroups(newGroups);
  };

  const addStockGroup = () => {
    setStockGroups([...stockGroups, { size: "", qty: 1, original_size: null }]);
  };

  const removeStockGroup = (index) => {
    if (stockGroups.length > 1) {
      setStockGroups(stockGroups.filter((_, i) => i !== index));
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const formattedStock = stockGroups.map((g) => ({
      size: (g.size || "").trim(),
      qty: g.qty === "" ? 0 : Math.max(0, parseInt(g.qty, 10) || 0),
      original_size: g.original_size,
    }));

    const totalStock = formattedStock.reduce((acc, curr) => acc + curr.qty, 0);

    onSave(
      {
        ...form,
        category_id: Number(form.category_id),
        rental_price: Number(form.rental_price),
        stock_data: formattedStock,
        total_stock: totalStock,
        image: imageFile, 
      },
      imagePreview,
      !!imageFile 
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6 backdrop-blur-sm overflow-hidden">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl border border-[#00000014] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
      >
        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#00000014] bg-gray-50/50 shrink-0">
          <h2 className="font-bold text-base sm:text-lg text-gray-800">{item ? "Edit Catalog Item" : "Add New Rental Product"}</h2>
          <button type="button" onClick={onClose} className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
            <FiX size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 text-sm flex-1 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Product Name</label>
                <input
                    className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-gray-200 focus:border-pink-300 outline-none transition-all text-sm"
                    name="name"
                    value={form.name}
                    maxLength={255}
                    onChange={handleChange}
                    placeholder="e.g. Designer Red Saree"
                    required
                />
            </div>

            <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Category</label>
                <select
                    className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-gray-200 focus:border-pink-300 outline-none transition-all appearance-none text-sm bg-white"
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                        {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Color Theme</label>
                <input
                    className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-gray-200 focus:border-pink-300 outline-none transition-all text-sm"
                    name="colour"
                    maxLength={50}
                    value={form.colour}
                    onChange={handleChange}
                    placeholder="e.g. Crimson Red"
                    required
                />
            </div>

            <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Daily Rent (₹)</label>
                <input
                    className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-gray-200 focus:border-pink-300 outline-none transition-all font-mono text-sm"
                    name="rental_price"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={form.rental_price}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                />
            </div>
          </div>

          <label className="block border border-dashed border-gray-200 rounded-2xl p-3.5 sm:p-4 cursor-pointer hover:bg-gray-50 transition-colors">
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                {imagePreview ? (
                  <ProtectedImage
                    src={imagePreview}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FiUploadCloud className="text-gray-400 size-6" />
                )}
              </div>
              <div>
                <p className="font-bold text-gray-700 text-sm">Display Image</p>
                <p className="text-[10px] text-gray-400 uppercase font-black">Click to upload catalog photo</p>
              </div>
            </div>
          </label>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-gray-400 ml-1">Short Description</label>
            <textarea
                className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-gray-200 focus:border-pink-300 outline-none transition-all h-20 resize-none text-sm"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Details about fabric, work, etc..."
                required
            />
          </div>
          <div className="space-y-4 border-t border-gray-100 pt-5 sm:pt-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest">
                  {item ? "Stock Configuration" : "Initial Stock Configuration"}
                </h3>
                <button 
                    type="button" 
                    onClick={addStockGroup}
                    className="text-[10px] font-black uppercase text-pink-500 hover:text-pink-600 flex items-center gap-1 cursor-pointer"
                >
                    <FiPlus /> Add Size Group
                </button>
            </div>

            <div className="space-y-3">
                {stockGroups.map((group, index) => (
                    <div key={index} className="flex gap-2 sm:gap-3 items-end animate-in slide-in-from-left-2 duration-200">
                        <div className="flex-1 space-y-1 min-w-0">
                            <label className="text-[9px] font-black uppercase text-gray-400 ml-1">Size</label>
                            <input 
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-pink-300 outline-none text-xs"
                                placeholder="M, XL, 38..."
                                value={group.size}
                                onChange={(e) => handleStockGroupChange(index, 'size', e.target.value)}
                            />
                        </div>
                        <div className="w-20 sm:w-24 space-y-1 shrink-0">
                            <label className="text-[9px] font-black uppercase text-gray-400 ml-1">Quantity</label>
                            <input 
                                type="number"
                                min="0"
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-pink-300 outline-none text-xs font-bold"
                                value={group.qty}
                                onChange={(e) => handleStockGroupChange(index, 'qty', e.target.value)}
                                required
                            />
                        </div>
                        {stockGroups.length > 1 && (
                            <button 
                                type="button" 
                                onClick={() => removeStockGroup(index)}
                                className="p-2 sm:p-2.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all mb-0.5 shrink-0 cursor-pointer"
                            >
                                <FiTrash2 size={14} />
                            </button>
                        )}
                    </div>
                ))}
            </div>
            <p className="text-[10px] text-gray-400 italic">Example: 3 M, 4 XL, 3 L. This will generate individual unit IDs automatically.</p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#00000014] bg-gray-50/30 shrink-0">
          <button type="button" onClick={onClose} className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all text-sm cursor-pointer">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto bg-pink-500 text-white px-7 py-2.5 rounded-xl font-bold shadow-lg shadow-pink-100 hover:bg-pink-600 active:scale-95 transition-all disabled:opacity-60 text-sm cursor-pointer"
          >
            {saving ? "Saving..." : item ? "Update Catalog" : "Create Product & Units"}
          </button>
        </div>
      </form>
    </div>
  );
}
