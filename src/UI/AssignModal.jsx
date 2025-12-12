import { useState } from "react";
import useAssignLeads from "../Services/useAssignLeads";
import { CiLocationOn, CiPhone, CiSearch } from "react-icons/ci";

const AssignModal = ({ isOpen, onClose, onSubmit, selectedLeads, dme }) => {
  const [selectedPersons, setSelectedPersons] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showError, setShowError] = useState("");
  const { isLoading, error, assignLeads } = useAssignLeads();

  const handlePersonChange = (person) => {
    setShowError("");
    setSelectedPersons((prev) =>
      prev.some((p) => p.id === person.id)
        ? prev.filter((p) => p.id !== person.id)
        : [...prev, person]
    );
  };

  const handleAssign = async () => {
    if (selectedPersons.length === 0) {
      setShowError("Please select at least one DME Agency");
      return;
    }

    onSubmit(selectedPersons);
    onClose();

  };

  const filteredUsers = dme?.filter((user) =>
    `${user.first_name} ${user.last_name}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="flex flex-col justify-between bg-white w-[90%] md:w-[33%] h-[75vh] rounded-xl p-5 shadow-lg relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl font-bold"
        >
          x
        </button>
        <div>
          <h2 className="text-[20px] font-semibold text-[#111217] mb-4">
            Select DME Agency
          </h2>
          <div className="flex items-center border border-[#8989891A] rounded-md p-2   mb-4 ">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="text"
              className="outline-none   ml-2 text-gray-700 text-sm  md:text-base"
              placeholder="Search DME Agency"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <h3 className="text-[16px] font-semibold text-[#111217] mb-2">
            DME Agency Name
          </h3>
        </div>
        <div className="flex justify-start items-start flex-col  h-full  overflow-y-auto">
          <ul className="space-y-2">
            {filteredUsers?.length > 0 ? (
              filteredUsers?.map((user) => (
                <li key={user.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`user-${user.id}`}
                    checked={selectedPersons.some((p) => p.id === user.id)}
                    onChange={() => handlePersonChange(user)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor={`user-${user.id}`}
                    className="ml-2 text-[16px] font-light text-[#111217]"
                  >
                    {user.first_name}
                  </label>
                </li>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No matching users</p>
            )}
          </ul>
        </div>
        {showError && (
          <div className="mt-3 p-2 bg-red-100 text-red-700 rounded text-sm">
            {showError}
          </div>
        )}
        <div>
          <button
            onClick={handleAssign}
            disabled={isLoading}
            className="mt-6 w-full py-2 rounded-full bg-blue-500  text-[16px] font-light text-[#ffffff] disabled:opacity-50"
          >
            {isLoading ? "Assigning..." : "Done"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignModal;
