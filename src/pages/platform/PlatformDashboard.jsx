import React, { useEffect, useState } from "react";

import {
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiBriefcase,
  FiRefreshCw,
} from "react-icons/fi";

import { getPlatformDashboard } from "../../api/platformApi";

import Loader from "../../components/common/Loader";


const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN");
};


export function getCompanyStatus(company) {

  if (
    !company.is_active ||
    company.subscription_status === "suspended"
  ) {
    return {
      label: "Suspended",
      style: "bg-red-50 text-red-600",
    };
  }

  if (company.is_trial_active) {
    return {
      label: "Active Trial",
      style: "bg-green-50 text-green-600",
    };
  }

  if (company.subscription_status === "trial") {
    return {
      label: "Expired Trial",
      style: "bg-orange-50 text-orange-600",
    };
  }

  if (company.has_access) {
    return {
      label: "Active Subscription",
      style: "bg-blue-50 text-blue-600",
    };
  }

  return {
    label: "Expired",
    style: "bg-gray-100 text-gray-600",
  };
}


export default function PlatformDashboard() {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  const loadDashboard = async () => {

    setLoading(true);
    setError("");

    try {

      const response = await getPlatformDashboard();

      setData(response.data);

    } catch (err) {

      setError(
        err.response?.data?.detail ||
        "Failed to load dashboard."
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

    loadDashboard();

  }, []);


  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader />
      </div>
    );
  }


  if (error || !data) {
    return (
      <div className="bg-white rounded-2xl border p-8 text-center">

        <p className="text-red-500 mb-4">
          {error || "Dashboard unavailable"}
        </p>

        <button
          onClick={loadDashboard}
          className="bg-pink-500 text-white px-5 py-2 rounded-lg"
        >
          Retry
        </button>

      </div>
    );
  }


  const stats = [

    {
      title: "Total Companies",
      value: data.total_companies,
      icon: FiBriefcase,
      color: "bg-blue-50 text-blue-600",
    },

    {
      title: "Active Trials",
      value: data.active_trials,
      icon: FiClock,
      color: "bg-green-50 text-green-600",
    },

    {
      title: "Expired Trials",
      value: data.expired_trials,
      icon: FiCalendar,
      color: "bg-orange-50 text-orange-600",
    },

    {
      title: "Active Companies",
      value: data.total_active_companies,
      icon: FiCheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },

    {
      title: "Suspended Companies",
      value: data.suspended_companies,
      icon: FiXCircle,
      color: "bg-red-50 text-red-600",
    },

    {
      title: "Total Users",
      value: data.total_users,
      icon: FiUsers,
      color: "bg-purple-50 text-purple-600",
    },

  ];


  return (

    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">

        <div>

          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 tracking-tight">
            Platform Overview
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Monitor registered companies and free trials.
          </p>

        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm hover:bg-gray-50 transition-colors cursor-pointer shadow-xs"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
          Refresh
        </button>

      </div>


      {/* STATS CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-5">

        {stats.map((item) => {

          const Icon = item.icon;

          return (

            <div
              key={item.title}
              className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-xs"
            >

              <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${item.color}`}>

                <Icon size={22} />

              </div>

              <p className="text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4">
                {item.title}
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">
                {item.value ?? 0}
              </h2>

            </div>

          );

        })}

      </div>


      {/* TODAY REGISTRATION */}

      <div className="bg-pink-50 border border-pink-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">

        <div>

          <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
            Today's Registrations
          </h3>

          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
            New companies registered today.
          </p>

        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-pink-600">
          {data.registrations_today ?? 0}
        </h2>

      </div>


      {/* RECENT COMPANIES */}

      <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">

        <div className="p-4 sm:p-5 border-b border-gray-100">

          <h2 className="font-bold text-gray-800 text-base sm:text-lg">
            Recent Companies
          </h2>

          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
            Latest registered companies.
          </p>

        </div>

        <div className="overflow-x-auto min-w-0">

          <table className="w-full text-sm text-left whitespace-nowrap min-w-[650px]">

            <thead className="bg-gray-50 text-gray-500">

              <tr>

                <th className="p-4">Company</th>

                <th className="p-4">Email</th>

                <th className="p-4">Registered Date</th>

                <th className="p-4">Trial Expiry</th>

                <th className="p-4">Days Remaining</th>

                <th className="p-4">Status</th>

              </tr>

            </thead>

            <tbody>

              {(data.recent_companies || []).map((company) => {

                const status = getCompanyStatus(company);

                return (

                  <tr
                    key={company.id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >

                    <td className="p-4 font-semibold text-gray-800">
                      {company.name}
                    </td>

                    <td className="p-4 text-gray-500">
                      {company.email}
                    </td>

                    <td className="p-4">
                      {formatDate(company.created_at)}
                    </td>

                    <td className="p-4">
                      {formatDate(company.trial_ends_at)}
                    </td>

                    <td className="p-4">
                      {company.trial_days_remaining} days
                    </td>

                    <td className="p-4">

                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.style}`}>
                        {status.label}
                      </span>

                    </td>

                  </tr>

                );

              })}


              {!data.recent_companies?.length && (

                <tr>

                  <td
                    colSpan={6}
                    className="text-center py-10 text-gray-400"
                  >
                    No companies registered.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}