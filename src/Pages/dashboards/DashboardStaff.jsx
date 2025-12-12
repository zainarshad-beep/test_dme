import React from "react";
import { AiOutlineProduct } from "react-icons/ai";
import { BsBuildings } from "react-icons/bs";
import { HiOutlineCurrencyDollar, HiOutlineUsers } from "react-icons/hi2";
import { PiUsersThreeDuotone } from "react-icons/pi";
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

const DashboardStaff = () => {
  const Raw = [
    {
      Value: 1.2,
      Title: "Agency Marketers",
      Desc: "increase from last week",
      icon: <HiOutlineUsers className="text-xl" />,
    },
    {
      Value: 2.3,
      Title: "DME Agency",
      Desc: "decrease from last week",
      icon: <BsBuildings className="text-xl" />,
    },
    {
      Value: 22.16,
      Title: "Doctors",
      Desc: "increase from last week",
      icon: <PiUsersThreeDuotone className="text-xl" />,
    },
    {
      Value: 45.2,
      Title: "Total Revenue",
      Desc: "decrease from last week",
      icon: <HiOutlineCurrencyDollar className="text-xl" />,
    },
    {
      Value: 1.5,
      Title: "Total Products",
      Desc: "increase from last week",
      icon: <AiOutlineProduct className="text-xl" />,
    },
    {
      Value: 2.3,
      Title: "Total Leads",
      Desc: "decrease from last week",
      icon: <BsBuildings className="text-xl" />,
    },
  ];

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="font-semibold text-xl">Dashboard</div>
        <div className="flex items-center gap-2">
          <button>
            <p className="font-semibold">Mark Watson</p>
            <p className="text-xs">@mark.watson</p>
          </button>
        </div>
      </div>
      {/* Statistics Cards */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Raw.map((val, id) => (
          <div
            key={id}
            className="bg-[#E8F7FE] hover:bg-[#DADDFA] shadow-md rounded-lg p-4 border border-gray-200"
          >
            <div className="text-center">
              <div>
                <p className="text-2xl font-bold">{val.Value}K</p>
                <div className="flex justify-center items-center gap-2">
                  <p>{val.icon}</p>
                  <p className="font-semibold text-lg">{val.Title}</p>
                </div>
                <p className="text-sm text-gray-600">{val.Desc}</p>
              </div>
            </div>
          </div>
        ))}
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

export default DashboardStaff;
