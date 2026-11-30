import React from "react";

export default function TransactionsTable() {
  const data = [
    {
      id: "INV-2301",
      name: "Rahul Sharma",
      phone: "+91 98223 10293",
      ref: "Custom Suit",
      amount: "15,000",
      type: "Payment",
      status: "Paid",
    },
    {
      id: "INV-2302",
      name: "Amit Singh",
      phone: "+91 91234 56789",
      ref: "Sherwani Sale",
      amount: "8,000",
      type: "Payment",
      status: "Partial",
    },
    {
      id: "INV-2298",
      name: "Sneha Verma",
      phone: "+91 99887 76655",
      ref: "Lehenga Rental",
      amount: "4,500",
      type: "Payment",
      status: "Overdue",
    },
  ];

  const statusStyle = {
    Paid: "bg-green-100 text-green-600",
    Partial: "bg-orange-100 text-orange-500",
    Overdue: "bg-red-100 text-red-500",
    Completed: "bg-green-100 text-green-600",
  };

  return (
    <div className="bg-white rounded-xl border border-[#00000014] overflow-hidden">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 p-4 border-b border-[#00000014]">
        <h3 className="font-semibold">Recent Transactions</h3>

        <div className="flex gap-2 w-full sm:w-auto">
          <input
            placeholder="Search..."
            className="border border-[#00000014] px-4 py-2 rounded-lg outline-none flex-1 sm:flex-none sm:w-48 text-sm"
          />

          <button className="border px-4 py-2 rounded-lg border-[#00000014] text-sm shrink-0">
            Filters
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto min-w-0">
        <table className="w-full text-sm min-w-[600px]">
          <thead className="text-gray-400 border-b border-[#00000014]">
            <tr>
              <th className="text-left px-4 py-3">INVOICE NO</th>
              <th className="text-left px-4 py-3">CUSTOMER</th>
              <th className="text-left px-4 py-3">REFERENCE</th>
              <th className="text-left px-4 py-3">AMOUNT</th>
              <th className="text-left px-4 py-3">TYPE</th>
              <th className="text-left px-4 py-3">STATUS</th>
              <th className="text-left px-4 py-3">ACTION</th>
            </tr>
          </thead>

          <tbody>
            {data.map((t, i) => (
              <tr key={i} className="border-b border-[#00000014] hover:bg-gray-50">
                <td className="px-4 py-4">{t.id}</td>

                <td className="px-4 py-4">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.phone}</p>
                </td>

                <td className="px-4 py-4">{t.ref}</td>

                <td className="px-4 py-4">\u20B9 {t.amount}</td>

                <td className="px-4 py-4">
                  <span className="bg-gray-100 px-2 py-1 rounded text-xs whitespace-nowrap">{t.type}</span>
                </td>

                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${statusStyle[t.status]}`}>
                    {t.status}
                  </span>
                </td>

                <td className="px-4 py-4">\u22EE</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 p-4 text-xs text-gray-400">
        <p>Showing 1\u20135 of 142 transactions</p>
        <div className="flex gap-2">
          <button className="border px-3 py-1 rounded">Previous</button>
          <button className="border px-3 py-1 rounded">Next</button>
        </div>
      </div>
    </div>
  );
}
