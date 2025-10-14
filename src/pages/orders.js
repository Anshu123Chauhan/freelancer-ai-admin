import React, { useState, useEffect } from "react";
import Layout, { Container } from "../components/layout";
import BackHeader from "../components/backHeader";
import Input from "../components/inputContainer";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { apiurl } from "../config/config";
import { DynamicLoader } from "../components/loader";
import { getCookie } from "../config/webStorage";
import Swal from "sweetalert2";
import { usePermission } from "../components/getPermission";
import { CiEdit } from "react-icons/ci";
import { AiOutlineEye } from "react-icons/ai";
import { MdDeleteForever } from "react-icons/md";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  const token = getCookie("zrotoken");
  const navigate = useNavigate();
  const { permission, userType } = usePermission();

  useEffect(() => {
    fetchOrders();
  }, []);

  // ✅ Fetch Orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${apiurl}/admin/order`, {
        headers: { Authorization: token, "Content-Type": "application/json" },
      });

      if (response.status === 200 && response.data?.success) {
        const data = response.data?.orders || [];
        setOrders(data);
        setAllOrders(data);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete Order
  const deleteOrder = (id) => {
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
        handleDeleteOrder(id);
      }
    });
  };

  const handleDeleteOrder = async (id) => {
    try {
      const response = await axios.delete(`${apiurl}/admin/order/${id}`, {
        headers: { Authorization: token, "Content-Type": "application/json" },
      });
      if (response.status === 200) {
        Swal.fire("Deleted!", "The order has been deleted.", "success");
        fetchOrders();
      }
    } catch (error) {
      console.error("Error deleting order:", error);
    }
  };

  // ✅ Search by Gig Title, Customer Name/Email, Payment Method
  const handleSearch = (value) => {
    const trimmed = value.trim().toLowerCase();
    setSearchInput(trimmed);

    if (!trimmed) {
      setOrders(allOrders);
      return;
    }

    const filtered = allOrders.filter((order) => {
      const gigTitle = order.gigId?.title?.toLowerCase() || "";
      const customerName = order.customerId?.name?.toLowerCase() || "";
      const customerEmail = order.customerId?.email?.toLowerCase() || "";
      const paymentMethod = order.paymentMethod?.toLowerCase() || "";

      return (
        gigTitle.includes(trimmed) ||
        customerName.includes(trimmed) ||
        customerEmail.includes(trimmed) ||
        paymentMethod.includes(trimmed)
      );
    });

    setOrders(filtered);
  };

  return (
    <Layout>
      <Container>
        {loading && (
          <DynamicLoader maintext="Please wait" subtext="Fetching Order Data" />
        )}

        <div className="flex flex-wrap justify-between w-full">
          <div className="flex flex-col py-2 px-2 w-full">
            <BackHeader
              title="Orders"
              rightSide={
                <div className="flex gap-3 w-[450px]">
                  <Input.search
                    placeholder="Search by gig title, customer or payment method"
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
                      "Gig Title",
                      "Customer",
                      "Hourly Rate",
                      "Total Hours",
                      "Total Price (₹)",
                      "Payment Method",
                      "Created At",
                      "Action",
                    ].map((header, index) => (
                      <th key={index} className="px-4 py-3 whitespace-nowrap">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="text-sm text-gray-700">
                  {orders.length === 0 && (
                    <tr>
                      <td
                        colSpan="10"
                        className="text-center py-6 text-gray-400 text-base"
                      >
                        No orders found
                      </td>
                    </tr>
                  )}

                  {orders.map((order, index) => (
                    <tr
                      key={order._id}
                      className="border-t hover:bg-gray-50 transition-all duration-300"
                    >
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 truncate max-w-[200px]">
                        {order.gigId?.title || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {order.customerId?.name || "-"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {order.customerId?.email || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        ₹{order.hourlyRate ?? 0}
                      </td>
                      <td className="px-4 py-3">{order.totalHours ?? 0}</td>
                      <td className="px-4 py-3 font-semibold">
                        ₹{order.totalPrice ?? 0}
                      </td>
                      <td className="px-4 py-3">{order.paymentMethod}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                          <span className="text-gray-500 text-xs">
                            {new Date(order.createdAt).toLocaleTimeString(
                              "en-IN",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              }
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <AiOutlineEye
                            className="rounded-md text-blue-400 cursor-pointer hover:bg-blue-400 hover:text-white bg-blue-50 border border-blue-200 text-2xl p-1 transition"
                            onClick={() =>
                              navigate(`/order-details/${order._id}`)
                            }
                          />
                          <CiEdit
                            className="rounded-md text-green-400 cursor-pointer hover:bg-green-400 hover:text-white bg-green-50 border border-green-200 text-2xl p-1 transition"
                            onClick={() => navigate(`/editorder/${order._id}`)}
                          />
                          <MdDeleteForever
                            className="rounded-md text-red-400 cursor-pointer hover:bg-red-400 hover:text-white bg-red-50 border border-red-200 text-2xl p-1 transition"
                            onClick={() => deleteOrder(order._id)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Container>
    </Layout>
  );
};

export default Orders;
