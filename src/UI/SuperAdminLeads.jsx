import React from "react";
import { NavLink } from "react-router-dom";
import { BASE_URL } from "../config/config";

const LeadTableRow = ({
  lead,
  isSelectMode,
  view,
  selectedLeads,
  handleLeadSelect,
  handleAssignClick,
  detail,
}) => {
  return (
    <tr
      key={lead.id}
      className={`bg-white border-b hover:bg-gray-50 ${
        selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
      }`}
    >
      {isSelectMode && view !== "sold" && (
        <td className="w-4 p-4">
          <input
            type="checkbox"
            checked={selectedLeads?.includes(lead.id)}
            onChange={() => handleLeadSelect(lead.id)}
            className="w-4 h-4 text-blue-600"
          />
        </td>
      )}

      <td className="px-6 py-4">{lead.id}</td>

      <td className="px-6 py-4">
        <NavLink
          to={`/admin/leads/leaditem/${lead.id}`}
          className="font-medium text-blue-500 underline flex items-center gap-2"
        >
            <img
              src={
                detail.is_superadmin
                  ? `${lead?.product_image}`
                  : `${BASE_URL}${lead?.product?.product_image}`
              }
              alt={
                detail.is_superadmin
                  ? lead?.product_image || "No product image"
                  : lead?.product?.name || "No product image"
              }
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="block max-w-[220px] truncate whitespace-nowrap overflow-hidden">
              {detail.is_superadmin ? lead?.product_name : lead?.product?.name}
            </span>
        </NavLink>
      </td>

      <td className="px-6 py-4">
        {detail.is_superadmin
          ? lead?.product_category
          : lead?.product?.subcategory?.category?.name}
      </td>

      <td className="px-6 py-4">{lead?.product?.commission || "$0.5"}</td>

      <td className="px-6 py-4">
        {lead?.prescription_file ? (
          <a
            href={lead.prescription_file}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            View Prescription
          </a>
        ) : (
          <span className="text-gray-500">No Attachment</span>
        )}
      </td>

      {!detail.is_superadmin && (
        <td className="px-6 py-4">
          {view === "sold" ? (
            <span className="text-green-500 font-medium">Sold</span>
          ) : view === "assigned" ? (
            <NavLink to={`/admin/leads/leaditem/${lead.id}`}>
              <button className="font-medium text-gray-500">View</button>
            </NavLink>
          ) : (
            <button
              onClick={() => handleAssignClick(lead.id)}
              className="font-medium text-blue-600 hover:underline"
            >
              Assign
            </button>
          )}
        </td>
      )}
    </tr>
  );
};

export default LeadTableRow;
