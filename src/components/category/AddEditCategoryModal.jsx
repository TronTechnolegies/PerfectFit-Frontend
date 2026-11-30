import React, { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";

const emptyForm = {
  name: "",
  prefix: "",
};

export default function AddEditCategoryModal({ category, saving, onClose, onSave }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!category) {
      setForm(emptyForm);
      return;
    }

    setForm({
      name: category.name || "",
      prefix: category.prefix || "",
    });
  }, [category]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6 overflow-hidden backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md max-h-[90vh] rounded-xl border border-[#00000014] flex flex-col shadow-xl overflow-hidden"
      >
        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#00000014] shrink-0">
          <h2 className="font-semibold text-base sm:text-lg text-gray-800">{category ? "Edit Category" : "Add New Category"}</h2>
          <FiX onClick={onClose} className="cursor-pointer text-gray-500 hover:text-gray-700 text-lg" />
        </div>

        <div className="p-4 sm:p-6 space-y-4 text-sm flex-1 overflow-y-auto">
          <div>
            <label className="block text-gray-700 font-medium mb-1.5 text-xs sm:text-sm">Category Name</label>
            <input
              className="border border-[#00000014] px-3.5 sm:px-4 py-2 rounded-lg w-full outline-none text-sm focus:border-pink-300 transition-all"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., Casual, Formal"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1.5 text-xs sm:text-sm">Prefix</label>
            <input
              className="border border-[#00000014] px-3.5 sm:px-4 py-2 rounded-lg w-full outline-none text-sm focus:border-pink-300 transition-all uppercase"
              name="prefix"
              value={form.prefix}
              onChange={handleChange}
              placeholder="e.g., CAS, FOR"
              required
            />
            <p className="text-[10px] text-gray-400 mt-1">
              Used for generating item codes.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#00000014] shrink-0 bg-gray-50/50">
          <button type="button" onClick={onClose} className="w-full sm:w-auto px-4 py-2 border border-[#00000014] rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition cursor-pointer">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto bg-pink-500 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-pink-600 transition disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : category ? "Save Changes" : "Add Category"}
          </button>
        </div>
      </form>
    </div>
  );
}
