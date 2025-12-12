import React from "react";
import { Outlet } from "react-router-dom";
import SubDFCSidebar from "../Components/SubDFCSidebar";

const SubDFCLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex flex-1">
        <SubDFCSidebar />
        <main className="flex-1">
          <Outlet />
          {/* {children} */}
        </main>
      </div>
    </div>
  );
};

export default SubDFCLayout;
