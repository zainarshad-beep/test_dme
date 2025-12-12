import React from "react";
import { Outlet } from "react-router-dom";
import AgencySidebar from "../Components/AgencySidebar";

const AgencyLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex flex-1">
        <AgencySidebar />
        <main className="flex-1">
          <Outlet />
          {/* {children} */}
        </main>
      </div>
    </div>
  );
};

export default AgencyLayout;
