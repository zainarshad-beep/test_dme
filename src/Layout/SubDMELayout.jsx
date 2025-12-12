import React from "react";
import { Outlet } from "react-router-dom";
import SubDMESidebar from "../Components/SubDMESidebar";

const SubDMELayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex flex-1">
        <SubDMESidebar />
        <main className="flex-1">
          <Outlet />
          {/* {children} */}
        </main>
      </div>
    </div>
  );
};

export default SubDMELayout;
