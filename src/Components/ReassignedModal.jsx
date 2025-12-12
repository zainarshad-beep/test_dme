import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";

const ReassignedModal = ({
  isOpen,
  onClose,
  selectedDMES,
  dme,
  currentDME,
  assignmentHistory,
  isReassign,
  onSubmit,
  handleOpen,
  isUnassigning,
}) => {
  const [selectedDME, setSelectedDME] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  // console.log(selectedDMES,'selectedDMES')
  // console.log(dme,'dme')
  useEffect(() => {
    if (isReassign) {
      if (Array.isArray(selectedDMES)) {
        // store only ids if array
        setSelectedDME(selectedDMES?.map((dme) => dme.id));
      } else if (selectedDMES?.id) {
        // if single object
        setSelectedDME([selectedDMES.id]);
      } else {
        setSelectedDME([]);
      }
    } else {
      setSelectedDME([]);
    }
  }, [isReassign, currentDME, assignmentHistory, isOpen]);

  const sortedDMEUsers = [...dme].sort((a, b) => {
    if (currentDME && a.id === currentDME.id) return -1;
    if (currentDME && b.id === currentDME.id) return 1;

    const aInHistory = assignmentHistory?.some((dme) => dme.id === a.id);
    const bInHistory = assignmentHistory?.some((dme) => dme.id === b.id);

    if (aInHistory && !bInHistory) return -1;
    if (!aInHistory && bInHistory) return 1;

    return 0;
  });

  const filteredDMEUsers = sortedDMEUsers?.filter((dmeUser) => {
    const searchValue = searchTerm?.toLowerCase();
    return (
      dmeUser?.first_name?.toLowerCase()?.includes(searchValue) ||
      dmeUser?.last_name?.toLowerCase()?.includes(searchValue) ||
      dmeUser?.email?.toLowerCase()?.includes(searchValue)
    );
  });

  const handleDmeSelect = (dmeUserId) => {
    if (selectedDME.includes(dmeUserId)) {
      setSelectedDME(selectedDME?.filter((id) => id !== dmeUserId));
    } else {
      setSelectedDME([...selectedDME, dmeUserId]);
    }
  };

  const handleSubmit = () => {
    if (selectedDME.length === 0) {
      toast.error("Please select at least one DME Agency");
      return;
    }
    onSubmit(selectedDME);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">
            {isReassign ? "Reassign Leads" : "Assign Leads"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <IoClose size={24} />
          </button>
        </div>

        <div className="p-4">
          <div className="mb-4">
            {filteredDMEUsers.length !== 0 && (
              <input
                type="text"
                placeholder="Search DME Agency..."
                className="w-full p-2 border rounded"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            )}
          </div>

          <div className="max-h-60 overflow-y-auto border rounded">
            {filteredDMEUsers.length === 0 ? (
              <p className="p-4 text-center text-gray-500">
                No DME Agency found
              </p>
            ) : (
              filteredDMEUsers.map((dmeUser) => {
                const isCurrentlyAssigned =
                  currentDME && dmeUser.id === currentDME.id;
                const isPreviouslyAssigned = assignmentHistory.some(
                  (dme) => dme.id === dmeUser.id
                );
                const isSelected = selectedDME.includes(dmeUser.id);

                return (
                  <div
                    key={dmeUser.id}
                    className={`p-3 border-b flex items-center justify-between cursor-pointer ${
                      isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                    } ${
                      isCurrentlyAssigned
                        ? "bg-green-50"
                        : isPreviouslyAssigned
                        ? "bg-yellow-50"
                        : ""
                    }`}
                    onClick={() => handleDmeSelect(dmeUser.id)}
                  >
                    <div>
                      <p className="font-medium">
                        {dmeUser.first_name} {dmeUser.last_name}
                        {/* {isCurrentlyAssigned && (
                          <span className="text-xs text-green-600 ml-2">
                            (Currently Assigned)
                          </span>
                        )}
                        {isPreviouslyAssigned && !isCurrentlyAssigned && (
                          <span className="text-xs text-yellow-600 ml-2">
                            (Previously Assigned)
                          </span>
                        )} */}
                      </p>
                      <p className="text-sm text-gray-500">{dmeUser.email}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleDmeSelect(dmeUser.id)}
                      className={`h-4 w-4 text-blue-600 ${
                        isReassign ? "rounded-full" : "rounded"
                      }`}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex justify-end p-4 border-t gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {isReassign ? "Reassign Leads" : "Assign Leads"}
          </button>
          {isReassign && (
            <button
              onClick={handleOpen}
              disabled={isUnassigning}
              className={`px-4 py-2 rounded text-white ${
                isUnassigning
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
            >
              {isUnassigning ? "Processing..." : "Open Leads"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReassignedModal;
