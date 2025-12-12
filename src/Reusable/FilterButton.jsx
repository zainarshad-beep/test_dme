import React, { useState, useRef, useEffect } from "react";
import { LuSlidersHorizontal } from "react-icons/lu";

const FilterDropdown = () => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 border rounded-full text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
      >
        <LuSlidersHorizontal className="w-4 h-4" />
        Filter
      </button>

      {open && (
        <div className="absolute mt-2 right-0 w-56 bg-white border rounded-md shadow-lg z-10">
          <div className="p-4 space-y-2">
            <div>
              <label className="block text-sm text-gray-700">Category</label>
              <select className="w-full mt-1 p-2 border rounded-md">
                <option>All</option>
                <option>Admin Leads</option>
                <option>DME Leads</option>
              </select>
            </div>

            <button
              className="w-full bg-blue-600 text-white mt-3 py-2 rounded-md text-sm hover:bg-blue-700 transition"
              onClick={() => setOpen(false)}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;
