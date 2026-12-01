import React, { useState } from "react";
import { FiArrowRight, FiBriefcase } from "react-icons/fi";
import { authApi } from "../../api/backendApi";

const initialForm = {
  company_name: "",
  owner_name: "",
  email: "",
  phone: "",
  password: "",
  confirm_password: "",
};

export default function RegisterScreen({
  onBack,
  onRegistered,
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const fields = [
    {
      name: "company_name",
      label: "Company Name",
      type: "text",
      required: true,
      maxLength: 255,
    },
    {
      name: "owner_name",
      label: "Owner Name",
      type: "text",
      required: true,
      maxLength: 150,
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      required: true,
      maxLength: 150,
    },
    {
      name: "phone",
      label: "Phone Number",
      type: "tel",
      required: false,
      maxLength: 20,
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      required: true,
      maxLength: 128,
    },
    {
      name: "confirm_password",
      label: "Confirm Password",
      type: "password",
      required: true,
      maxLength: 128,
    },
  ];

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: null,
      detail: null,
      non_field_errors: null,
    }));

  };


  const handleRegister = async (e) => {

    e.preventDefault();

    if (loading) return;

    setErrors({});
    if (form.phone.trim() && !/^[0-9]{10}$/.test(form.phone.trim())) {
      setErrors({
        phone: "Phone number must contain exactly 10 digits.",
      });
      return;
    }

    if (form.password !== form.confirm_password) {

      setErrors({
        confirm_password: "Passwords do not match.",
      });

      return;
    }

    setLoading(true);

    try {

      const response = await authApi.post(
        "/accounts/register/",
        {
          ...form,
          company_name: form.company_name.trim(),
          owner_name: form.owner_name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
        }
      );

      onRegistered(
        form.email.trim().toLowerCase(),
        response.data.message
      );

    } catch (err) {

      const data = err.response?.data;

      setErrors(
        data && typeof data === "object"
          ? data
          : {
              detail: "Registration failed. Please try again.",
            }
      );

    } finally {

      setLoading(false);

    }

  };


  const renderError = (value) => {

    if (Array.isArray(value)) {
      return value.join(" ");
    }

    return typeof value === "string"
      ? value
      : "";

  };


  return (

    <div className="min-h-screen bg-[#FDF2F5] flex items-center justify-center p-3 sm:p-4 md:p-6">

      <div className="w-full max-w-2xl bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-pink-100 p-5 sm:p-8 my-4">

        {/* HEADER */}

        <div className="text-center mb-6 sm:mb-8">

          <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl bg-pink-50 text-pink-500 flex items-center justify-center mb-3 sm:mb-4">

            <FiBriefcase size={28} />

          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-800 tracking-tight">
            Start Your Free Trial
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 mt-1.5 sm:mt-2">
            Manage your business with Perfect Fit.
          </p>

          <div className="mt-3 sm:mt-4 inline-flex px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-green-50 text-green-600 text-xs sm:text-sm font-semibold border border-green-100">
            7 Days Free Access
          </div>

        </div>


        {/* REGISTRATION FORM */}

        <form onSubmit={handleRegister}>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">

            {fields.map((field) => (

              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2"
                >

                  {field.label}

                  {field.required && (
                    <span className="text-red-500"> *</span>
                  )}

                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  inputMode={
                        field.name === "phone" ? "numeric" : undefined
                      }
                  value={form[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  maxLength={field.maxLength}
                  disabled={loading}
                  autoComplete={
                    field.type === "password"
                      ? "new-password"
                      : undefined
                  }
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  className="w-full border border-gray-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base outline-none focus:border-pink-500 transition-colors"
                />

                {errors[field.name] && (

                  <p className="text-xs text-red-500 mt-1">
                    {renderError(errors[field.name])}
                  </p>

                )}

              </div>

            ))}

          </div>


          {/* ERROR MESSAGE */}

          {(errors.detail || errors.non_field_errors) && (

            <div
              role="alert"
              className="mt-4 sm:mt-5 bg-red-50 text-red-600 text-xs sm:text-sm p-3 rounded-xl border border-red-100"
            >

              {renderError(
                errors.detail || errors.non_field_errors
              )}

            </div>

          )}


          {/* REGISTER BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 sm:mt-6 w-full flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 active:scale-[0.99] text-white py-3 sm:py-3.5 rounded-xl font-semibold text-sm sm:text-base disabled:opacity-50 transition-all cursor-pointer shadow-md shadow-pink-100"
          >

            {loading ? (

              "Creating your account..."

            ) : (

              <>
                Start 7-Day Free Trial
                <FiArrowRight />
              </>

            )}

          </button>

        </form>


        {/* BACK TO LOGIN */}

        <div className="text-center mt-5 sm:mt-6">

          <span className="text-xs sm:text-sm text-gray-500">
            Already have an account?{" "}
          </span>

          <button
            type="button"
            disabled={loading}
            onClick={onBack}
            className="text-pink-600 font-semibold text-xs sm:text-sm hover:underline cursor-pointer"
          >
            Sign In
          </button>

        </div>

      </div>

    </div>

  );

}