import React, { useEffect, useState, useRef } from "react";
import {FiUploadCloud,FiSave,FiBriefcase,FiTrash2,} from "react-icons/fi";
import {getCompanyProfile,updateCompanyProfile,removeCompanyLogo,
} from "../../api/companyApi";

import { useAuth } from "../../contexts/AuthContext";

import ProtectedImage from "../common/ProtectedImage";
import Loader from "../common/Loader";


export default function StoreDetailsForm() {

  const { checkAuthStatus } = useAuth();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    address: "",
  });

  const [logo, setLogo] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");


  // GET COMPANY DETAILS

  useEffect(() => {

    let active = true;

    const loadProfile = async () => {

      try {

        const response = await getCompanyProfile();

        if (!active) return;

        const data = response.data;

        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          address: data.address || "",
        });

        setLogo(data.logo || null);

      } catch (err) {

        if (active) {
          setError("Failed to load company profile.");
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    };

    loadProfile();

    return () => {
      active = false;
    };

  }, []);


  // IMAGE PREVIEW

  useEffect(() => {

    if (!logoFile) {

      setPreview(null);
      return;

    }

    const objectUrl = URL.createObjectURL(logoFile);

    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);

  }, [logoFile]);


  // HANDLE INPUT

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

  };


  // HANDLE LOGO

  const handleLogoChange = (e) => {

    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {

      setError("Only JPG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;

    }

    if (file.size > 2 * 1024 * 1024) {

      setError("Logo size must not exceed 2 MB.");
      e.target.value = "";
      return;

    }

    setLogoFile(file);

  };


  // SAVE PROFILE

  const handleRemoveLogo = async () => {

  if (saving) return;

  const confirmed = window.confirm(
    "Are you sure you want to remove the company logo?"
  );

  if (!confirmed) return;

  setSaving(true);
  setError("");
  setMessage("");

  try {

    // REMOVE SAVED LOGO

    if (logo) {

      await removeCompanyLogo();

    }

    setLogo(null);
    setLogoFile(null);
    setPreview(null);

    if (fileInputRef.current) {

      fileInputRef.current.value = "";

    }

    setMessage("Logo removed successfully.");

    await checkAuthStatus();

  } catch (err) {

    setError(
      err.response?.data?.detail ||
      "Failed to remove company logo."
    );

  } finally {

    setSaving(false);

  }

};

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const payload = new FormData();

      payload.append("name", form.name.trim());
      payload.append("phone", form.phone.trim());
      payload.append("location", form.location.trim());
      payload.append("address", form.address.trim());

      if (logoFile) {
        payload.append("logo", logoFile);
      }

      const response = await updateCompanyProfile(
        payload
      );

      const data = response.data.company;

      setForm({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        location: data.location || "",
        address: data.address || "",
      });

      setLogo(data.logo || null);
      setLogoFile(null);
      setPreview(null);

      setMessage(
        "Company profile updated successfully."
      );

      await checkAuthStatus();

    } catch (err) {

      const data = err.response?.data;

      const firstError =
        data && typeof data === "object"
          ? Object.values(data)[0]
          : null;

      setError(
        data?.error ||
        data?.detail ||
        (
          Array.isArray(firstError)
            ? firstError.join(" ")
            : typeof firstError === "string"
              ? firstError
              : "Failed to update company profile."
        )
      );

    } finally {

      setSaving(false);

    }

  };


  if (loading) {

    return (

      <div className="h-64 flex items-center justify-center">
        <Loader />
      </div>

    );

  }


  return (

    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-100 rounded-xl p-4 sm:p-6 space-y-6 min-w-0"
    >

      {/* HEADER */}

      <div>

        <h2 className="text-lg font-semibold text-gray-800">
          Store Details
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Manage your business information and branding.
        </p>

      </div>


      {/* LOGO */}

      <div>

        <label className="block text-sm font-medium text-gray-700 mb-3">
          Company Logo
        </label>


        <div className="flex flex-wrap items-center gap-5">

          <div className="w-32 h-32 border border-gray-200 rounded-xl bg-gray-50 overflow-hidden flex items-center justify-center">

            {preview || logo ? (

              <ProtectedImage
                src={preview || logo}
                alt="Company Logo"
                className="w-full h-full object-contain"
              />

            ) : (

              <FiBriefcase
                size={36}
                className="text-gray-300"
              />

            )}

          </div>


          <div>

            <label className="inline-flex items-center gap-2 border border-pink-200 text-pink-600 hover:bg-pink-50 px-4 py-2.5 rounded-lg cursor-pointer text-sm font-medium">

              <FiUploadCloud />

              Upload Logo

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleLogoChange}
              disabled={saving}
              className="hidden"
            />

            </label>

            {(logo || logoFile) && (

    <button
      type="button"
      onClick={handleRemoveLogo}
      disabled={saving}
      className="mt-3 flex items-center gap-2 border border-red-200 text-red-500 hover:bg-red-50 px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
    >

      <FiTrash2 size={16} />

      Remove Logo

    </button>

  )}

            <p className="text-xs text-gray-400 mt-3">
              JPG, PNG or WebP. Maximum 2 MB.
            </p>

          </div>

        </div>

      </div>


      {/* COMPANY DETAILS */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {[
          {
            label: "Company Name",
            name: "name",
            type: "text",
            required: true,
          },
          {
            label: "Registered Email",
            name: "email",
            type: "email",
            readOnly: true,
          },
          {
            label: "Phone Number",
            name: "phone",
            type: "tel",
          },
            {
            label: "Location",
            name: "location",
            type: "text",
            maxLength: 150,
          },
        ].map((field) => (

          <div key={field.name}>

            <label className="block text-sm font-medium text-gray-700 mb-2">

              {field.label}

            </label>

            <input
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              required={field.required}
              readOnly={field.readOnly}
              maxLength={field.maxLength}
              disabled={saving}
              className={`w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-pink-500 ${
                field.readOnly ? "bg-gray-50 text-gray-500" : ""
              }`}
            />

          </div>

        ))}

      </div>


      {/* ADDRESS */}

      <div>

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Business Address
        </label>

        <textarea
          name="address"
          rows={4}
          value={form.address}
          onChange={handleChange}
          disabled={saving}
          placeholder="Enter business address"
          className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-pink-500 resize-none"
        />

      </div>


      {/* MESSAGES */}

      {error && (

        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">

          {error}

        </div>

      )}


      {message && (

        <div className="bg-green-50 text-green-600 text-sm p-3 rounded-lg">

          {message}

        </div>

      )}


      {/* SAVE */}

      <div className="flex flex-col sm:flex-row sm:justify-end">

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
        >

          <FiSave />

          {saving ? "Saving..." : "Save Company Details"}

        </button>

      </div>

    </form>

  );

}