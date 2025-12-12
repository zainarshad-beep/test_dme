import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, Outlet, Navigate } from "react-router-dom";
import { BiCategory } from "react-icons/bi";
import {
  MdOutlineSpaceDashboard,
  MdProductionQuantityLimits,
} from "react-icons/md";
import { TbCategoryPlus } from "react-icons/tb";
import { PiUsersThreeFill } from "react-icons/pi";
import { FaUserShield } from "react-icons/fa";
import { HiUsers } from "react-icons/hi2";
import { IoSettingsOutline } from "react-icons/io5";
import logo from "../assets/Images/logo.png";
import { FaUserDoctor } from "react-icons/fa6";
import { LuBookOpen } from "react-icons/lu";
import { BASE_URL } from "../config/config";
import { logoutUser } from "../Services/LogoutAPI";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { RiAdminFill } from "react-icons/ri";
import { FaUserEdit } from "react-icons/fa";
import { FaUsers } from "react-icons/fa6";
import { MdOutlineDataSaverOn } from "react-icons/md";
const rawMenuItems = [
  {
    key: "Dashboard",
    path: "",
    icon: <MdOutlineSpaceDashboard />,
    label: "Dashboard",
  },
  { key: "Doctors", path: "doctors", icon: <FaUserDoctor />, label: "Practices / Clinic" },
  { key: "Admin", path: "admin", icon: <RiAdminFill />, label: "Admin" },
  {
    key: "Categories",
    path: "categories",
    icon: <LuBookOpen />,
    label: "Categories",
  },
  {
    key: "SubCategories",
    path: "subcategories",
    icon: <TbCategoryPlus />,
    label: "Subcategories",
  },
  {
    key: "Products",
    path: "products",
    icon: <MdProductionQuantityLimits />,
    label: "Products",
  },
  { key: "Leads", path: "leads", icon: <MdOutlineDataSaverOn />, label: "Leads" },
  {
    key: "AgencyMarketers",
    path: "agency-marketer",
    icon: <FaUserShield />,
    label: "Agency Marketers",
  },
  {
    key: "DMEAgency",
    path: "dme-agency",
    icon: <HiUsers />,
    label: "DME",
  },
  { key: "UserList", path: "user-list", icon: <FaUsers />, label: "User List" },
  {
    key: "Permissions",
    path: "permissions",
    icon: <FaUserEdit />,
    label: "Permissions",
  },
  {
    key: "Fee_Setting",
    path: "fee-management",
    icon: <FaUserEdit />,
    label: "Commission & Fee Management",
  },
];

// const rawMenuItems2 = [
//   {
//     key: "Fee_Settings",
//     path: "fee-setting",
//     icon: <FaUserEdit />,
//     label: "Fee Settings",
//   },
// ]

const AdminLayout = ({ setIsSidebarOpen, isSidebarOpen }) => {
  // const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const [selected, setSelected] = useState("");
  const detail = useMemo(() => JSON.parse(localStorage.getItem("detail")), []);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const [allowedPermissions, setAllowedPermissions] = useState([]);

  // Map nested routes to their parent menu items
  const routeMapping = {
    'add-new-doctor': 'doctors',
    'update-doctor': 'doctors',
    'edit-admin': 'admin',
    'add-admin': 'admin',
    'add-new-category': 'categories',
    'update-category': 'categories',
    'add-new-subcategory': 'subcategories',
    'update-subcategory': 'subcategories',
    'add-product': 'products',
    'update-product': 'products',
    'new-dme-agency': 'dme-agency',
    'update-dme-agency': 'dme-agency',
    'add-new-agency': 'agency-marketer',
    'update-agency-marketer': 'agency-marketer',
    'agenciesdetail': 'agency-marketer',
    'agencydetail': 'agency-marketer',
    'manage-permissions': 'permissions',
    'leaditem': 'leads',
  };

  // Extract the selected path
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

  useEffect(() => {
    if (!detail?.is_admin && !detail?.is_superadmin) return;

    const fetchPermissions = async () => {
      try {
        if (detail?.is_admin) {
          const token = localStorage.getItem("token");
          const response = await fetch(
            `${BASE_URL}get-permissions/${detail.id}/`,
            {
              headers: {
                Authorization: `Token ${token}`,
              },
            }
          );

          const data = await response.json();

          if (response.ok && Array.isArray(data.permissions)) {
            const allowed = data.permissions
              .filter((p) => p.is_allowed)
              .map((p) => p.permission);

            localStorage.setItem("permissions", JSON.stringify(allowed));
            setAllowedPermissions(allowed);
          } else {
            toast.error(data?.message || "Failed to load permissions.");
            setAllowedPermissions([]);
          }
        } else if (detail?.is_superadmin) {
          // Superadmin gets everything
          setAllowedPermissions(rawMenuItems.map((item) => item.key));
        }
      } catch (error) {
        toast.error("Something went wrong while fetching permissions.");
      }
    };

    fetchPermissions();
  }, [detail]);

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

  // Filter menu items by allowed permissions
  const menuItems =
    detail?.is_superadmin || allowedPermissions.length > 0
      ? rawMenuItems.filter(
        (item) =>
          detail?.is_superadmin || allowedPermissions.includes(item.key)
      )
      : rawMenuItems.filter((item) => item.key === "Dashboard");

  return (
    <>
      {/* Sidebar Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black/40 z-40 md:hidden ${isSidebarOpen ? "block" : "hidden"
          }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen bg-[#091e42] text-white 
        w-64 transition-transform duration-300
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between p-4">
            <Link to={`/${detail?.is_admin ? "admin" : "superadmin"}`}>
              <img src={logo} alt="Logo" className="w-40" />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto pt-4">
            <ul className="space-y-1 px-2">
              {menuItems.map((item) => (
                <li key={item.path} >
                  <Link
                    to={`/${detail?.is_admin ? "admin" : "superadmin"}/${item.path}`}
                    className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${selected === item.path ? "bg-blue-500" : "hover:bg-blue-700"
                      }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="p-4">
            <button
              onClick={handleClick}
              disabled={loggingOut}
              className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-white 
                ${loggingOut ? "bg-gray-400" : "hover:bg-blue-700 bg-blue-secondary"}
              `}
            >
              <IoSettingsOutline className="text-xl" />
              <span>{loggingOut ? "Logging out..." : "Log Out"}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminLayout;
