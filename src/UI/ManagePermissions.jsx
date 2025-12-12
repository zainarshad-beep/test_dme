import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import useGetUserPermissions from "../Services/useGetUserPermissions";
import { toast } from "react-hot-toast";
import userAssignPermissions from "../Services/useAssignPermissions";

const allPermissions = [
  // { key: "Dashboard", label: "Dashboard" },
  { key: "Doctors", label: "Doctors" },
  { key: "Categories", label: "Categories" },
  { key: "SubCategories", label: "Subcategories" },
  { key: "Products", label: "Products" },
  { key: "Leads", label: "Leads" },
  { key: "AgencyMarketers", label: "Agency Marketers" },
  { key: "DMEAgency", label: "DME Agency" },
  { key: "Fee_Setting", label: "Fee Setting" },
];

const ManagePermissions = () => {
  const { id } = useParams();
  const {
    data: userPermissions = [],
    isLoading,
    isError,
  } = useGetUserPermissions(id);
  const [permissionStates, setPermissionStates] = useState({});

  const { assignPermissions, isLoading: assigning } = userAssignPermissions();

  const handleSave = (permKey) => {
    const updatedStates = {
      ...permissionStates,
      [permKey]: !permissionStates[permKey],
    };

    setPermissionStates(updatedStates);

    const permissionsArray = [
      ...Object.entries(updatedStates).map(([permission, is_allowed]) => ({
        permission,
        is_allowed,
      })),
      { permission: "Dashboard", is_allowed: true },
    ];

    const payload = {
      user: parseInt(id),
      permissions: permissionsArray,
    };
    assignPermissions({
      payload,
    });
  };

  useEffect(() => {
    if (!userPermissions) return;

    const allowedPermissions = {};
    allPermissions.forEach(({ key }) => {
      const match = userPermissions.find((p) => p.permission === key);
      allowedPermissions[key] = match?.is_allowed || false;
    });

    setPermissionStates(allowedPermissions);
  }, [userPermissions]);

  const handleToggle = (perm) => {
    setPermissionStates((prev) => ({
      ...prev,
      [perm]: !prev[perm],
    }));
  };

  return (
    <div className="min-h-screen bg-white px-6 py-4">
      <h2 className="text-xl font-semibold mt-8 mb-4">Manage Permissions</h2>
      {!isLoading && userPermissions.length === 0 && (
        <p className="text-sm text-gray-500 col-span-full">
          No permissions assigned to this admin.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
        {allPermissions.map(({ key, label }, index) => (
          <div
            key={index}
            className="border border-[#89898933] rounded-xl p-4 flex justify-between items-center"
          >
            <div className="text-sm text-gray-500 flex flex-col gap-1">
              <span className="block text-xs text-[#898989]">Action</span>
              <span className="font-semibold text-[#111217]">{label}</span>
            </div>
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={!!permissionStates[key]}
                onChange={() => handleSave(key)}
                className="sr-only"
              />
              <div
                className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                  permissionStates[key] ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-[2px] left-[2px] bg-white w-5 h-5 rounded-full shadow transform transition-transform duration-300 ${
                    permissionStates[key] ? "translate-x-5" : ""
                  }`}
                ></div>
              </div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManagePermissions;
