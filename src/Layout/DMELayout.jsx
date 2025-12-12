import DMESidebar from "../Components/DMESidebar";
import { Outlet } from "react-router-dom";

const DMELayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex flex-1">
        <DMESidebar />
        <main className="flex-1">
          <Outlet />
          {/* {children} */}
        </main>
      </div>
    </div>
  );
};

export default DMELayout;
