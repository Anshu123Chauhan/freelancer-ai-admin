import React, { useEffect, useState } from "react";
import {
  FaUser,
  FaBox,
  FaRegCalendarAlt,
  FaCreditCard,
  FaFileInvoice,
  FaTruck,
  FaMapMarkerAlt,
} from "react-icons/fa";
import Layout from "../components/layout";
import BackHeader from "../components/backHeader";
import { DynamicLoader } from "../components/loader";
import { useParams } from "react-router-dom";
import axios from "axios";
import { apiurl } from "../config/config";
import { getCookie } from "../config/webStorage";
import { jsPDF } from "jspdf";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
  }),
};

const OrderDetails = () => {
  const { id } = useParams();
  const token = getCookie("zrotoken");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`${apiurl}/admin/order/${id}`, {
        headers: { Authorization: token, "Content-Type": "application/json" },
      });
      if (response.data.success && response.data.order.length > 0) {
        setOrder(response.data.order[0]);
      }
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const downloadInvoice = (order) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(18);
    doc.text("INVOICE", pageWidth / 2, 20, { align: "center" });

    doc.setFontSize(12);
    doc.text(`Order ID : ${order._id}`, 20, 35);
    doc.text(
      `Date : ${new Date(order.createdAt).toLocaleString("en-IN")}`,
      pageWidth - 20,
      35,
      { align: "right" }
    );

    doc.setFontSize(14);
    doc.text("Customer Details", 20, 50);
    doc.setFontSize(11);
    doc.text(`Name : ${order.customerId?.name}`, 20, 58);
    doc.text(`Email : ${order.customerId?.email}`, 20, 65);

    doc.setFontSize(14);
    doc.text("Gig / Service Details", 20, 80);
    doc.setFontSize(11);
    doc.text(`Title: ${order.gigId?.title}`, 20, 88);
    doc.text(`Price: ₹${order.totalPrice}`, 20, 95);
    doc.text(`Payment: ${order.paymentMethod}`, 20, 102);
    doc.text(`Status: ${order.status}`, 20, 109);

    doc.text("Thank you for using our service!", pageWidth / 2, 140, {
      align: "center",
    });

    doc.save(`Invoice_${order._id}.pdf`);
  };

  if (loading) return <DynamicLoader />;

  if (!order)
    return (
      <Layout>
        <BackHeader backButton={true} link="/orders" title="Back" />
        <p className="text-center mt-10 text-gray-500">No order found.</p>
      </Layout>
    );

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-6 px-4">
        <BackHeader backButton={true} link="/orders" title="Back" />

        <div className="mx-auto px-4 max-w-5xl space-y-6">
          {/* Header Section */}
          <motion.div
            className="bg-white shadow-xl rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between border border-gray-100"
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <div>
              <h1 className="text-3xl font-bold text-gray-800 truncate">
                Order ID: {order._id}
              </h1>
              <p className="text-gray-500 text-sm flex items-center gap-2 mt-1">
                <FaRegCalendarAlt />{" "}
                {new Date(order.createdAt).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })}
              </p>
              <span
                className={`inline-block mt-2 px-4 py-1 rounded-full text-xs font-semibold ${
                  order.status === "Pending"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {order.status}
              </span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => downloadInvoice(order)}
              className="mt-4 sm:mt-0 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg"
            >
              <FaFileInvoice /> Download Invoice
            </motion.button>
          </motion.div>

          {/* Customer & Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <motion.div
              className="bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all"
              variants={fadeUp}
              custom={2}
              initial="hidden"
              animate="visible"
            >
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <FaUser className="text-orange-500" /> Customer
              </h2>
              <p className="font-medium text-gray-800">
                {order.customerId?.name}
              </p>
              <p className="text-gray-500 text-sm">{order.customerId?.email}</p>
            </motion.div>

            <motion.div
              className="bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all"
              variants={fadeUp}
              custom={3}
              initial="hidden"
              animate="visible"
            >
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <FaCreditCard className="text-orange-500" /> Payment
              </h2>
              <p className="text-gray-500 text-sm">{order.paymentMethod}</p>
              <p className="text-gray-800 font-semibold mt-2">
                Total: ₹{order.totalPrice}
              </p>
            </motion.div>
          </div>

          {/* Gig / Service */}
          <motion.div
            className="bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all"
            variants={fadeUp}
            custom={4}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaBox className="text-orange-500" /> Gig / Service
            </h2>
            <p className="text-gray-800 font-medium">{order.gigId?.title}</p>
            {order.isHourly && (
              <p className="text-gray-500 text-sm mt-1">
                {order.totalHours} hrs × ₹{order.hourlyRate}/hr
              </p>
            )}
          </motion.div>

          {/* Shipping Address */}
          <motion.div
            className="bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all"
            variants={fadeUp}
            custom={5}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaMapMarkerAlt className="text-orange-500" /> Shipping Address
            </h2>
            <p className="text-gray-700">{order.shippingAddress?.street}</p>
            <p className="text-gray-500 text-sm">
              {order.shippingAddress?.city}, {order.shippingAddress?.state}
            </p>
            <p className="text-gray-500 text-sm">
              {order.shippingAddress?.pincode}, {order.shippingAddress?.country}
            </p>
          </motion.div>

          {/* Items Ordered */}
          <motion.div
            className="bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all"
            variants={fadeUp}
            custom={6}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaBox className="text-orange-500" /> Items Ordered
            </h2>
            <div className="divide-y">
              {order.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        item.productId?.images?.[0] ||
                        "https://via.placeholder.com/80"
                      }
                      alt={item.name}
                      className="w-28 h-28 rounded-md shadow-md object-cover border"
                    />
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-gray-500 text-sm">Qty: {item.qty}</p>
                      <p className="text-gray-500 text-sm">
                        Price: ₹{item.price}
                      </p>
                      <p className="text-gray-500 text-sm">
                        Description: {item.productId?.description || "N/A"}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-800 font-semibold">
                    ₹{item.price * item.qty}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Total Summary */}
          <motion.div
            className="bg-white p-5 rounded-xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all"
            variants={fadeUp}
            custom={7}
            initial="hidden"
            animate="visible"
          >
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-800">₹{order.subtotal || order.totalPrice}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Shipping</span>
              <span className="text-gray-800">₹{order.shippingCharges || 0}</span>
            </div>
            <div className="border-t pt-2 flex justify-between">
              <span className="font-semibold text-gray-800 text-lg">Total</span>
              <span className="font-bold text-orange-600 text-lg">
                ₹{order.totalPrice}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default OrderDetails;
