import { useState } from "react";
import Navbar from "../Components/Navbar";
import Sidebar from "../Components/Sidebar";
import { Outlet } from "react-router-dom";

const SuperAdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen bg-gray-100 transition-all duration-300">
      
      {/* Sidebar */}
      <div
        className={`transition-all duration-300 
        ${isSidebarOpen ? "w-64" : "w-0"} 
        overflow-hidden`}
      >
        <Sidebar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />
      </div>

      {/* Main content area */}
      <div
        className={`flex flex-col flex-1 transition-all duration-300 
        ${isSidebarOpen ? "ml-0" : "w-full"}`}
      >
        <Navbar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        <main className="flex-1 ">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
