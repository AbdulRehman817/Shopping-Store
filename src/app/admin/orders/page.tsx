"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/app/components/AdminLayout";

interface OrderItem {
  _id: string;
  quantity: number;
  productId: {
    _id: string;
    name: string;
  };
}

interface Order {
  _id: string;
  items: OrderItem[];
  shippingInfo: {
    fullName: string;
    phoneNumber: number;
    address: string;
  };
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(
        "https://shopping-store-backend.vercel.app/v1/admin/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrders([]);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    const token = localStorage.getItem("token");
    await fetch(
      `https://shopping-store-backend.vercel.app/v1/admin/orders/${orderId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );
    fetchOrders();
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <AdminLayout>
      <section className="mt-10 px-4 md:px-8 text-gray-300">
        <h1 className="text-3xl font-bold mb-6 border-b border-gray-700 pb-3">
          🛒 All Orders
        </h1>

        <div className="overflow-x-auto rounded-lg shadow border border-gray-800 bg-[#0F172A]">
          <table className="w-full min-w-[1000px] text-sm text-left">
            <thead className="bg-[#1E293B] text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-gray-700 hover:bg-[#1C2739] transition"
                  >
                    <td className="px-4 py-3 font-medium">
                      {order.shippingInfo?.fullName}
                    </td>
                    <td className="px-4 py-3">
                      {order.shippingInfo?.phoneNumber}
                    </td>
                    <td className="px-4 py-3">{order.shippingInfo?.address}</td>
                    <td className="px-4 py-3 text-green-400">
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold
                          ${
                            order.status === "pending"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : order.status === "processing"
                              ? "bg-blue-500/20 text-blue-400"
                              : order.status === "shipped"
                              ? "bg-purple-500/20 text-purple-400"
                              : "bg-green-500/20 text-green-400"
                          }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ul className="space-y-1">
                        {order.items.map((item) => (
                          <li
                            key={item._id}
                            className="text-sm text-gray-300 leading-tight"
                          >
                            • {item.productId?.name} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateStatus(order._id, e.target.value)
                        }
                        className="w-full bg-[#0F172A] border border-gray-600 text-yellow-400 text-sm rounded px-2 py-1 focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-gray-400"
                  >
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}
