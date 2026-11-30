import React, { useEffect, useState } from "react";
import { FiSearch, FiX, FiRefreshCw } from "react-icons/fi";
import { getRentals } from "../../api/rentalApi";

export default function ReceiveReturnModal({
  onClose,
  onSelect,
}) {
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // LOAD ACTIVE AND OVERDUE RENTALS

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);

      try {
        const response = await getRentals();

        setOrders(
          response.data.filter(
            (o) =>
              !o.is_returned &&
              ["ACTIVE", "OVERDUE"].includes(o.status)
          )
        );
      } catch (err) {
        console.error("Failed to load orders", err);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  // SEARCH FILTER

  const filtered = orders.filter(
    (o) =>
      (o.customer_name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (o.order_code || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (o.item_name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3 sm:p-4 md:p-6 overflow-hidden">

      <div className="bg-white w-full max-w-xl rounded-xl border border-[#00000014] flex flex-col max-h-[90vh] shadow-xl overflow-hidden">

        {/* HEADER */}

        <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#00000014] shrink-0">

          <h2 className="font-semibold text-base sm:text-lg text-gray-800">
            Receive Return
          </h2>

          <FiX
            className="cursor-pointer text-gray-500 hover:text-gray-700 text-lg"
            onClick={onClose}
          />

        </div>

        {/* CONTENT */}

        <div className="p-4 sm:p-6 flex-1 overflow-y-auto">

          {/* SEARCH */}

          <div className="flex items-center border border-[#00000014] rounded-lg px-3 py-2 mb-4">

            <FiSearch className="text-gray-400 shrink-0" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order ID, customer name, or item..."
              className="ml-2 w-full min-w-0 outline-none text-sm"
            />

          </div>

          {/* RENTAL LIST */}

          <div className="space-y-3">

            {loading ? (
              <div className="flex justify-center p-8">

                <FiRefreshCw className="animate-spin text-pink-500 text-xl" />

              </div>
            ) : filtered.length === 0 ? (
              <p className="text-center text-gray-400 text-sm p-4">
                No active rentals found.
              </p>
            ) : (
              filtered.map((o) => (
                <div
                  key={o.id}
                  onClick={() => onSelect(o)}
                  className="border border-[#00000014] rounded-lg p-3.5 sm:p-4 cursor-pointer hover:bg-[#FFF5F8] transition"
                >

                  <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-2">

                    {/* CUSTOMER DETAILS */}

                    <div className="min-w-0 flex-1">

                      <p className="font-medium text-sm text-gray-800">
                        {o.order_code} • {o.customer_name}
                      </p>

                      <p className="text-xs text-gray-500 mt-0.5">
                        {o.item_name} ({o.item_code})
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Return: {o.return_date}
                      </p>

                    </div>

                    {/* PAYMENT DETAILS */}

                    <div className="text-left sm:text-right text-sm shrink-0">

                      <p className="font-medium text-gray-800">
                        ₹{o.rental_amount}
                      </p>

                      <p className="text-xs text-red-500 italic">
                        Due: ₹{o.due_amount}
                      </p>

                    </div>

                  </div>

                </div>
              ))
            )}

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

          <button
            disabled
            className="w-full sm:w-auto px-4 py-2 bg-gray-300 text-white rounded-lg text-sm cursor-not-allowed"
          >
            Process Return & Refund
          </button>

        </div>

      </div>
    </div>
  );
}