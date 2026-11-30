import React, { useState } from "react";

import {
  FiUser,
  FiLock,
  FiShield,
  FiMail,
} from "react-icons/fi";

import { useAuth } from "../../contexts/AuthContext";

import api, {
  clearTokens,
} from "../../api/backendApi";


export default function AccessSecurityForm() {

  const { user } = useAuth();

  const [form, setForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    if (form.new_password !== form.confirm_password) {
      setError("New passwords do not match");
      return;
    }

    setLoading(true);

    try {

      await api.post(
        "/auth/change-password/",
        form
      );

      alert(
        "Password changed successfully. Please login again."
      );

      clearTokens();

    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Failed to change password"
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <div className="space-y-6">

      {/* ACCOUNT INFORMATION */}

      <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 min-w-0">

        <div className="flex items-center gap-3 mb-6">

          <div className="p-3 rounded-xl bg-pink-50 text-pink-500">
            <FiUser size={22} />
          </div>

          <div>
            <h3 className="font-bold text-gray-800">
              Account Information
            </h3>

            <p className="text-xs text-gray-400">
              Your logged-in account details
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="text-sm text-gray-500">
              Username
            </label>

            <div className="mt-2 p-3 bg-gray-50 rounded-xl">
              {user?.username || "-"}
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-500">
              Email
            </label>

            <div className="mt-2 p-3 bg-gray-50 rounded-xl flex items-center gap-2">
              <FiMail />
              {user?.email || "-"}
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-500">
              Account Role
            </label>

            <div className="mt-2 p-3 bg-gray-50 rounded-xl flex items-center gap-2">
              <FiShield />

              {user?.is_superuser
                ? "Administrator"
                : user?.is_staff
                  ? "Staff"
                  : "User"}
            </div>
          </div>

        </div>

      </div>


      {/* CHANGE PASSWORD */}

      <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 min-w-0">

        <div className="flex items-center gap-3 mb-6">

          <div className="p-3 rounded-xl bg-pink-50 text-pink-500">
            <FiLock size={22} />
          </div>

          <div>
            <h3 className="font-bold text-gray-800">
              Change Password
            </h3>

            <p className="text-xs text-gray-400">
              Manage your account security
            </p>
          </div>

        </div>


        <form onSubmit={handleSubmit} className="space-y-4">

          {[
            {
              name: "old_password",
              label: "Current Password",
              autoComplete: "current-password",
            },
            {
              name: "new_password",
              label: "New Password",
              autoComplete: "new-password",
            },
            {
              name: "confirm_password",
              label: "Confirm New Password",
              autoComplete: "new-password",
            },
          ].map((field) => (

            <div key={field.name}>

              <label
                htmlFor={field.name}
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                type="password"
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                autoComplete={field.autoComplete}
                required
                className="w-full max-w-lg px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-pink-500"
              />

            </div>

          ))}


          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm">
              {error}
            </div>
          )}


          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-xl font-medium disabled:opacity-50"
          >

            {loading
              ? "Updating..."
              : "Change Password"}

          </button>

        </form>

      </div>

    </div>
  );
}