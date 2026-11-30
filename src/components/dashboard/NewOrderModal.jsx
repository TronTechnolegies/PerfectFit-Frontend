import React from "react";
import { FiSearch, FiX } from "react-icons/fi";

export default function NewOrderModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6 overflow-hidden">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl border border-[#00000014] flex flex-col shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#00000014] shrink-0">
          <h2 className="font-semibold text-base sm:text-lg text-gray-800">New Custom Stitching Order</h2>
          <FiX onClick={onClose} className="cursor-pointer text-gray-500 hover:text-gray-700 text-lg" />
        </div>

        {/* BODY */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 text-sm flex-1 overflow-y-auto">
          {/* CUSTOMER */}
          <div>
            <p className="font-medium text-gray-800 mb-2.5 sm:mb-3">Customer Information</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="flex items-center border border-[#00000014] rounded-lg px-3 py-2">
                <input placeholder="Enter customer name" className="w-full outline-none text-sm" />
                <FiSearch className="text-gray-400" />
              </div>

              <input
                placeholder="+91 98765 43210"
                className="border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none"
              />
            </div>

            <input
              placeholder="customer@example.com"
              className="border border-[#00000014] rounded-lg px-3 py-2 mt-3 w-full text-sm outline-none"
            />
          </div>

          {/* ORDER */}
          <div>
            <p className="font-medium text-gray-800 mb-2.5 sm:mb-3">Order Details</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <input className="input border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none" placeholder="Order Type" />
              <input className="input border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none" placeholder="Item Description" />
              <input className="input border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none" placeholder="Order Date" />
              <input className="input border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none" placeholder="Expected Delivery" />
            </div>
          </div>

          {/* PAYMENT */}
          <div>
            <p className="font-medium text-gray-800 mb-2.5 sm:mb-3">Payment & Measurements</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <input className="input border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none" placeholder="₹ 12000" />
              <input className="input border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none" placeholder="₹ 6000" />
            </div>

            <p className="text-xs text-gray-400 mt-3">Measurements taken</p>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#00000014] shrink-0 bg-gray-50/50">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 border border-[#00000014] rounded-lg text-sm cursor-pointer hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>

          <button className="w-full sm:w-auto px-5 py-2 bg-pink-500 text-white rounded-lg text-sm font-medium cursor-pointer hover:bg-pink-600 transition-colors">
            Create Order
          </button>
        </div>
      </div>
    </div>
  );
}
