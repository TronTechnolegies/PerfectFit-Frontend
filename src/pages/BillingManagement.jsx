import React from "react";

import BillingStats from "../components/billing/BillingStats";
import TransactionsTable from "../components/billing/TransactionsTable";
import PendingRefunds from "../components/billing/PendingRefunds";
import BillingQuickActions from "../components/billing/BillingQuickActions";

export default function BillingManagement() {

  return (
    <div>

      <div className="space-y-6 min-w-0">

        {/* BILLING STATISTICS */}

        <BillingStats />

        {/* MAIN CONTENT */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* TRANSACTIONS */}

          <div className="min-w-0 xl:col-span-2">

            <TransactionsTable />

          </div>

          {/* QUICK ACTIONS AND REFUNDS */}

          <div className="space-y-6 min-w-0">

            <BillingQuickActions />

            <PendingRefunds />

          </div>

        </div>

      </div>

    </div>
  );
}