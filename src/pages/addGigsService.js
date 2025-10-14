import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { apiurl } from "../config/config";
import { getCookie } from "../config/webStorage";
import Layout from "../components/layout";
import { FloatingInput } from "../components/floatingInput";
import BackHeader from "../components/backHeader";
import { useNavigate } from "react-router-dom";

const AddGigsService = () => {
  const navigate = useNavigate();
  const token = getCookie("zrotoken");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    subcategory: "",
    tags: "",
    isHourly: false,
    hourlyRate: "",
    images: [],
  });

  const [packages, setPackages] = useState([
    {
      checked: false,
      packageName: "Basic",
      price: "",
      details: "",
      deliveryTime: "",
      revisionTime: "",
    },
    {
      checked: false,
      packageName: "Standard",
      price: "",
      details: "",
      deliveryTime: "",
      revisionTime:""
    },
    {
      checked: false,
      packageName: "Premium",
      price: "",
      details: "",
      deliveryTime: "",
      revisionTime:""
    },
  ]);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);

  // ✅ Validation per field
  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "title":
        if (!value.trim()) error = "Title is required.";
        break;
      case "description":
        if (!value.trim()) error = "Description is required.";
        break;
      case "category":
        if (!value.trim()) error = "Category is required.";
        break;
      case "subcategory":
        if (!value.trim()) error = "Subcategory is required.";
        break;
      case "hourlyRate":
        if (formData.isHourly && !value.trim())
          error = "Hourly rate is required";
        break;
      case "images":
        if (!value || value.length === 0)
          error = "At least one image is required.";
        break;
      default:
        break;
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  const validate = () => {
    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // ✅ Package selection & validation
    const selectedPackages = packages.filter((pkg) => pkg.checked);
    if (selectedPackages.length === 0) {
      newErrors.packages = "Please select at least one package.";
    }

    packages.forEach((pkg, idx) => {
      if (pkg.checked) {
        if (!pkg.price) newErrors[`packagePrice${idx}`] = "Price is required";
        if (!pkg.details)
          newErrors[`packageDetails${idx}`] = "Details are required";
        if (!pkg.deliveryTime)
          newErrors[`packageDelivery${idx}`] = "Delivery Time is required";
        if (!pkg.revisionTime)
          newErrors[`packageDelivery${idx}`] = "Revision Time Time is required";
      }
    });

    setErrors(newErrors);
    return newErrors;
  };

  // ✅ File upload to Cloudinary
  const handleFileUpload = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "lakmesalon");
    data.append("cloud_name", "dv5del8nh");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dv5del8nh/image/upload",
        {
          method: "POST",
          body: data,
        }
      );
      const result = await res.json();
      return result.secure_url;
    } catch (error) {
      console.error("Upload error:", error);
      return null;
    }
  };

  const handleChange = async (e) => {
    const { name, value, type, checked, files } = e.target;

    if (name === "images" && files && files.length > 0) {
      const uploadedUrls = await Promise.all(
        Array.from(files).map((file) => handleFileUpload(file))
      );

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls.filter(Boolean)],
      }));

      setErrors((prev) => {
        const newErr = { ...prev };
        delete newErr.images;
        return newErr;
      });
      return;
    }

    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (value) {
      setErrors((prev) => {
        const newErr = { ...prev };
        delete newErr[name];
        return newErr;
      });
    }
  };

  const handleCategoryChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, category: value, subcategory: "" }));
    const filtered = subcategories.filter((sub) => sub.category._id === value);
    setFilteredSubcategories(filtered);
  };

  const handlePackageChange = (idx, field, value) => {
    setPackages((prev) =>
      prev.map((pkg, i) => (i === idx ? { ...pkg, [field]: value } : pkg))
    );
  };

  const handlePackageCheck = (idx, checked) => {
    setPackages((prev) =>
      prev.map((pkg, i) => (i === idx ? { ...pkg, checked } : pkg))
    );
  };

  // ✅ Fetch Categories
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${apiurl}/admin/category`, {
        headers: { Authorization: token },
      });
      if (res?.data?.data) setCategories(res.data.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchSubcategories = async () => {
    try {
      const res = await axios.get(`${apiurl}/admin/category/sub/list`, {
        headers: { Authorization: token },
      });
      if (res?.data?.data) setSubcategories(res.data.data);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
  }, []);

  // ✅ Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) return;

    const selectedPackages = packages.filter((pkg) => pkg.checked);

    const payload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      subcategory: formData.subcategory,
      tags: formData.tags ? formData.tags.split(",").map((t) => t.trim()) : [],
      packages: selectedPackages.map((pkg) => ({
        packageName: pkg.packageName,
        price: Number(pkg.price),
        details: pkg.details,
        deliveryTime: pkg.deliveryTime,
        revisionTime: pkg.revisionTime,
      })),
      isHourly: formData.isHourly,
      hourlyRate: formData.isHourly ? formData.hourlyRate : null,
      images: formData.images,
    };

    console.log("Final Payload →", payload);

    try {
      setLoading(true);
      await axios.post(`${apiurl}/admin/gigs`, payload, {
        headers: { Authorization: token, "Content-Type": "application/json" },
      });
      toast.success("Gigs Service created successfully!");
      navigate("/gigsServices");
    } catch (error) {
      console.error("Error creating gigsService:", error);
      toast.error("Failed to create Gigs Service");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-6 px-4">
        <BackHeader backButton={true} link="/gigsServices" title="Back" />
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-xl space-y-6">
          <h2 className="text-2xl font-bold text-center text-blue-600">
            Create New Gigs Service
          </h2>

          {/* Title + Category */}
          <div className="grid md:grid-cols-2 gap-6">
            <FloatingInput
              label="Title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              error={errors.title}
              required
            />
            <FloatingInput
              label="Select Category"
              type="select"
              name="category"
              value={formData.category}
              onChange={handleCategoryChange}
              error={errors.category}
              required
              options={[
                { value: "", label: "" },
                ...categories.map((item) => ({
                  value: item._id,
                  label: item.name,
                })),
              ]}
            />
          </div>

          {/* Subcategory + Hourly */}
          <div className="grid md:grid-cols-2 gap-6 items-start mt-4">
            <FloatingInput
              label="Select Subcategory"
              type="select"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleChange}
              error={errors.subcategory}
              required
              options={[
                { value: "", label: "" },
                ...filteredSubcategories.map((item) => ({
                  value: item._id,
                  label: item.name,
                })),
              ]}
            />

            <div className="grid md:grid-cols-2 sm:grid-cols-1">
              <div>
                <input
                  type="checkbox"
                  name="isHourly"
                  checked={formData.isHourly}
                  onChange={handleChange}
                  className="me-2 h-6 w-6 rounded-md border border-gray-400 cursor-pointer"
                />
                <span className="text-gray-800 font-medium">
                  Is Hourly Service
                </span>
              </div>
              {formData.isHourly && (
                <FloatingInput
                  label="Hourly Rate"
                  type="number"
                  name="hourlyRate"
                  value={formData.hourlyRate}
                  onChange={handleChange}
                  error={errors.hourlyRate}
                  required
                />
              )}
            </div>
          </div>

          {/* Description */}
          <FloatingInput
            label="Description"
            type="textarea"
            name="description"
            value={formData.description}
            onChange={handleChange}
            error={errors.description}
            required
          />

          {/* Tags */}
          <FloatingInput
            label="Tags (comma separated)"
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            error={errors.tags}
          />

          {/* Images */}
          <div className="grid md:grid-cols-2 sm:grid-cols-1 gap-6">
            <div className="w-full">
              <label className="block mb-2 font-medium">
                Gigs Service Images <span className="text-red-500 ml-1">*</span>
              </label>
              <FloatingInput
                label="Upload Gigs Service Images"
                type="file"
                name="images"
                multiple
                onChange={handleChange}
                error={errors.images}
                required
              />
            </div>
            {formData.images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-3">
                {formData.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={
                      typeof img === "string" ? img : URL.createObjectURL(img)
                    }
                    alt="preview"
                    className="w-28 h-28 object-cover rounded border"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Packages */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">
              Packages <span className="text-red-500 ml-1">*</span>
            </h3>
            {errors.packages && (
              <p className="text-red-500 text-sm mb-2">{errors.packages}</p>
            )}
            <div className="grid md:grid-cols-2 gap-6">
              {packages.map((pkg, idx) => (
                <div
                  key={idx}
                  className={`p-4 border rounded-md transition-all cursor-pointer ${
                    pkg.checked
                      ? "bg-blue-100 border-blue-500 shadow-md"
                      : "bg-gray-50 hover:bg-gray-100"
                  }`}
                  onClick={() => handlePackageCheck(idx, !pkg.checked)}
                >
                  <label className="flex items-center gap-2 mb-3">
                    <input
                      type="checkbox"
                      checked={pkg.checked}
                      onChange={(e) =>
                        handlePackageCheck(idx, e.target.checked)
                      }
                      className="w-6 h-6 rounded-md border border-gray-400"
                    />
                    <span className="font-semibold">{pkg.packageName}</span>
                  </label>

                  <FloatingInput
                    label="Price"
                    type="number"
                    value={pkg.price}
                    onChange={(e) =>
                      handlePackageChange(idx, "price", e.target.value)
                    }
                    error={errors[`packagePrice${idx}`]}
                    required={pkg.checked}
                  />

                  <FloatingInput
                    label="Details"
                    type="textarea"
                    value={pkg.details}
                    onChange={(e) =>
                      handlePackageChange(idx, "details", e.target.value)
                    }
                    error={errors[`packageDetails${idx}`]}
                    required={pkg.checked}
                  />

                  <FloatingInput
                    label="Delivery Time"
                    type="text"
                    value={pkg.deliveryTime}
                    onChange={(e) =>
                      handlePackageChange(idx, "deliveryTime", e.target.value)
                    }
                    error={errors[`packageDelivery${idx}`]}
                    required={pkg.checked}
                  />
                  <FloatingInput
                    label="Revision Time"
                    type="text"
                    value={pkg.revisionTime}
                    onChange={(e) =>
                      handlePackageChange(idx, "revisionTime", e.target.value)
                    }
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            {loading ? "Adding..." : "Add Gigs Service"}
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default AddGigsService;
