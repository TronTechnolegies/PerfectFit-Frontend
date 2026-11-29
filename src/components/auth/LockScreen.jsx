import React, { useState } from "react";

import {
  FiUser,
  FiLock,
  FiArrowRight,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import { useAuth } from "../../contexts/AuthContext";
import RegisterScreen from "./RegisterScreen";


export default function LockScreen() {

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");
  const [showRegister, setShowRegister] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const { login } = useAuth();


  const handleLogin = async (e) => {

    e.preventDefault();

    setError("");

    if (!username.trim() || !password) {
      setError("Please enter username and password");
      return;
    }

    setLoading(true);

    try {
      const result = await login(
        username.trim(),
        password
      );

      if (!result.success) {
        setError(result.message);
      }

    } finally {
      setLoading(false);
    }
  };

  if (showRegister) {

  return (

    <RegisterScreen

      onBack={() => setShowRegister(false)}

      onRegistered={(email, message) => {

        setUsername(email);
        setPassword("");
        setError("");

        setSuccessMessage(
          message || "Registration successful. Please sign in."
        );

        setShowRegister(false);

      }}

    />

  );

}


  return (
    <div className="min-h-screen bg-[#FDF2F5] flex items-center justify-center p-4 font-sans">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-pink-100 p-8">

        {/* LOGO */}

        <div className="text-center mb-8">

          <div className="w-20 h-20 mx-auto rounded-2xl bg-pink-50 text-pink-500 flex items-center justify-center mb-5">

            <FiLock size={32} />

          </div>

          <h1 className="text-3xl font-black text-gray-800">
            Perfect Fit
          </h1>

          <p className="text-sm text-gray-400 mt-2">
            Sign in to manage your business
          </p>

        </div>

        {successMessage && (
        <div className="mb-5 bg-green-50 text-green-700 text-sm p-3 rounded-xl">
          {successMessage}
        </div>
      )}


        {/* LOGIN FORM */}

        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >

          {/* USERNAME */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>

            <div className="relative">

              <FiUser className="absolute left-4 top-4 text-gray-400" />

              <input
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                autoComplete="username"
                className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:border-pink-500"
                required
              />

            </div>

          </div>


          {/* PASSWORD */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <div className="relative">

              <FiLock className="absolute left-4 top-4 text-gray-400" />

              <input
                type={
                  showPassword ? "text" : "password"
                }
                placeholder="Enter password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
                className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl outline-none focus:border-pink-500"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-4 text-gray-400"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <FiEyeOff />
                ) : (
                  <FiEye />
                )}

              </button>

            </div>

          </div>


          {/* ERROR MESSAGE */}

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl">
              {error}
            </div>
          )}


          {/* LOGIN BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >

            {loading ? (
              "Signing in..."
            ) : (
              <>
                Sign In
                <FiArrowRight />
              </>
            )}

          </button>

        </form>

        <div className="mt-6 text-center">

        <p className="text-sm text-gray-500 mb-3">
          Don't have an account?
        </p>

        <button
          type="button"
          disabled={loading}
          onClick={() => {

            setError("");
            setSuccessMessage("");
            setShowRegister(true);

          }}
          className="w-full border border-pink-500 text-pink-600 hover:bg-pink-50 py-3 rounded-xl font-semibold"
        >
          Start 7-Day Free Trial
        </button>

      </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          Perfect Fit Business Management
        </p>

      </div>

    </div>
  );
}