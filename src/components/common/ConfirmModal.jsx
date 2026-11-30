import React from "react";

export default function ConfirmModal({
  title = "Are you sure?",
  message = "This action cannot be undone.",
  onConfirm,
  onCancel,
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3 sm:p-4 md:p-6 overflow-hidden">
      <div className="bg-white w-full max-w-md p-4 sm:p-6 rounded-xl border border-[#00000014] shadow-xl max-h-[90vh] overflow-y-auto">
        {/* TITLE */}
        <h2 className="text-base sm:text-lg font-semibold text-gray-800">{title}</h2>

        {/* MESSAGE */}
        <p className="text-xs sm:text-sm text-gray-500 mt-2">{message}</p>

        {/* ACTIONS */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 mt-5 sm:mt-6">
          <button
            onClick={onCancel}
            className="w-full sm:w-auto px-4 py-2 border border-[#00000014] rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="w-full sm:w-auto px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
