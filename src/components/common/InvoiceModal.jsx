import React from "react";
import { FiX, FiDownload } from "react-icons/fi";
import { downloadFile } from "../../api/backendApi";

export default function InvoiceModal({ order, onClose, type = "stitching" }) {
  const handleDownload = async () => {
    try {
      await downloadFile(
        `/invoices/${type}/${order.id}/`,
        `Invoice_${type}_${order.id}.pdf`
      );
    } catch (error) {
      console.error("Invoice download failed:", error);
      alert("Failed to download invoice");
    }
  };

  // Helper to format currency
  const formatCurrency = (val) => `₹${Number(val).toLocaleString()}`;

  // Normalize order data based on type
  const billTo = {
    name: order.customer_name || order.customer || "Walk-in Customer",
    phone: order.customer_phone || order.phone || "N/A",
  };

  const invoiceDetails = {
    number: order.order_code || `#ORD-${order.id?.toString().padStart(4, "0")}`,
    date: order.order_date || order.rental_date || new Date().toISOString().split("T")[0],
    dueDate: order.delivery_date || order.return_date || "N/A",
  };

  const items = [];
  if (type === "stitching") {
    items.push({
      description: order.outfit_type,
      note: order.material_name || order.material || "Custom Stitching",
      type: "Custom Stitch",
      amount: order.total_amount,
    });
  } else if (type === "rental") {
    items.push({
      description: order.item_name,
      note: `Unit: ${order.item_code}`,
      type: "Rental",
      amount: order.rental_amount,
    });
  } else if (type === "accessory") {
    items.push({
      description: order.accessory_name,
      note: `Quantity: ${order.quantity}`,
      type: "Purchase",
      amount: order.total_price,
    });
  }

  const subtotal = order.total_amount || order.rental_amount || order.total_price || 0;
  const paid = order.advance_payment || order.advance_paid || order.paid_amount || 0;
  const discount = order.discount_amount || order.discount || 0;
  const totalPayable = subtotal - discount;
  const balance = totalPayable - paid;

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[100] p-3 sm:p-4 md:p-6 backdrop-blur-sm overflow-hidden">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* MODAL HEADER */}
        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <h2 className="text-base sm:text-lg font-bold text-gray-800">Generate Invoice</h2>
          <button onClick={onClose} className="p-2 hover:bg-white hover:shadow-sm rounded-full transition-all cursor-pointer">
            <FiX className="text-gray-400" />
          </button>
        </div>
        {/* INVOICE CONTENT (PREVIEW) */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 md:p-12 bg-gray-50 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-pink-50 rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-sm">
            <FiDownload className="text-2xl sm:text-3xl text-pink-500" />
          </div>
          <h3 className="text-lg sm:text-xl font-black text-gray-800 mb-2">Invoice Ready</h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xs mx-auto mb-6 sm:mb-8 font-medium">
            The invoice for <span className="font-bold text-gray-800">{order.customer_name || order.customer || "the order"}</span> has been generated and is ready for download.
          </p>
          
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm w-full max-w-sm text-left">
            <div className="flex justify-between items-center mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-gray-50">
              <span className="text-[10px] sm:text-xs font-black text-gray-400 uppercase tracking-widest">Order ID</span>
              <span className="text-xs sm:text-sm font-bold text-gray-800">{order.order_code || `#ORD-${order.id}`}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] sm:text-xs font-black text-gray-400 uppercase tracking-widest">Amount</span>
              <span className="text-base sm:text-lg font-black text-pink-600">{formatCurrency(order.total_amount || order.rental_amount || order.total_price)}</span>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-4 sm:px-8 py-3.5 sm:py-4 border-t border-gray-100 bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200 transition-all text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            className="w-full sm:w-auto px-8 py-2.5 bg-slate-700 text-white rounded-xl font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all text-sm flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
          >
            <FiDownload /> Download Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
