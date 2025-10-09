import React, { useState, useEffect } from "react";
import Layout, { Container } from "../components/layout";
import BackHeader from "../components/backHeader";
import Input from "../components/inputContainer";
import Card from "../components/card";
import { useUser } from "../config/userProvider";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { apiurl } from "../config/config";
import { DynamicLoader } from "../components/loader";
import { AiOutlineEye } from "react-icons/ai";
import { MdDeleteForever } from "react-icons/md";
import { CiEdit } from "react-icons/ci";
import { useStepContext } from "@mui/material";
import { getCookie } from "../config/webStorage";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { usePermission } from "../components/getPermission";
import ActionButton from "../components/actionBtn";

const GigsServices = () => {
  const [gigsServiceData, setGigsServiceData] = useState([]);

  const [allAdmin, setAllAdmin] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editToggle, setEditToggle] = useState(false);
  const [editId, setEditId] = useState(null);
  const [newFilter, setNewFilter] = useState({
    name: "",
    status: "Active",
  });
  const [loading, setloading] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const token = getCookie("zrotoken");
  const navigate = useNavigate();
  const { permission, userType } = usePermission();

  useEffect(() => {
    fetchGigsService();
  }, []);

  const fetchGigsService = async () => {
    setloading(true);
    try {
      const response = await axios.get(`${apiurl}/admin/gigs`, {
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
      });
      console.log(response);
      if (response.status === 200) {
        setGigsServiceData(response?.data?.gigs);
        setAllAdmin(response?.data?.gigs);
      }
    } catch (error) {
      console.error("Error fetching filters:", error);
    } finally {
      setloading(false);
    }
  };

  const deleteGigsService = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won’t be able to revert this action!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        console.log("Deleting admin with id:", id);
        handleDeleteGigsService(id);
        Swal.fire("Deleted!", "The Gigs Service has been deleted.", "success");
      }
    });
  };

  const handleDeleteGigsService = async (id) => {
    try {
      const response = await axios.delete(`${apiurl}/admin/gigs/${id}`, {
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
      });

      const data = await response.data;

      if (response.status === 200) {
        toast.success("Deleted Successfully");
        fetchGigsService();
      }
    } catch (error) {
      console.error("Error updating filter:", error);
    }
  };

 const handleSearch = (value) => {
  const trimmedValue = value.trim();
  setSearchInput(trimmedValue);
  if (!trimmedValue) {
    setGigsServiceData(allAdmin); 
    return;
  }
  console.log("Searching for:", trimmedValue);
  const updatedFilter = allAdmin.filter((item) =>
    item?.title?.toLowerCase().includes(trimmedValue.toLowerCase()) ||
    item?.sellerId?.businessName?.toLowerCase().includes(trimmedValue.toLowerCase()) ||
    item?.tags?.some(tag => tag.toLowerCase().includes(trimmedValue.toLowerCase()))
  );
  setGigsServiceData(updatedFilter);
};


  return (
    <Layout>
      <Container>
        {loading == true ? (
          <DynamicLoader maintext="wait" subtext="Fetching Gigs Service Data" />
        ) : null}
        <div className="flex flex-wrap justify-between w-full">
          <div className="flex flex-col  py-2 px-2 w-full">
            <BackHeader
              title="Gigs Services"
              rightSide={
                <div className="flex gap-3 w-[500px]">
                  <button
                    className="bg-[#000] hover:bg-[#e7c984] hover:text-[#000]  text-[#fff] w-[150px] p-2 rounded-md whitespace-nowrap"
                    onClick={() => navigate("/addGigsService")}
                  >
                    Add Gigs Service
                  </button>

                  <Input.search
                    placeholder="Search Gigs Service"
                    value={searchInput}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
              }
            />
            <div className="relative shadow-md sm:rounded-lg mt-5 overflow-auto h-[75vh]">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0 z-20">
                  <tr>
                    {[
                      "SN.",
                      "Image",
                      "Title",
                      "Seller",
                      "Tags",
                      "Price",
                      "Hourly Rate",
                      "Status",
                      "Action",
                    ].map((item, index) => (
                      <th
                        key={index}
                        scope="col"
                        className="px-6 py-3 text-center whitespace-nowrap"
                      >
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="text-sm text-gray-700">
                  {gigsServiceData?.map((gigsService, index) => {
                    const firstImage =
                      gigsService?.images?.length > 0
                        ? gigsService.images[0]
                        : "https://via.placeholder.com/100?text=No+Image";

                    const sellerName =
                      gigsService?.sellerId?.businessName || "N/A";
                    const tags =
                      gigsService?.tags?.length > 0
                        ? gigsService.tags.join(", ")
                        : "N/A";
                    const basePrice =
                      gigsService?.packages?.[0]?.price || "N/A";
                    const hourlyRate = gigsService?.isHourly
                      ? `${gigsService?.hourlyRate} /hr`
                      : "N/A";

                    return (
                      <tr
                        key={gigsService?._id}
                        className="border-t relative overflow-hidden group hover:bg-gray-50 transition-all duration-300"
                      >
                        <td className="px-6 py-3">{index + 1}</td>

                        <td className="px-6 py-3">
                          <img
                            src={firstImage}
                            alt={gigsService?.title || "Gig Image"}
                            className="w-20 h-20 object-cover rounded-md border"
                          />
                        </td>

                        <td className="px-6 py-3 capitalize">
                          {gigsService?.title}
                        </td>

                        <td className="px-6 py-3">{sellerName}</td>

                        <td
                          className="px-6 py-3 max-w-[200px] truncate"
                          title={tags}
                        >
                          {tags}
                        </td>

                        <td className="px-6 py-3">{basePrice}</td>

                        <td className="px-6 py-3">{hourlyRate}</td>

                        <td className="px-6 py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              gigsService?.status === "Active"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {gigsService?.status}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span className="flex gap-1 cursor-pointer">
                            <ActionButton
                              item={gigsService}
                              tabName="Product"
                              permission={permission}
                              userType={userType}
                              onView={() =>
                                navigate(
                                  `/gigsService-details/${gigsService?._id}`
                                )
                              }
                              onEdit={() =>
                                navigate(
                                  `/editgigs-Service/${gigsService?._id}`
                                )
                              }
                              onDelete={()=>deleteGigsService(gigsService?._id)}
                            />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Container>
    </Layout>
  );
};

export default GigsServices;
