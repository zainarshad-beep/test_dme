import Sidebar from "../Components/Sidebar";
import { Outlet } from "react-router-dom";

const AdminLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1">
          <Outlet />
          {/* {children} */}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
