import React, { useEffect, useState } from "react";

import {
  FiClock,
  FiLock,
  FiRefreshCw,
  FiLogOut,
} from "react-icons/fi";

import { useAuth } from "../../contexts/AuthContext";


export default function CompanyAccessGate({ children }) {

  const {
    user,
    logout,
    checkAuthStatus,
  } = useAuth();

  const [now, setNow] = useState(Date.now());
  const [accessError, setAccessError] = useState(null);
  const [checking, setChecking] = useState(false);

  const company = user?.company;


  // CHECK TRIAL TIME

  useEffect(() => {

    const timer = setInterval(() => {

      setNow(Date.now());

    }, 1000);

    return () => clearInterval(timer);

  }, []);


  // HANDLE BACKEND ACCESS DENIED

  useEffect(() => {

    const handleAccessDenied = (event) => {

      setAccessError(event.detail?.code);

    };

    window.addEventListener(
      "auth:access-denied",
      handleAccessDenied
    );

    return () => {

      window.removeEventListener(
        "auth:access-denied",
        handleAccessDenied
      );

    };

  }, []);


  const trialExpired =

    company?.subscription_status === "trial" &&
    Boolean(company?.trial_ends_at) &&
    new Date(company.trial_ends_at).getTime() <= now;


  const suspended =

    company?.is_active === false ||
    company?.subscription_status === "suspended" ||
    accessError === "company_inactive";


  const companyNotFound =

    !company ||
    user?.role !== "owner" ||
    accessError === "company_not_found";


  const blocked =

    companyNotFound ||
    suspended ||
    trialExpired ||
    Boolean(accessError) ||
    company?.has_access !== true;


  // REFRESH COMPANY ACCESS

  const handleCheckAccess = async () => {

    setChecking(true);

    try {

      await checkAuthStatus();

      setNow(Date.now());
      setAccessError(null);

    } finally {

      setChecking(false);

    }

  };


  if (!blocked) {

    return children;

  }


  let title = "Access Restricted";

  let description =
    "Your business access is currently unavailable. Please contact the platform administrator.";

  let Icon = FiLock;


  if (companyNotFound) {

    title = "Company Account Not Found";

    description =
      "Please sign in using an authorised company owner account.";

  } else if (suspended) {

    title = "Account Suspended";

    description =
      "Your company account has been suspended. Please contact the platform administrator.";

  } else if (
    trialExpired ||
    (
      company?.subscription_status === "trial" &&
      accessError === "access_expired"
    )
  ) {

    title = "Your Free Trial Has Ended";

    description =
      "Your 7-day free trial has expired. Contact the administrator to continue using Perfect Fit.";

    Icon = FiClock;

  }


  return (

    <div className="min-h-screen bg-[#FDF2F5] flex items-center justify-center p-4">

      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-pink-100 p-8 text-center">

        <div className="w-20 h-20 mx-auto rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-6">

          <Icon size={36} />

        </div>


        <h1 className="text-2xl font-bold text-gray-800">
          {title}
        </h1>


        {company?.name && (

          <p className="text-pink-600 font-semibold mt-2">

            {company.name}

          </p>

        )}


        <p className="text-sm text-gray-500 leading-relaxed mt-4">

          {description}

        </p>


        {company?.trial_ends_at &&
          company.subscription_status === "trial" && (

          <div className="bg-gray-50 rounded-xl p-4 mt-6">

            <p className="text-xs text-gray-500">
              Trial Expiry Date
            </p>

            <p className="font-semibold text-gray-800 mt-1">

              {new Date(
                company.trial_ends_at
              ).toLocaleString("en-IN")}

            </p>

          </div>

        )}


        <div className="bg-blue-50 text-blue-700 text-sm rounded-xl p-4 mt-5">

          Your existing business data remains saved.

        </div>


        {/* CHECK ACCESS BUTTON */}

        <button
          onClick={handleCheckAccess}
          disabled={checking}
          className="mt-6 w-full flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl py-3.5 font-semibold disabled:opacity-50"
        >

          <FiRefreshCw
            className={checking ? "animate-spin" : ""}
          />

          {checking
            ? "Checking access..."
            : "Check Access Again"}

        </button>


        {/* LOGOUT */}

        <button
          onClick={logout}
          disabled={checking}
          className="mt-3 w-full flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-gray-600 hover:bg-gray-50"
        >

          <FiLogOut />
          Logout

        </button>


        <p className="text-xs text-gray-400 mt-6">
          Perfect Fit Business Management
        </p>

      </div>

    </div>

  );

}