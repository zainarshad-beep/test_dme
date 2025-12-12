import React, { useEffect, useState } from "react";
import { BiCategory } from "react-icons/bi";
import logo from "../assets/Images/logo.png";
import payments from "../assets/Images/money-send.svg";
import profile from "../assets/Images/profile-tick.svg";
import { IoSettingsOutline } from "react-icons/io5";
import { TbCategoryPlus } from "react-icons/tb";
import { RxHamburgerMenu } from "react-icons/rx";
import { BiStoreAlt } from "react-icons/bi";
import { FiUsers } from "react-icons/fi";
import {
  MdOutlineSpaceDashboard,
  MdProductionQuantityLimits,
} from "react-icons/md";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { LuBookOpen } from "react-icons/lu";
import toast from "react-hot-toast";
import { logoutUser } from "../Services/LogoutAPI";
import { RiAdminFill } from "react-icons/ri";
import { FaUserEdit } from "react-icons/fa";
import { FaUsers } from "react-icons/fa6";
import { MdOutlineDataSaverOn } from "react-icons/md";
import { HiUsers } from "react-icons/hi2";

const AgencySidebar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const [selected, setSelected] = useState("");
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  
  // Map nested routes to their parent menu items
  const routeMapping = {
    'update-product': 'products',
    'add-product': 'products',
    'add-new-category': 'categories',
    'updatecategory': 'categories',
    'add-new-subcategory': 'subcategories',
    'updatesubcat': 'subcategories',
    'add-dme-agency': 'dme-agency',
    'updatedmeuser': 'dme-agency',
    'update-agency-staffuser': 'agency-staff-user',
    'new-agency-staff-user': 'agency-staff-user',
    'addpaymentmethods': 'payment-history',
    'paymentmethods': 'payment-history',
    'leaditem': 'bulk-upload',
    'leaddetails': 'bulk-upload',
  };
  
  useEffect(() => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    let pathAfterAdmin = pathSegments[1] || "";
    
    // Check if current path matches any nested route
    for (const [nestedPath, parentPath] of Object.entries(routeMapping)) {
      if (pathAfterAdmin.startsWith(nestedPath)) {
        pathAfterAdmin = parentPath;
        break;
      }
    }
    
    setSelected(pathAfterAdmin);
  }, [location]);

  const menuItems = [
    { path: "", icon: <MdOutlineSpaceDashboard />, label: "Dashboard" },

    {
      path: "agency-leads",
      icon: <MdOutlineDataSaverOn />,
      label: "Leads",
    },
    {
      path: "bulk-upload",
      icon: <TbCategoryPlus />,
      label: "Bulk Uploads",
    },
    {
      path: "dme-agency",
      icon: <HiUsers />,
      label: "DME Agency",
    },
    { path: "categories", icon: <LuBookOpen />, label: "Categories" },
    {
      path: "subcategories",
      icon: <TbCategoryPlus />,
      label: "Subcategories",
    },
    {
      path: "products",
      icon: <MdProductionQuantityLimits />,
      label: "Products",
    },
    {
      path: "shop",
      icon: <BiStoreAlt />,
      label: "Shop",
    },

    {
      path: "agency-staff-user",
      icon: <img src={profile} />,
      label: "Staff Users",
    },
    {
      path: "payment-history",
      icon: <img src={payments} />,
      label: "Payment History",
    },
    // {
    //   path: "users",
    //   icon: <IoSettingsOutline />,
    //   label: "Setting",
    // },
  ];

  const handleClick = async () => {
    if (loggingOut) return; // prevent double click
    setLoggingOut(true);
    const detail = JSON.parse(localStorage.getItem("detail"));
    const token = detail?.token;

    try {
      if (token) {
        const resp = await logoutUser(token);
        if (resp?.status) {
          localStorage.clear();
          toast.success("Logged out successfully");
          navigate("/"); // ✅ Correct way to navigate
        } else {
          toast.error("Failed to log out");
        }
      }
    } catch (error) {
      toast.error("Logout failed. Please try again.");
    }
  };
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 md:hidden ${
          isSidebarOpen ? "block" : "hidden"
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-[100%] w-64 transform bg-blue-secondary transition-transform duration-300
        ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between  p-4">
            <Link to="/agency" className="text-2xl font-bold text-white">
              <img src={logo} alt="Logo" className="w-40" />
            </Link>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 overflow-y-auto pt-4">
            <ul className="space-y-1 px-2">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={`${item.path}`}
                    className={`flex items-center gap-3 rounded-lg px-4 py-3 text-white transition-colors
                      ${
                        selected === item.path
                          ? "bg-blue-500"
                          : "hover:bg-blue-700"
                      }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Settings/Logout */}
          <div className="p-4">
            <button
              onClick={handleClick}
              disabled={loggingOut}
              className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-white transition-colors ${
                loggingOut
                  ? "bg-gray-400 cursor-not-allowed"
                  : "hover:bg-blue-700 bg-blue-secondary"
              }`}
            >
              <IoSettingsOutline className="text-xl" />
              <span className="text-sm font-medium">
                {loggingOut ? "Logging out..." : "Log Out"}
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen md:ml-64">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="fixed right-4 top-4 z-40 rounded-lg bg-blue-800 p-2 text-white md:hidden"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </main>
    </div>
  );
};

export default AgencySidebar;
