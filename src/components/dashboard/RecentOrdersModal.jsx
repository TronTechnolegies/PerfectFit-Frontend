import React, { useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";

export default function RecentOrdersModal({ onClose }) {
  const [search, setSearch] = useState("");

  const orders = [
    {
      id: "#ORD-9021",
      name: "Priya Sharma",
      phone: "+91 98765 43210",
      type: "Rental",
      amount: "3,500",
      status: "Completed",
    },
    {
      id: "#ORD-9022",
      name: "Amit Kumar",
      phone: "+91 98765 43211",
      type: "Custom Stitching",
      amount: "12,000",
      status: "In Progress",
    },
    {
      id: "#ORD-9023",
      name: "Sneha Desai",
      phone: "+91 98765 43212",
      type: "Rental",
      amount: "2,800",
      status: "Reserved",
    },
  ];

  const statusStyle = {
    Completed: "bg-green-100 text-green-600",
    "In Progress": "bg-orange-100 text-orange-500",
    Reserved: "bg-pink-100 text-pink-500",
    "Pending Fitting": "bg-red-100 text-red-500",
  };

  const filtered = orders.filter((o) => o.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3 sm:p-4 md:p-6 overflow-hidden">
      <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-xl border border-[#00000014] p-4 sm:p-6 flex flex-col shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-4 shrink-0">
          <h2 className="font-semibold text-base sm:text-lg text-gray-800">Recent Orders</h2>
          <FiX className="cursor-pointer text-gray-500 hover:text-gray-700 text-lg" onClick={onClose} />
        </div>

        {/* SEARCH */}
        <div className="flex items-center border border-[#00000014] rounded-lg px-3 py-2 mb-4 shrink-0">
          <FiSearch className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search by order ID, customer name..."
            className="ml-2 outline-none w-full text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto min-w-0 flex-1">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="text-gray-400 text-xs border-b border-[#00000014] items-center">
              <tr>
                <th className="text-left py-2">ORDER ID</th>
                <th className="text-left">CUSTOMER</th>
                <th>TYPE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((o, i) => (
                <tr key={i} className="border-b border-[#00000014] items-center">
                  <td className="py-4">{o.id}</td>

                  <td>
                    <p className="font-medium">{o.name}</p>
                    <p className="text-xs text-gray-400">{o.phone}</p>
                  </td>

                  <td>
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs">{o.type}</span>
                  </td>

                  <td>₹ {o.amount}</td>

                  <td>
                    <span className={`px-2 py-1 rounded-full text-xs ${statusStyle[o.status]}`}>
                      {o.status}
                    </span>
                  </td>

                  <td>
                    <button className="text-pink-500 text-xs cursor-pointer hover:underline">View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-3 mt-4 pt-3 border-t border-[#00000014] shrink-0">
          <p className="text-xs text-gray-400 text-center sm:text-left">Showing {filtered.length} orders</p>

          <button
            onClick={onClose}
            className="w-full sm:w-auto bg-pink-500 hover:bg-pink-600 text-white px-5 py-2 rounded-lg cursor-pointer text-sm font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
