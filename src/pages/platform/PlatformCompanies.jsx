import React, { useEffect, useState } from "react";

import {
  FiSearch,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiRefreshCw,
} from "react-icons/fi";

import {
  getPlatformCompanies,
  getPlatformCompanyDetails,
  updatePlatformCompanyStatus,
  extendPlatformCompanyTrial,
  adjustPlatformCompanyTrial,
} from "../../api/platformApi";

import { getCompanyStatus } from "./PlatformDashboard";

import Loader from "../../components/common/Loader";


const formatDate = (date) => {
  return date
    ? new Date(date).toLocaleDateString("en-IN")
    : "-";
};


const getErrorMessage = (error) => {

  const data = error.response?.data;

  return (
    data?.detail ||
    data?.days?.[0] ||
    data?.is_active?.[0] ||
    "Something went wrong. Please try again."
  );
};


// COMPANY DETAILS MODAL

function CompanyDetailsModal({
  companyId,
  onClose,
  onChanged,
}) {

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [days, setDays] = useState(7);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");


  useEffect(() => {

    let active = true;

    const loadCompany = async () => {

      try {

        const response =
          await getPlatformCompanyDetails(companyId);

        if (active) {
          setCompany(response.data);
        }

      } catch (err) {

        if (active) {
          setError(getErrorMessage(err));
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    };

    loadCompany();

    return () => {
      active = false;
    };

  }, [companyId]);


  // ACTIVATE / SUSPEND

  const handleStatusChange = async () => {

    const newStatus = !company.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "suspend"
      } ${company.name}?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const response = await updatePlatformCompanyStatus(
        company.id,
        newStatus
      );

      setCompany((prev) => ({
        ...prev,
        ...response.data.company,
      }));

      setMessage(response.data.message);

      onChanged();

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setSaving(false);

    }
  };


  // EXTEND TRIAL

  const handleExtendTrial = async (e) => {

    e.preventDefault();

    const extensionDays = Number(days);

    if (
      !Number.isInteger(extensionDays) ||
      extensionDays < 1 ||
      extensionDays > 365
    ) {
      setError("Enter valid days between 1 and 365.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const response = await extendPlatformCompanyTrial(
        company.id,
        extensionDays
      );

      setCompany((prev) => ({
        ...prev,
        ...response.data.company,
      }));

      setMessage(response.data.message);

      onChanged();

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setSaving(false);

    }
  };
  const handleAdjustTrial = async (action) => {

  const adjustmentDays = Number(days);

  if (
    action === "reduce" &&
    (
      !Number.isInteger(adjustmentDays) ||
      adjustmentDays < 1 ||
      adjustmentDays > 365
    )
  ) {

    setError("Enter valid days between 1 and 365.");

    return;

  }

  const confirmed = window.confirm(

    action === "end"

      ? `Are you sure you want to end the free trial of ${company.name}?`

      : `Reduce the trial of ${company.name} by ${adjustmentDays} days? This may expire the trial.`

  );

  if (!confirmed) return;

  setSaving(true);
  setError("");
  setMessage("");

  try {

    const response = await adjustPlatformCompanyTrial(
      company.id,
      action,
      adjustmentDays
    );

    setCompany((prev) => ({
      ...prev,
      ...response.data.company,
    }));

    setMessage(response.data.message);

    onChanged();

  } catch (err) {

    setError(getErrorMessage(err));

  } finally {

    setSaving(false);

  }

};


  const status = company
    ? getCompanyStatus(company)
    : null;


  return (

    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-hidden">

      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* MODAL HEADER */}

        <div className="shrink-0 flex justify-between items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-100">

          <h2 className="text-base sm:text-lg font-bold text-gray-800">
            Company Details
          </h2>

          <button
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-red-500 disabled:opacity-50 p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <FiX size={22} />
          </button>

        </div>


        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">

          {loading && (
            <div className="h-48 flex justify-center items-center">
              <Loader />
            </div>
          )}


          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
              {error}
            </div>
          )}


          {message && (
            <div className="bg-green-50 text-green-600 p-3 rounded-xl text-sm">
              {message}
            </div>
          )}


          {company && (

            <>

              {/* COMPANY INFO */}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">

                <div>

                  <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                    {company.name}
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                    Company ID: #{company.id}
                  </p>

                </div>

                <span className={`w-fit px-3 py-1 rounded-full text-xs font-semibold ${status.style}`}>
                  {status.label}
                </span>

              </div>


              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

                {[
                  ["Email", company.email],
                  ["Phone", company.phone],
                  ["Location", company.location],
                  ["Address", company.address],
                  ["Registered Date", formatDate(company.created_at)],
                  ["Trial Started", formatDate(company.trial_started_at)],
                  ["Trial Expiry", formatDate(company.trial_ends_at)],
                  ["Trial Remaining", `${company.trial_days_remaining} days`],
                  ["Business Access", company.has_access ? "Allowed" : "Blocked"],
                ].map(([label, value]) => (

                  <div
                    key={label}
                    className="bg-gray-50 rounded-xl p-3 sm:p-4"
                  >

                    <p className="text-xs text-gray-500 mb-0.5 sm:mb-1">
                      {label}
                    </p>

                    <p className="text-sm font-semibold text-gray-800 break-words">
                      {value || "-"}
                    </p>

                  </div>

                ))}

              </div>


              {/* COMPANY STATUS */}

              <div className="border border-gray-200 rounded-xl p-4">

                <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-1">
                  Company Status
                </h3>

                <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                  Suspended companies cannot access business modules.
                </p>

                <button
                  onClick={handleStatusChange}
                  disabled={saving}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-lg text-white text-sm font-medium disabled:opacity-50 transition-colors cursor-pointer ${
                    company.is_active
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-green-500 hover:bg-green-600"
                  }`}
                >
                  {saving
                    ? "Processing..."
                    : company.is_active
                    ? "Suspend Company"
                    : "Activate Company"}
                </button>

              </div>


             

            {/* TRIAL MANAGEMENT */}

            {company.subscription_status === "trial" && (

            <form
                onSubmit={handleExtendTrial}
                className="border border-gray-200 rounded-xl p-4"
            >

                <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
                Free Trial Management
                </h3>

                <p className="text-xs sm:text-sm text-gray-500 mt-0.5 mb-3 sm:mb-4">
                Extend, reduce or end the company free trial.
                </p>


                {/* REMAINING DAYS */}

                <div className="bg-gray-50 rounded-xl p-3.5 sm:p-4 mb-4">

                <p className="text-xs sm:text-sm text-gray-500">
                    Trial Days Remaining
                </p>

                <h2 className="text-2xl sm:text-3xl font-bold text-pink-600 mt-1">
                    {company.trial_days_remaining} days
                </h2>

                </div>


                {/* TRIAL ACTIONS */}

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">

                <input
                    type="number"
                    min="1"
                    max="365"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    disabled={saving}
                    required
                    className="w-full sm:w-28 border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:border-pink-500 text-sm"
                />


                {/* EXTEND */}

                <button
                    type="submit"
                    disabled={saving}
                    className="w-full sm:w-auto bg-pink-500 hover:bg-pink-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer text-center"
                >
                    Extend Trial
                </button>


                {/* REDUCE */}

                <button
                    type="button"
                    disabled={
                    saving ||
                    new Date(company.trial_ends_at).getTime() <= Date.now()
                    }
                    onClick={() => handleAdjustTrial("reduce")}
                    className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer text-center"
                >
                    Reduce Trial
                </button>


                {/* END TRIAL */}

                <button
                    type="button"
                    disabled={
                    saving ||
                    new Date(company.trial_ends_at).getTime() <= Date.now()
                    }
                    onClick={() => handleAdjustTrial("end")}
                    className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer text-center"
                >
                    End Trial
                </button>

                </div>

            </form>

            )}


              {/* COMPANY MEMBERS */}

              <div>

                <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-2.5 sm:mb-3">
                  Company Members ({company.total_members ?? 0})
                </h3>

                <div className="overflow-x-auto border border-gray-100 rounded-xl min-w-0">

                  <table className="w-full text-sm text-left whitespace-nowrap min-w-[500px]">

                    <thead className="bg-gray-50 text-gray-500">

                      <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Status</th>
                      </tr>

                    </thead>

                    <tbody>

                      {(company.members || []).map((member) => (

                        <tr
                          key={member.id}
                          className="border-t border-gray-100"
                        >

                          <td className="p-3">
                            {member.name || member.username}
                          </td>

                          <td className="p-3">
                            {member.email}
                          </td>

                          <td className="p-3 capitalize">
                            {member.role}
                          </td>

                          <td className="p-3">

                            <span className={`px-2 py-1 rounded-full text-xs ${
                              member.is_active
                                ? "bg-green-50 text-green-600"
                                : "bg-red-50 text-red-600"
                            }`}>
                              {member.is_active ? "Active" : "Inactive"}
                            </span>

                          </td>

                        </tr>

                      ))}


                      {!company.members?.length && (

                        <tr>
                          <td
                            colSpan={4}
                            className="p-5 text-center text-gray-400"
                          >
                            No members found.
                          </td>
                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              </div>

            </>

          )}

        </div>

      </div>

    </div>

  );
}


// COMPANIES LIST

export default function PlatformCompanies({
  trialOnly = false,
}) {

  const [companies, setCompanies] = useState([]);

  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] = useState(
    trialOnly ? "active_trial" : "all"
  );

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCompany, setSelectedCompany] = useState(null);

  const [reload, setReload] = useState(0);


  useEffect(() => {

    let active = true;

    const loadCompanies = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await getPlatformCompanies({
          page,
          page_size: 20,
          search: searchQuery,
          status: statusFilter,
        });

        if (!active) return;

        setCompanies(response.data.results || []);
        setCount(response.data.count || 0);
        setHasNext(Boolean(response.data.next));
        setHasPrevious(Boolean(response.data.previous));

      } catch (err) {

        if (active) {
          setError(getErrorMessage(err));
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    };

    loadCompanies();

    return () => {
      active = false;
    };

  }, [page, searchQuery, statusFilter, reload]);

  useEffect(() => {

  const timer = setTimeout(() => {

    setPage(1);
    setSearchQuery(search.trim());

  }, 300);

  return () => clearTimeout(timer);

}, [search]);


  const handleSearch = (e) => {

    e.preventDefault();

    setPage(1);
    setSearchQuery(search.trim());

  };
  const handleRefresh = () => {

  setSearch("");
  setSearchQuery("");

  setStatusFilter(
    trialOnly ? "active_trial" : "all"
  );

  setPage(1);

  setReload((prev) => prev + 1);

};


  return (

    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">

        <div>

          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 tracking-tight">
            {trialOnly ? "Free Trial Management" : "Companies Management"}
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage registered companies and their access.
          </p>

        </div>

        <button
        onClick={handleRefresh}
        disabled={loading}
        className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors cursor-pointer shadow-xs"
        >
        <FiRefreshCw
            className={loading ? "animate-spin" : ""}
        />

        Refresh
        </button>

      </div>


      {/* SEARCH AND FILTER */}

      <div className="bg-white border border-gray-100 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center shadow-xs">

        <form
          onSubmit={handleSearch}
          className="flex flex-1 min-w-0 gap-2"
        >

          <div className="relative flex-1 min-w-0">

            <FiSearch className="absolute left-3 top-3 sm:top-3.5 text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or phone..."
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-200 rounded-xl outline-none focus:border-pink-500 text-sm"
            />

          </div>

          <button
            type="submit"
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2.5 sm:py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            Search
          </button>

        </form>


        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-auto border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 outline-none text-sm bg-white cursor-pointer"
        >

          {!trialOnly && (
            <option value="all">All Companies</option>
          )}

          <option value="active_trial">Active Trials</option>

          <option value="expired_trial">Expired Trials</option>

          {!trialOnly && (
            <option value="suspended">Suspended Companies</option>
          )}

        </select>

      </div>


      {/* COMPANY TABLE */}

      <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">


        <div className="p-4 sm:p-5 border-b border-gray-100">

          <h2 className="font-semibold text-gray-800 text-base sm:text-lg">
            Companies ({count})
          </h2>

        </div>


        {loading ? (

          <div className="h-64 flex items-center justify-center">
            <Loader />
          </div>

        ) : error ? (

          <div className="p-8 text-center text-red-500">
            {error}
          </div>

        ) : (

          <div className="overflow-x-auto min-w-0">

            <table className="w-full text-sm text-left whitespace-nowrap min-w-[700px]">

              <thead className="bg-gray-50 text-gray-500">

                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Company Name</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Trial Expiry</th>
                  <th className="p-4">Remaining</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>

              </thead>

              <tbody>

                {companies.map((company) => {

                  const status = getCompanyStatus(company);

                  return (

                    <tr
                      key={company.id}
                      className="border-t border-gray-100 hover:bg-gray-50"
                    >

                      <td className="p-4 text-gray-500">
                        #{company.id}
                      </td>

                      <td className="p-4 font-semibold text-gray-800">
                        {company.name}
                      </td>

                      <td className="p-4">

                        <p className="text-gray-700">
                          {company.email}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {company.phone || "-"}
                        </p>

                      </td>

                      <td className="p-4">
                        {formatDate(company.trial_ends_at)}
                      </td>

                      <td className="p-4">

                        <span className={
                          company.trial_days_remaining > 0
                            ? "text-green-600 font-medium"
                            : "text-gray-500"
                        }>
                          {company.trial_days_remaining} days
                        </span>

                      </td>

                      <td className="p-4">

                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.style}`}>
                          {status.label}
                        </span>

                      </td>

                      <td className="p-4">

                        <button
                          onClick={() => setSelectedCompany(company.id)}
                          className="flex items-center gap-2 px-3 py-2 bg-pink-50 text-pink-600 rounded-lg hover:bg-pink-100"
                        >
                          <FiEye size={16} />
                          View
                        </button>

                      </td>

                    </tr>

                  );

                })}


                {!companies.length && (

                  <tr>

                    <td
                      colSpan={7}
                      className="text-center py-12 text-gray-400"
                    >
                      No companies found.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}


        {/* PAGINATION */}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-gray-100">

          <p className="text-xs sm:text-sm text-gray-500">
            Page {page} of {Math.max(1, Math.ceil(count / 20))}
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={!hasPrevious || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors cursor-pointer"
              aria-label="Previous page"
            >
              <FiChevronLeft />
            </button>

            <button
              disabled={!hasNext || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors cursor-pointer"
              aria-label="Next page"
            >
              <FiChevronRight />
            </button>

          </div>

        </div>

      </div>


      {selectedCompany !== null && (

        <CompanyDetailsModal
          key={selectedCompany}
          companyId={selectedCompany}
          onClose={() => {
            setSelectedCompany(null);
            setPage(1);
            setReload((prev) => prev + 1);
          }}
          onChanged={() => {
            setPage(1);
            setReload((prev) => prev + 1);
          }}
        />

      )}

    </div>

  );

}