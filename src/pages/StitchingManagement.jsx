import React from "react";

import StitchingStats from "../components/stitching/StitchingStats";
import StitchingTable from "../components/stitching/StitchingTable";
import StitchingQuickActions from "../components/stitching/StitchingQuickActions";
import StitchingSchedule from "../components/stitching/StitchingSchedule";
import MaterialsSection from "../components/stitching/MaterialsSection";

import { getStitchingOrders } from "../api/stitchingApi";

import Toast from "../components/common/Toast";

export default function StitchingManagement() {

  const [orders, setOrders] = React.useState([]);

  const [loading, setLoading] = React.useState(true);

  const [activeTab, setActiveTab] =
    React.useState("orders");

  const [toast, setToast] = React.useState(null);

  // LOAD STITCHING ORDERS

  const loadOrders = async () => {

    setLoading(true);

    try {

      const response = await getStitchingOrders();

      setOrders(response.data);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }
  };

  React.useEffect(() => {

    loadOrders();

  }, []);

  return (
    <div className="space-y-4 sm:space-y-6 pt-2 sm:pt-4">

      {/* STATISTICS */}

      <StitchingStats orders={orders} />

      {/* TABS */}

      <div className="flex gap-2 sm:gap-4 border-b border-[#00000014] overflow-x-auto no-scrollbar whitespace-nowrap">

        {/* STITCHING ORDERS */}

        <button
          onClick={() => setActiveTab("orders")}
          className={`pb-2.5 px-3 sm:px-4 text-sm font-medium transition-all shrink-0 cursor-pointer ${
            activeTab === "orders"
              ? "border-b-2 border-pink-500 text-pink-500 font-semibold"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >

          Stitching Orders

        </button>

        {/* MATERIALS */}

        <button
          onClick={() => setActiveTab("materials")}
          className={`pb-2.5 px-3 sm:px-4 text-sm font-medium transition-all shrink-0 cursor-pointer ${
            activeTab === "materials"
              ? "border-b-2 border-pink-500 text-pink-500 font-semibold"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >

          Materials

        </button>

      </div>

      {/* ACTIVE TAB CONTENT */}

      {activeTab === "orders" ? (

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">

          {/* STITCHING TABLE */}

          <div className="xl:col-span-2 min-w-0">

            <StitchingTable
              orders={orders}
              loading={loading}
              onRefresh={loadOrders}
              setToast={setToast}
            />

          </div>

          {/* QUICK ACTIONS AND SCHEDULE */}

          <div className="space-y-4 sm:space-y-6 min-w-0">

            <StitchingQuickActions />

            <StitchingSchedule />

          </div>

        </div>

      ) : (

        <MaterialsSection />

      )}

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