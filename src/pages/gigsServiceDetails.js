import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { apiurl } from "../config/config";
import { getCookie } from "../config/webStorage";
import Layout from "../components/layout";
import BackHeader from "../components/backHeader";
import { useParams } from "react-router-dom";

const GigsServiceDetails = () => {
  const { id } = useParams();
  const token = getCookie("zrotoken");
  const [loading, setLoading] = useState(false);
  const [gigsService, setGigsService] = useState(null);
  const [categories, setCategories] = useState({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${apiurl}/admin/category`, {
          headers: { Authorization: token },
        });
        if (res?.data?.data) {
          const map = {};
          res.data.data.forEach((cat) => (map[cat._id] = cat.name));
          setCategories(map);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };

    const fetchGigsService = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${apiurl}/admin/gigs/${id}`, {
          headers: { Authorization: token },
        });
        if (res.status === 200) setGigsService(res.data.gig);
      } catch (err) {
        console.error("Error fetching gigsService:", err);
        toast.error("Failed to fetch gigsService details");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
    if (id) fetchGigsService();
  }, [id, token]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-600 animate-pulse text-lg font-medium">
            Loading Gigs Service details...
          </p>
        </div>
      </Layout>
    );
  }

  if (!gigsService) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-red-500 text-lg font-medium">
            No Gigs Service found
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-6 px-4">
        <BackHeader backButton={true} link="/gigsServices" title="Back" />
        <div className="max-w-6xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center text-blue-600 tracking-wide">
            Gigs Services Details
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <InfoCard label="Title" value={gigsService.title} />
            <InfoCard
              label="Category"
              value={categories[gigsService.category] || gigsService.category}
            />
            <InfoCard label="Status" value={gigsService.status} />
            <InfoCard
              label="Hourly Service"
              value={gigsService.isHourly ? "Yes" : "No"}
            />
            {gigsService.isHourly && (
              <InfoCard
                label="Hourly Rate"
                value={`₹${gigsService.hourlyRate}`}
              />
            )}
          </div>

          {/* Description */}
          <div className="bg-white p-6 rounded-xl shadow-lg transition hover:shadow-2xl">
            <h3 className="font-semibold text-xl mb-3 text-gray-700">
              Description
            </h3>
            <p className="text-gray-600">{gigsService.description}</p>
          </div>

          {/* Tags */}
          {gigsService.tags?.length > 0 && (
            <div>
              <h3 className="font-semibold text-xl mb-2 text-gray-700">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {gigsService.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm font-medium transition transform hover:scale-110 hover:shadow-lg cursor-pointer"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Packages */}
          {gigsService.packages?.length > 0 && (
            <div>
              <h3 className="font-semibold text-xl mb-4 text-gray-700">
                Packages
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {gigsService.packages.map((pkg, idx) => (
                  <div
                    key={idx}
                    className="border p-5 rounded-xl bg-white shadow-md hover:shadow-2xl transition duration-300 transform hover:-translate-y-1"
                  >
                    <p className="font-bold text-blue-600 mb-2">
                      Package {idx + 1}
                    </p>
                    <p className="text-gray-700">
                      Price: <span className="font-semibold">₹{pkg.price}</span>
                    </p>
                    <p className="text-gray-700">
                      Delivery Time:{" "}
                      <span className="font-semibold">
                        {pkg.deliveryTime} hours
                      </span>
                    </p>
                    <p className="text-gray-700">
                      Details:{" "}
                      <span className="font-semibold">{pkg.details}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {gigsService.images?.length > 0 && (
            <div>
              <h3 className="font-semibold text-xl mb-3 text-gray-700">
                Gigs Service Images
              </h3>
              <div className="flex flex-wrap gap-4 justify-left">
                {gigsService.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="w-48 h-48 md:w-48 md:h-48 overflow-hidden rounded-xl shadow-lg transform transition hover:scale-105 hover:shadow-2xl"
                  >
                    <img
                      src={img}
                      alt={`gigsService-${idx}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

const InfoCard = ({ label, value }) => (
  <div className="bg-white p-4 rounded-xl shadow-md hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="font-semibold text-gray-800 mt-1">{value || "-"}</p>
  </div>
);

export default GigsServiceDetails;
