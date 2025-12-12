import { useEffect, useState, useRef } from "react";
import AssignModal from "../UI/AssignModal";
import { CiSearch } from "react-icons/ci";
import { NavLink } from "react-router-dom";
import { IoAddCircleOutline } from "react-icons/io5";
import { FiEdit } from "react-icons/fi";
import useGetAllDMEUsers from "../Services/useGetAllDME";
import { useGetAllLEADSAGENCY } from "../Services/useGETLEADSBYAGENCY";
import useAssignLeadsToDME from "../Services/useAssignLeadsToDME";
import useUpdatePrescription from "../Services/useUpdatePrescription";
import Loader from "../Components/Loader";
import toast from "react-hot-toast";
import { BASE_URL } from "../config/config";
import Navbar from "../Components/Navbar";
import { saveAs } from "file-saver";
import PageCounter from "../Components/PageCounter";
import DynamicPagination from "../Components/DynamicPagination";
import ReassignedModal from "../Components/ReassignedModal";
import { FiFilter, FiX } from "react-icons/fi";
import useMakeOpenLead from "../Services/useOpenLead";

const ITEMS_PER_PAGE = 10;

// Edit Commission Modal Component
const EditCommissionModal = ({
  isOpen,
  onClose,
  lead,
  onUpdate,
  isLoading,
}) => {
  const [commission, setCommission] = useState(lead?.commission || "");

  useEffect(() => {
    if (lead) {
      setCommission(lead.commission || "");
    }
  }, [lead]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (commission === "" || commission === lead.commission) {
      onClose();
      return;
    }
    onUpdate(lead.id, commission);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Edit Lead Commission</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lead Commission
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter commission amount"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Leads = () => {
  const [detail, setDetail] = useState(() =>
    JSON.parse(localStorage.getItem("detail"))
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedLeadForEdit, setSelectedLeadForEdit] = useState(null);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [selectedDMES, setSelectedDMES] = useState();
  const [searchTerm, setSearchTerm] = useState("");
  const [view, setView] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [assignmentHistory, setAssignmentHistory] = useState({});
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [selectedUserTypes, setSelectedUserTypes] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);

  const { mutate: assignLeads } = useAssignLeadsToDME();
  const { mutate: updatePrescription, isLoading: isUpdatingCommission } =
    useUpdatePrescription();
  const { leads, isLoading, isError, refetch } = useGetAllLEADSAGENCY(view);
  const { dmeUsers } = useGetAllDMEUsers();
  const { mutate: makeOpenLead, isLoading: isUnassigning } = useMakeOpenLead();

  // Create ref for the filter dropdown
  const filterDropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target)
      ) {
        setShowFilterDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Extract available categories from leads
  useEffect(() => {
    if (leads?.data) {
      const categories = new Set();
      leads.data.forEach((lead) => {
        const category = detail.is_superadmin
          ? lead?.product_category
          : lead?.product?.subcategory?.category?.name;
        if (category) {
          categories.add(category);
        }
      });
      setAvailableCategories(Array.from(categories).sort());
    }
  }, [leads, detail.is_superadmin]);

  // Toggle user type filter
  const toggleUserType = (type) => {
    setSelectedUserTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleCategory = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedUserTypes([]);
    setSelectedCategories([]);
    setSearchTerm("");
    setCurrentPage(1);
  };

  // Get assignment history for a lead
  const getAssignmentHistory = (leadId) => {
    return assignmentHistory[leadId] || [];
  };

  // Consistent mapping between backend type and filter/display labels
  const mapUserType = (type) => {
    switch (type) {
      case "admin":
        return "Clinic";
      case "agency_marketer":
        return "Agency Marketer";
      default:
        return "Unknown";
    }
  };

  // Apply all filters and sort by ID (descending)
  const filteredLeads = leads?.data
    ?.filter((lead) => {
      const searchValue = searchTerm.toLowerCase();

      const matchesSearch =
        lead?.first_name?.toLowerCase()?.includes(searchValue) ||
        lead?.last_name?.toLowerCase()?.includes(searchValue) ||
        lead?.product_category?.toLowerCase()?.includes(searchValue) ||
        lead?.diagnosis?.toLowerCase()?.includes(searchValue) ||
        lead?.id?.toString()?.includes(searchValue) ||
        (detail.is_superadmin
          ? lead?.product_name?.toLowerCase()?.includes(searchValue)
          : lead?.product?.name?.toLowerCase()?.includes(searchValue));

      // ✅ User Type check
      const userType = mapUserType(lead?.created_by?.type);
      const matchesUserType =
        selectedUserTypes.length === 0 || selectedUserTypes.includes(userType);

      // ✅ Category check
      const category = detail.is_superadmin
        ? lead?.product_category
        : lead?.product?.subcategory?.category?.name;

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(category);

      return matchesSearch && matchesUserType && matchesCategory;
    })
    ?.sort((a, b) => b.id - a.id); // Sort by ID descending

  const viewFilteredLeads = filteredLeads?.filter((lead) => {
    if (view === "sold") {
      return lead?.dmes?.length > 0 && detail?.id === lead.dmes[0]?.admin;
    }
    return true;
  });

  const totalPages = Math.ceil(viewFilteredLeads?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = viewFilteredLeads?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleAssignClick = (lead_data, id) => {
    setIsModalOpen(true);
    setSelectedDMES(lead_data?.dmes);
    setSelectedLeads([id]);
  };

  const handleEditClick = (lead) => {
    setSelectedLeadForEdit(lead);
    setIsEditModalOpen(true);
  };

  const handleUpdateCommission = (leadId, newCommission) => {
    const formData = new FormData();
    formData.append("commission", parseFloat(newCommission));

    updatePrescription(
      {
        id: leadId,
        formData: formData,
      },
      {
        onSuccess: () => {
          // toast.success("Commission updated successfully");
          refetch();
          setIsEditModalOpen(false);
          setSelectedLeadForEdit(null);
        },
        onError: (error) => {
          toast.error(
            error.response?.data?.message || "Failed to update commission"
          );
          console.error("Error updating commission:", error);
        },
      }
    );
  };

  const handleMultipleSelect = () => {
    setIsSelectMode((prev) => !prev);
    setSelectedLeads([]);
  };

  const handleLeadSelect = (id) => {
    setSelectedLeads((prev) =>
      prev.includes(id) ? prev.filter((leadId) => leadId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const allSelected = paginatedCategories?.every((lead) =>
      selectedLeads?.includes(lead.id)
    );
    if (allSelected) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(paginatedCategories?.map((lead) => lead.id));
    }
  };

  const handleAssignSelectedLeads = () => {
    if (selectedLeads?.length > 0) {
      setIsModalOpen(true);
    }
  };

  const handleReassignSelectedLeads = () => {
    if (selectedLeads?.length > 0) {
      setIsModalOpen(true);
    }
  };

  const handleOpen = (leadId) => {
    makeOpenLead(leadId, {
      onSuccess: () => {
        toast.success(
          "Lead has been unassigned and moved back to open market."
        );
        refetch(); // refresh leads table
        setIsSelectMode(false);
        setSelectedLeads([]);
        setIsModalOpen(false);
      },
      onError: () => {
        toast.error("Failed to unassign lead.");
      },
    });
  };

  const handleSubmitAssignment = (selectedDMEIds) => {
    const detail = JSON.parse(localStorage.getItem("detail"));
    if (!detail?.id) {
      toast.error("User details not found");
      return;
    }

    // Update assignment history
    const newAssignmentHistory = { ...assignmentHistory };
    selectedLeads.forEach((leadId) => {
      if (!newAssignmentHistory[leadId]) {
        newAssignmentHistory[leadId] = [];
      }

      // Add current DME to history if it exists
      const currentDME = getAssignedDME(leadId);
      if (
        currentDME &&
        !newAssignmentHistory[leadId].some((dme) => dme.id === currentDME.id)
      ) {
        newAssignmentHistory[leadId].push(currentDME);
      }
    });

    setAssignmentHistory(newAssignmentHistory);

    const payload = {
      dfc_user_id: null,
      admin_id: detail?.id,
      assignments: selectedDMEIds?.map((dmeId) => ({
        dme_user_id: dmeId,
        prescription_ids: selectedLeads,
      })),
    };

    assignLeads(payload, {
      onSuccess: () => {
        refetch();
        toast.success("Prescriptions assigned successfully.");
        setIsSelectMode(false);
        setSelectedLeads([]);
        setIsModalOpen(false);
      },
      onError: (err) => {
        toast.error("Failed to assign prescriptions.");
      },
    });
  };

  // Get currently assigned DME for a lead
  const getAssignedDME = (leadId) => {
    const lead = leads?.data?.find((l) => l.id === leadId);
    return lead?.dme_user || null;
  };

  // Get DME who purchased the lead
  const getPurchasedByDME = (lead) => {
    if (lead?.dmes && lead?.dmes?.length > 0) {
      const dme = lead?.dmes[0];
      return `${dme?.first_name} ${dme?.last_name}`;
    }
    return "N/A";
  };

  // Get lead fee - assuming it's stored in lead_fee or product.lead_fee
  const getLeadFee = (lead) => {
    return lead?.price;
  };

  // Get commission - assuming it's stored in commission or product.commission
  const getCommission = (lead) => {
    return lead?.commission;
  };

  // ✅ Download CSV function (All Leads, not just 10)
  const handleDownloadLeads = () => {
    if (!filteredLeads || filteredLeads.length === 0) {
      toast.error("No leads to download");
      return;
    }

    const headers =
      view === "sold"
        ? "ID,Lead Name,Category,Lead Fee,Commission,Purchased By,Created_by\n"
        : "ID,Lead Name,Category,Lead Fee,Commission,Created_by\n";

    const csvContent = filteredLeads.reduce((acc, lead) => {
      const createdBy = lead?.admin
        ? "Doctor"
        : lead?.dfc
          ? "Agency Marketer"
          : "N/A";

      const purchasedBy = view === "sold" ? getPurchasedByDME(lead) : "N/A";

      const leadName = detail.is_superadmin
        ? lead?.product_name || "N/A"
        : lead?.product?.name || "N/A";

      const categoryName = detail.is_superadmin
        ? lead?.product_category || "N/A"
        : lead?.product?.subcategory?.category?.name || "N/A";

      const leadFee = getLeadFee(lead);
      const commission = getCommission(lead);

      const row =
        view === "sold"
          ? [
            lead.id,
            `"${leadName}"`,
            `"${categoryName}"`,
            leadFee,
            commission,
            purchasedBy,
            createdBy,
          ].join(",") + "\n"
          : [
            lead.id,
            `"${leadName}"`,
            `"${categoryName}"`,
            leadFee,
            commission,
            createdBy,
          ].join(",") + "\n";

      return acc + row;
    }, headers);

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    saveAs(
      blob,
      `leads_${view}_${new Date()?.toISOString()?.slice(0, 10)}.csv`
    );
  };

  // Check if any filters are active
  const hasActiveFilters =
    searchTerm || selectedUserTypes.length > 0 || selectedCategories.length > 0;

  return (
    <div className="">
      <div className="flex justify-between p-4 gap-2 items-center mb-6 pt-6">
        <h1 className="font-semibold text-2xl text-gray-800">Leads</h1>
        <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full max-w-xs">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
            placeholder="Search by Lead Name"
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              // Block input if it's starting with a space
              if (searchTerm === "" && value?.startsWith(" ")) return;
              setSearchTerm(value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>


      {/* Search and Actions */}
      <div className="flex flex-col px-3 md:flex-row justify-between items-center gap-4 mb-6">


        {!detail?.is_superadmin && (
          <div className="flex gap-2">
            {view === "all" ? (
              <>
                <button
                  onClick={handleMultipleSelect}
                  className={`font-bold px-6 py-2 rounded-full ${isSelectMode
                    ? "bg-red-500 text-white"
                    : "bg-gray-100 text-blue-500"
                    }`}
                >
                  {isSelectMode ? "Cancel Select" : "Multiple Select"}
                </button>
                {isSelectMode &&
                  selectedLeads?.length > 0 &&
                  view !== "sold" && (
                    <button
                      onClick={handleAssignSelectedLeads}
                      className="font-bold bg-blue-500 text-white px-6 py-2 rounded-full"
                    >
                      Assign Selected
                    </button>
                  )}
              </>
            ) : null}
          </div>
        )}
      </div>

      {/* View Toggle and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-between">
        <div className="flex gap-2 flex-wrap">
          {["all", "assigned", "sold"]?.map((v) => (
            <button
              key={v}
              onClick={() => {
                setView(v);
                setCurrentPage(1);
                setIsSelectMode(false);
                setSelectedLeads([]);
              }}
              className={`font-bold px-4 py-2 mx-2 rounded-full text-sm ${view === v
                ? "bg-blue-500 text-white"
                : "bg-gray-100 text-blue-500"
                }`}
            >
              {v === "all"
                ? "New Leads"
                : v === "assigned"
                  ? "Assigned Leads"
                  : "Sold Leads"}
            </button>
          ))}
        </div>
        <div className="flex justify-between flex-wrap">
          <div className="flex gap-3 flex-wrap ml-2">
            <button
              onClick={handleDownloadLeads}
              className="font-medium bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-md flex items-center gap-2 transition-colors"
            >
              Download CSV
            </button>

            {/* Filter Section */}
            <div className="flex gap-2 mr-2 items-center">
              <div ref={filterDropdownRef} className="relative">
                <button
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className="flex items-center gap-2 px-4 py-2 border rounded-md bg-white shadow-sm text-sm"
                >
                  <FiFilter /> Filter
                  {(selectedUserTypes.length > 0 ||
                    selectedCategories.length > 0) && (
                      <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                        {selectedUserTypes.length + selectedCategories.length}
                      </span>
                    )}
                </button>

                {showFilterDropdown && (
                  <div className="absolute right-0 mt-1 w-60 bg-white border rounded-lg shadow-lg p-3 space-y-4 z-10">
                    <div>
                      <h4 className="font-medium text-sm mb-2">User Type</h4>
                      <div className="space-y-2">
                        {["Clinic", "Agency Marketer"].map((type) => (
                          <label
                            key={type}
                            className="flex items-center gap-2 text-sm"
                          >
                            <input
                              type="checkbox"
                              checked={selectedUserTypes.includes(type)}
                              onChange={() => toggleUserType(type)}
                              className="rounded"
                            />
                            {type}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg border-t border-gray-200">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              {isSelectMode && view !== "sold" && (
                <th className="p-4">
                  <input
                    type="checkbox"
                    checked={
                      paginatedCategories?.length > 0 &&
                      paginatedCategories?.every((lead) =>
                        selectedLeads?.includes(lead.id)
                      )
                    }
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-blue-600"
                  />
                </th>
              )}
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Lead Name</th>
              {/* <th className="py-3">Category Name</th> */}
              <th className="py-3 px-4">Lead Fee</th>
              <th className="py-3 px-4">Commission</th>
              {view === "sold" && <th className="px-6 py-3">Purchased By</th>}
              <th className=" py-3 px-4">Created By</th>
              <th className=" py-3 px-4">User Type</th>
              <th className=" py-3 px-4">Attachment</th>
              {/* ✅ Change Action → Status only in sold tab */}
              <th className="px-6 py-3">
                {view === "sold" ? "Status" : "Action"}
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={view === "sold" ? "10" : "9"} className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : paginatedCategories?.length > 0 ? (
              paginatedCategories
                ?.filter((lead) => {
                  // Only show lead if condition matches
                  if (view === "sold") {
                    // Only filter if tab is "sold"
                    return (
                      lead?.dmes?.length > 0 &&
                      detail?.id === lead.dmes[0]?.admin
                    );
                  }
                  return true; // show all others normally
                })
                ?.map((lead) => {
                  return (
                    <tr
                      key={lead.id}
                      className={`bg-white border-b hover:bg-gray-50 ${selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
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
                      <td className="px-4 py-4">{lead.id}</td>
                      <td className="px-4 py-4">
                        <NavLink
                          to={
                            detail?.is_admin
                              ? `/admin/leads/leaditem/${lead.id}`
                              : detail?.is_dfc
                                ? `/agency/leads/leaditem/${lead.id}`
                                : detail?.is_superadmin
                                  ? `/superadmin/leads/leaditem/${lead.id}`
                                  : `/dme/leads/leaditem/${lead.id}`
                          }
                          className="font-medium text-blue-500 underline flex items-center gap-2"
                        >
                          <img
                            src={`${BASE_URL}${lead?.product?.product_image}`}
                            alt={lead?.product?.name || "No product name"}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <span className="block max-w-[220px] truncate whitespace-nowrap overflow-hidden">
                            {lead?.product?.name}
                          </span>
                        </NavLink>
                      </td>

                      {/* <td className="px-4 py-4">
                        {lead?.product?.subcategory?.category?.name}
                      </td> */}
                      <td className="px-4 text-left py-4">{getLeadFee(lead)}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-between">
                          <span>{getCommission(lead)}</span>
                          {view !== "sold" && <button
                            onClick={() => handleEditClick(lead)}
                            className="text-blue-600 hover:text-blue-600 p-1 rounded ml-2"
                            title="Edit Commission"
                          >
                            <FiEdit size={16} />
                          </button>}
                        </div>
                      </td>
                      {view === "sold" && (
                        <td className="px-4 py-4">{getPurchasedByDME(lead)}</td>
                      )}
                      <td className="px-4 py-4">
                        {lead?.created_by && lead?.created_by?.name}
                      </td>
                      <td className="px-4 py-4">
                        {lead?.created_by?.type === "admin"
                          ? "Clinic"
                          : "Agency Marketer"}
                      </td>
                      <td className="px-4 py-4">
                        {lead?.prescription_file ? (
                          <a
                            href={`${BASE_URL}${lead?.prescription_file}`}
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
                      <td className="px-6 py-4">
                        {view === "sold" ? (
                          <span className="text-green-500 font-medium">
                            Sold
                          </span>
                        ) : view === "assigned" ? (
                          <div className="flex items-center gap-2">
                            {/* Edit button removed from Assigned Leads */}
                            {!isSelectMode && (
                              <button
                                onClick={() => handleAssignClick(lead, lead.id)}
                                className="font-medium text-blue-600 hover:underline"
                              >
                                Reassign
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {/* Edit button only shown in New Leads (all view) */}

                            <button
                              onClick={() => handleAssignClick(lead, lead.id)}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              Assign
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
            ) : (
              <tr>
                <td
                  colSpan={view === "sold" ? "10" : "9"}
                  className="text-center py-8 text-gray-500"
                >
                  No lead found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination Controls */}
        {paginatedCategories?.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white">
            <PageCounter
              currentPage={currentPage}
              totalItems={viewFilteredLeads?.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            <div className="flex items-center space-x-1">
              <DynamicPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </nav>
        )}
      </div>

      {/* Assign Modals */}
      {isModalOpen && (
        <ReassignedModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setIsSelectMode(false);
            setSelectedLeads([]);
          }}
          selectedDMES={selectedDMES}
          dme={dmeUsers}
          currentDME={
            selectedLeads.length > 0 ? getAssignedDME(selectedLeads[0]) : null
          }
          assignmentHistory={
            selectedLeads.length > 0
              ? getAssignmentHistory(selectedLeads[0])
              : []
          }
          onSubmit={handleSubmitAssignment}
          handleOpen={() => handleOpen(selectedLeads[0])}
          isReassign={view === "assigned"}
          isUnassigning={isUnassigning}
        />
      )}

      {/* Edit Commission Modal */}
      {isEditModalOpen && (
        <EditCommissionModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedLeadForEdit(null);
          }}
          lead={selectedLeadForEdit}
          onUpdate={handleUpdateCommission}
          isLoading={isUpdatingCommission}
        />
      )}
    </div>
  );
};

export default Leads;
