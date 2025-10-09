import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { apiurl } from "../config/config";
import { getCookie } from "../config/webStorage";
import Layout from "../components/layout";
import { FloatingInput } from "../components/floatingInput";
import BackHeader from "../components/backHeader";
import { useNavigate, useParams } from "react-router-dom";

const EditGigsServices = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getCookie("zrotoken");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    subCategory: "",
    images: [],
    isHourly: false,
    hourlyRate: "",
    tags: "",
    packages: [],
    status: "Active",
  });

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ---------------- Fetch Categories ----------------
  const fetchCategoryList = async () => {
    try {
      const res = await axios.get(`${apiurl}/admin/category`, {
        headers: { Authorization: token },
      });
      if (res?.data?.data) setCategories(res.data.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchSubCategoryList = async () => {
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
    const fetchGigsService = async () => {
      try {
        const res = await axios.get(`${apiurl}/admin/gigs/${id}`, {
          headers: { Authorization: token },
        });
        if (res?.data?.gig) {
          const gigsService = res.data.gig;

          setFormData({
            title: gigsService.title || "",
            description: gigsService.description || "",
            category: gigsService.category || "",
            subCategory: gigsService.subCategory || "",
            images: gigsService.images || [],
            isHourly: gigsService.isHourly || false,
            hourlyRate: gigsService.hourlyRate || "",
            tags: gigsService.tags ? gigsService.tags.join(", ") : "",
            packages:
              gigsService.packages?.map((pkg) => ({
                ...pkg,
                checked: true,
              })) || [],
            status: gigsService.status || "Active",
          });

          if (gigsService.category) {
            const filtered = subcategories.filter(
              (sub) => sub.category._id === gigsService.category
            );
            setFilteredSubcategories(filtered);
          }
        }
      } catch (error) {
        console.error("Error fetching fetchGigsService:", error);
        toast.error("Failed to fetch fetchGigsService");
      }
    };

    fetchCategoryList();
    fetchSubCategoryList();
    if (id) fetchGigsService();
  }, [id]);

  // ---------------- Handlers ----------------
  const handleChange = (e) => {
    const { name, value, type, files, checked } = e.target;

    if (name === "images" && files) {
      const uploaded = Array.from(files).map((f) => URL.createObjectURL(f));
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploaded],
      }));
      return;
    }

    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, category: value, subCategory: "" }));
    const filtered = subcategories.filter((sub) => sub.category._id === value);
    setFilteredSubcategories(filtered);
  };

  const handlePackageCheck = (idx, checked) => {
    setFormData((prev) => {
      const updated = [...prev.packages];
      updated[idx].checked = checked;
      return { ...prev, packages: updated };
    });
  };

  const handlePackageChange = (idx, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.packages];
      updated[idx][field] = value;
      return { ...prev, packages: updated };
    });
  };

  // ---------------- Submit ----------------
  const validate = () => {
    const errs = {};
    if (!formData.title) errs.title = "Title required";
    if (!formData.category) errs.category = "Category required";
    if (!formData.description) errs.description = "Description required";
    if (formData.isHourly && !formData.hourlyRate)
      errs.hourlyRate = "Hourly rate required";
    if (!formData.packages.length)
      errs.packages = "At least 1 package required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      subCategory: formData.subCategory,
      images: formData.images,
      isHourly: formData.isHourly,
      hourlyRate: formData.isHourly ? formData.hourlyRate : 0,
      tags: formData.tags.split(",").map((t) => t.trim()),
      packages: formData.packages
        .filter((pkg) => pkg.checked)
        .map((pkg) => ({
          price: pkg.price,
          deliveryTime: pkg.deliveryTime,
          details: pkg.details,
        })),
      status: formData.status,
    };

    try {
      setLoading(true);
      await axios.put(`${apiurl}/admin/gigs/${id}`, payload, {
        headers: { Authorization: token },
      });
      toast.success("Gigs Service updated successfully!");
      navigate("/gigsServices");
    } catch (error) {
      console.error("Error updating gigsService:", error);
      toast.error("Failed to update Gigs Service");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- JSX ----------------
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-6 px-4">
        <BackHeader backButton={true} link="/gigsServices" title="Back" />
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-xl space-y-6">
          <h2 className="text-2xl font-bold text-center text-blue-600">
            Edit Gigs Service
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

          {/* Subcategory */}
          <FloatingInput
            label="Select Subcategory"
            type="select"
            name="subCategory"
            value={formData.subCategory}
            onChange={handleChange}
            error={errors.subCategory}
            options={[
              { value: "", label: "" },
              ...filteredSubcategories.map((item) => ({
                value: item._id,
                label: item.name,
              })),
            ]}
          />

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
          />

          {/* Hourly */}
          <div className="grid md:grid-cols-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isHourly"
                checked={formData.isHourly}
                onChange={handleChange}
                className="w-6 h-6 rounded border"
              />
              <span>Is Hourly Service</span>
            </label>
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

          {/* Images */}
          <div className="grid md:grid-cols-2">
            {/* Images */}
            <div>
              <label className="block mb-2 font-medium">Gigs Service Images</label>
              <input
                type="file"
                multiple
                name="images"
                onChange={handleChange}
                className="mb-2 border rounded-md"
              />

              <div className="flex flex-wrap gap-3 mt-3 w-full">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative w-[45%]">
                    <img
                      src={
                        typeof img === "string" ? img : URL.createObjectURL(img)
                      }
                      alt="preview"
                      className="w-full h-auto object-cover rounded border"
                    />
                    <button
                      type="button"
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, i) => i !== idx),
                        }));
                      }}
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Packages</h3>
              {errors.packages && (
                <p className="text-red-500 text-sm">{errors.packages}</p>
              )}
              <div className="grid gap-6">
                {formData.packages.map((pkg, idx) => (
                  <div
                    key={idx}
                    className={`p-4 border rounded-md cursor-pointer ${
                      pkg.checked ? "bg-blue-100 border-blue-500" : "bg-gray-50"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={pkg.checked}
                          onChange={(e) =>
                            handlePackageCheck(idx, e.target.checked)
                          }
                        />
                        <span className="font-semibold">Package {idx + 1}</span>
                      </label>
                    </div>

                    {pkg.checked && (
                      <>
                        <FloatingInput
                          label="Price"
                          type="number"
                          value={pkg.price}
                          onChange={(e) =>
                            handlePackageChange(idx, "price", e.target.value)
                          }
                          required
                        />
                        <FloatingInput
                          label="Details"
                          type="textarea"
                          value={pkg.details}
                          onChange={(e) =>
                            handlePackageChange(idx, "details", e.target.value)
                          }
                          required
                        />
                        <FloatingInput
                          label="Delivery Time"
                          type="text"
                          value={pkg.deliveryTime}
                          onChange={(e) =>
                            handlePackageChange(
                              idx,
                              "deliveryTime",
                              e.target.value
                            )
                          }
                          required
                        />
                        <FloatingInput
                          label="Revision Time"
                          type="text"
                          value={pkg.revisionTime}
                          onChange={(e) =>
                            handlePackageChange(
                              idx,
                              "revisionTime",
                              e.target.value
                            )
                          }
                          required
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium"
          >
            {loading ? "Updating..." : "Update Gigs Service"}
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default EditGigsServices;
