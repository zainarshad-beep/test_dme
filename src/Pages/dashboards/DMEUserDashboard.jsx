import React, { useState } from "react";
import { BASE_URL } from "../../config/config";
import { FaUserCircle } from "react-icons/fa";
import { BiBell } from "react-icons/bi";
import {
  CartesianGrid,
  Legend,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
} from "recharts";
import Loader from "../../Components/Loader";
import total_leads from "../../assets/Images/leads_icon.svg";
import total_revenue from "../../assets/Images/coin-dollar.svg";
import product_icon from "../../assets/Images/product_icon.svg";
import useGetDmeDashboard from "../../Services/useAddDmeDashboard";
import useGetAgencyDashboard from "../../Services/useAddAgencyDashboard";

// Dummy fallback data
const sampleData = [
  { date: "Jul 02", revenue: 400 },
  { date: "Jul 03", revenue: 1200 },
  { date: "Jul 04", revenue: 700 },
  { date: "Jul 05", revenue: 1800 },
  { date: "Jul 06", revenue: 2400 },
  { date: "Jul 07", revenue: 2100 },
  { date: "Jul 08", revenue: 3000 },
];

export function RevenueChart({ data = sampleData, title = "Weekly Revenue" }) {
  return (
    <div className="w-full h-full bg-white rounded-2xl shadow-lg p-6 relative">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(value) => `$${value.toLocaleString()}`}
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => `$${value.toLocaleString()}`}
            contentStyle={{ borderRadius: "8px", borderColor: "#e5e7eb" }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            wrapperStyle={{ paddingBottom: 10 }}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 5, strokeWidth: 2, fill: "white" }}
            activeDot={{ r: 7 }}
            fill="url(#colorRevenue)"
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const DMEUserDashboard = () => {
  const {
    data: dmeData,
    isLoading: loading,
    isError,
    error,
    refetch,
  } = useGetDmeDashboard();

  const [userDetail, setUserDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("data"));
    return storedDetail;
  });

  if (loading) return <Loader style="h-full" />;
  if (error)
    return <div className="p-6 text-red-500">Error loading dashboard.</div>;
  // Dummy stats
  const totalLeads = 850;
  const leadsChangePercent = 12.5;
  const totalDMEUsers = 430;
  const dmeUsersChangePercent = -8.3;
  const totalRevenue = 15200;
  const revenueChangePercent = 5.7;

  const {
    total_prescription_count,
    prescriptions_change_percent,
    total_product_count,
    products_change_percent,
  } = dmeData;

  return (
    <div className="min-h-screen bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        {/* <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              {userDetail.profile.photo ? (
                <img
                  className="w-10 h-10 rounded-full object-cover border border-gray-200"
                  src={`${BASE_URL}${userDetail.profile.photo}`}
                  alt="User"
                />
              ) : (
                <FaUserCircle className="w-10 h-10 text-gray-400" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">
                {`${userDetail?.profile?.first_name || ""} ${
                  userDetail?.profile?.last_name || ""
                }`.trim()}
              </span>
              <span className="text-xs text-gray-500">
                {userDetail.profile.email}
              </span>
            </div>
          </div>
          <div className="relative">
            <BiBell className="h-5 w-5 text-gray-700" />
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full" />
          </div>
        </div> */}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div
          className={`rounded-lg p-4 ${
            prescriptions_change_percent >= 0 ? "bg-blue-50" : "bg-purple-50"
          }`}
        >
          <span className="text-2xl font-bold">{total_prescription_count}</span>
          <div className="flex items-center gap-2 mt-1">
            <img src={total_leads} className="h-5 w-5" alt="Leads" />
            <span className="text-sm text-gray-600">Total Leads</span>
          </div>
          <span
            className={`text-xs ${
              prescriptions_change_percent >= 0
                ? "text-green-500"
                : "text-red-500"
            }`}
          >
            {prescriptions_change_percent >= 0 ? "↑" : "↓"}{" "}
            {Math.abs(Math.round(prescriptions_change_percent))}%{" "}
            {prescriptions_change_percent >= 0
              ? "increase from last week"
              : "decrease from last week"}
          </span>
        </div>
        {/* DME Agency */}
        <div
          className={`rounded-lg p-4 ${
            products_change_percent >= 0 ? "bg-blue-50" : "bg-purple-50"
          }`}
        >
          <span className="text-2xl font-bold">
            {total_product_count.toLocaleString()}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <img src={product_icon} className="h-5 w-5" alt="Products" />
            <span className="text-sm text-gray-600">Total Products</span>
          </div>
          <span
            className={`text-xs ${
              products_change_percent >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {products_change_percent >= 0 ? "↑" : "↓"}{" "}
            {Math.abs(Math.round(products_change_percent))}%{" "}
            {products_change_percent >= 0
              ? "increase from last week"
              : "decrease from last week"}
          </span>
        </div>

        {/* Total Revenue */}
        {/* <div className="rounded-lg p-4 bg-purple-50">
          <span className="text-2xl font-bold">
            ${totalRevenue.toLocaleString()}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <img src={total_revenue} className="h-5 w-5" alt="Revenue" />
            <span className="text-sm text-gray-600">Total Revenue</span>
          </div>
          <span className="text-xs text-red-500">
            {revenueChangePercent < 0
              ? `↓ ${Math.abs(
                  Math.round(revenueChangePercent)
                )}% decrease from last week`
              : `↑ ${Math.round(
                  revenueChangePercent
                )}% increase from last week`}
          </span>
        </div> */}
      </div>

      {/* Revenue Chart Section */}
      <div className="bg-white rounded-lg p-4 pt-32">
        <h2 className="text-lg font-semibold mb-1">Revenue </h2>
        <p className="text-sm text-gray-500 mb-4">
          Your app's revenue over time
        </p>
        <div className="w-full">
          <RevenueChart data={sampleData} />
        </div>
      </div>
    </div>
  );
};

export default DMEUserDashboard;
