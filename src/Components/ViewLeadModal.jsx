import React from "react";

const renderValue = (val) => {
  if (val === null || val === undefined) return "-";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") return String(val);
  try {
    return JSON.stringify(val, (k, v) => {
      if (v && typeof v === "object") return v;
      return v;
    }, 2);
  } catch (e) {
    return String(val);
  }
};

const ViewLeadModal = ({ isOpen, onClose, lead }) => {
  if (!isOpen || !lead) return null;

  const preferredKeys = [
    "id",
    "product_name",
    "product",
    "product_category",
    "price",
    "commission",
    "prescription_file",
    "created_by",
    "dmes",
    "admin",
  ];

  const entries = [];
  preferredKeys.forEach((k) => {
    if (lead[k] !== undefined) entries.push([k, lead[k]]);
  });

  Object.keys(lead).forEach((k) => {
    if (!entries.find((e) => e[0] === k)) entries.push([k, lead[k]]);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black opacity-50" onClick={onClose}></div>
      <div className="bg-white rounded-lg shadow-lg z-60 w-full max-w-2xl p-6 overflow-auto max-h-[80vh]">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold">Lead Details</h3>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-sm text-gray-800">
          {entries.map(([key, value]) => (
            <div key={key} className="flex gap-3">
              <div className="w-36 text-gray-500 capitalize">{key.replace(/_/g, " ")}</div>
              <div className="flex-1 whitespace-pre-wrap break-words">{renderValue(value)}</div>
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewLeadModal;
