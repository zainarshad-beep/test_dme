import { useState } from "react";
import { BiChevronDown, BiPackage, BiUserCheck } from "react-icons/bi";
import { FaUserShield } from "react-icons/fa";
import { CiDollar } from "react-icons/ci";
import useDashboard from "../Services/AdminDashboard/useDashboard";
import Loader from "../Components/Loader";
import total_leads from "../assets/Images/leads_icon.svg";
import total_dme from "../assets/Images/dme_user_icon.svg";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,Legend
} from "recharts";
import useChartData from "../Services/AdminDashboard/FetchChartData";

export default function Dashboard() {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const {
    data: AdminData,
    isLoading: loading,
    isError,
    error,
  } = useDashboard();

  if (loading) {
    return <Loader style="h-full" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex flex-col mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Welcome back!</p>
      </div>

      {/* Stats Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <StatCard
            value={AdminData?.agency_marketers?.total}
            icon={<FaUserShield className="h-5 w-5 text-blue-500" />}
            label="Agency Marketers"
            trendType="up"
            bgColor="bg-gradient-to-r from-blue-50 to-blue-100"
            borderColor="border-l-blue-500"
          />
          <StatCard
            value={AdminData?.dme_users?.total}
            icon={<img src={total_dme} className="h-5 w-5 text-purple-500" />}
            label="DME"
            trendType="down"
            bgColor="bg-gradient-to-r from-purple-50 to-purple-100"
            borderColor="border-l-purple-500"
          />
          <StatCard
            value={AdminData?.doctors?.total}
            icon={<BiUserCheck className="h-5 w-5 text-green-500" />}
            label="Clinic"
            trendType="up"
            bgColor="bg-gradient-to-r from-green-50 to-green-100"
            borderColor="border-l-green-500"
          />
          <StatCard
            value={AdminData?.total_products?.total}
            icon={<BiPackage className="h-5 w-5 text-amber-500" />}
            label="Total Products"
            trendType="up"
            bgColor="bg-gradient-to-r from-amber-50 to-amber-100"
            borderColor="border-l-amber-500"
          />
          <StatCard
            value={AdminData?.total_leads?.total}
            icon={<img src={total_leads} className="h-5 w-5 text-indigo-500" />}
            label="Total Sold Leads"
            trendType="down"
            bgColor="bg-gradient-to-r from-indigo-50 to-indigo-100"
            borderColor="border-l-indigo-500"
          />
          {detail?.is_superadmin && (
            <StatCard
              value={"$ 15,000"}
              icon={<CiDollar className="h-5 w-5 text-emerald-500" />}
              label="Total Revenue"
              trendType="down"
              bgColor="bg-gradient-to-r from-emerald-50 to-emerald-100"
              borderColor="border-l-emerald-500"
            />
          )}
        </div>
      )}

      {/* Analytics Chart Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">
            User Analytics
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Performance insights for Agency Marketers and DME Agencies
          </p>

          <div className="h-80 w-full">
            <RevenueChart />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ value, icon, label, trend, trendType, bgColor, borderColor }) {
  const trendColor = trendType === "up" ? "text-green-600" : "text-red-600";
  return (
    <div
      className={`${bgColor} rounded-xl p-5 shadow-sm border-l-4 ${borderColor} transition-all hover:shadow-md`}
    >
      <div className="flex flex-col">
        <span className="text-2xl font-bold text-gray-800">{value}</span>
        <div className="flex items-center gap-2 mt-2">
          <div className="p-2 bg-white rounded-lg shadow-sm">{icon}</div>
          <span className="text-sm font-medium text-gray-600">{label}</span>
        </div>
        <div className="flex items-center mt-3">
          <span className={`${trendColor} text-xs font-medium`}>{trend}</span>
        </div>
      </div>
    </div>
  );
}

export function RevenueChart() {
  const [activeFilter, setActiveFilter] = useState("7");
  const { data, isLoading, isError } = useChartData(activeFilter);

  const chartData = data?.results || [];
  const getTickFormatter = (days) => {
    if (days === "30") return (value, index) => (index % 5 === 0 ? value : "");
    if (days === "15") return (value, index) => (index % 2 === 0 ? value : "");
    
    return (value) => value;
  };

  if (isLoading) return <Loader style="h-60" />;
  if (isError) return <p className="text-center text-red-500">Failed to load chart data</p>;

  return (
    <div className="w-full h-full bg-white rounded-lg p-1">
      {/* Filter Dropdown */}
      <div className="flex justify-end mb-4">
        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value)}
          className="px-3 py-2 text-sm border rounded-lg bg-white text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="7">Last 7 Days</option>
          <option value="15">Last 15 Days</option>
          <option value="30">Last 30 Days</option>
        </select>
      </div>

      <ResponsiveContainer width="100%" height="90%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 30, left: 0, bottom: 10 }}
        >
          <defs>
            <linearGradient id="colorAgency" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="colorDme" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#6b7280", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={getTickFormatter(activeFilter)}
            interval={0}
          />
          <YAxis
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
              boxShadow:
                "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            }}
            labelStyle={{ color: "#374151", fontWeight: "600" }}
          />
          <Legend />

          <Area
            type="monotone"
            dataKey="agency_marketers"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#colorAgency)"
            name="Agency Marketers"
          />

          <Area
            type="monotone"
            dataKey="dme_agency"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#colorDme)"
            name="DME"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
