import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import LoginPage from "./Pages/LoginPage";
// import SignUp from "./Pages/SignUp";
import AdminLayout from "./Layout/AdminLayout";
// import Dashboard from "./Pages/Dashboard";
import Categories from "./UI/Categories";
import SubCategories from "./UI/SubCategories";
import Products from "./UI/Products";
import Leads from "./UI/Leads";
import Users from "./UI/Users";
import Settings from "./UI/Settings";
import AddNewProducts from "./UI/AddNewProducts";
import Leaditems from "./UI/Leaditems";
import AddDMEUser from "./UI/AddDMEUser";
import AgencyMarketers from "./UI/AgencyMarketers";
import AddNewAgency from "./UI/AddNewAgency";
import AddNewCategory from "./UI/AddNewCategory";
import AddNewSubCategory from "./UI/AddNewSubCategory";
import DMELayout from "./Layout/DMELayout";
import Leadss from "./UI/DmeLeads";
// import PaymentInfo from "./UI/PaymentInfo";
import MyLeads from "./UI/MyLeads";
import NewDMEUser from "./UI/NewDMEUser";
import AgencyLayout from "./Layout/AgencyLayout";
import AgencyLeads from "./UI/AgencyLeads";
// import AgencyMyLeads from "./UI/AgencyMyLeads";
import UpdateCategory from "./UI/UpdateCategory";
import UpdateSubCategory from "./UI/UpdateSubCategory";
// import UpdateProducts from "./UI/UpdateProduct";
import UpdateProduct from "./UI/UpdateProduct";
import { Toaster } from "react-hot-toast";
// import useUpdateDME from "./Services/DMEAdmin/useUpdateDME";
import UpdateDMEUser from "./UI/UpdateDMEUser";
import Dashboard from "./Pages/Dashboard";
import UpdateAgency from "./UI/UpdateAgency";
import BulkUploads from "./UI/BulkUploads";
import AgenciesDetail from "./UI/AgenciesDetail";
import LogOut from "./Pages/LogOut";
import Doctors from "./UI/Doctors";
import AssignedLeads from "./UI/AssignedLeads";
import AgencyMarketerDetails from "./UI/AgencyMarketerDetails";
import LeadManually from "./UI/LeadManually";
import AgencyDashboard from "./Pages/dashboards/AgencyDashboard";
import DMEUserDashboard from "./Pages/dashboards/DMEUserDashboard";
import DmeMarketplace from "./UI/DmeMarketplace";
import AgencyShop from "./UI/AgencyShop";
import DmeProducts from "./UI/DmeProducts";
import LeadDetails from "./UI/leadDetails";
import ChangePaymetMethod from "./UI/ChangePaymentMethod";
import AddPaymentMethod from "./UI/AddPaymentMethod";
import PaymentHistory from "./UI/PaymentHistory";
import AgencyDmeUser from "./UI/AgencyDmeUser";
import AgencyStaffUser from "./UI/AgencyStaffUser";
import NewStaffUser from "./UI/NewStaffUser";
import ProtectedRoute from "./Components/ProtectedRoute";
import AdminPermissions from "./UI/AdminPermissions";
import AdminUserList from "./UI/AdminUserList";
import ManagePermissions from "./UI/ManagePermissions";
import DMEStaffUser from "./UI/DMEStaffUser";
import AgencyNewStaffUser from "./UI/AgencyNewStaffUser";
import SuperAdminLayout from "./Layout/SuperAdminLayout";
import AdminInSuperAdmin from "./UI/AdminInSuperAdmin";
import AddNewAdmin from "./UI/AddNewAdmin";
import EditAdminInSuperAdmin from "./UI/EditAdminInSuperAdmin";
import SubDFCLayout from "./Layout/SubDFCLayout";
import SubDMELayout from "./Layout/SubDMELayout";
import DashboardStaff from "./Pages/dashboards/DashboardStaff";
import AddDoctor from "./UI/AddDoctor";
import EditDoctor from "./UI/EditDoctor";
import FeeSettings from "./UI/FeeSettings";
// import UpdateAgencyDMEUser from "./UI/UpdateAgencyDMEUser";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* public routes  */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/" element={<LogOut />} />
        {/* <Route path="/signup" element={<SignUp />} /> */}

        <Route element={<ProtectedRoute allowed="superadmin" />}>
          <Route path="/superadmin" element={<SuperAdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="admin" element={<AdminInSuperAdmin />} />
            <Route path="add-admin" element={<AddNewAdmin />} />
            <Route path="edit-admin/:id" element={<EditAdminInSuperAdmin />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="add-new-doctor" element={<AddDoctor />} />
            <Route path="update-doctor/:id" element={<EditDoctor />} />

            <Route path="permissions" element={<AdminPermissions />} />
            <Route
              path="manage-permissions/:id"
              element={<ManagePermissions />}
            />
            <Route path="user-list" element={<AdminUserList />} />

            <Route path="categories" element={<Categories />} />
            <Route path="add-new-category" element={<AddNewCategory />} />
            <Route path="update-category/:id" element={<UpdateCategory />} />

            <Route path="subcategories" element={<SubCategories />} />
            <Route path="add-new-subcategory" element={<AddNewSubCategory />} />
            <Route
              path="update-subcategory/:id"
              element={<UpdateSubCategory />}
            />

            <Route path="products" element={<Products />} />
            <Route path="add-product" element={<AddNewProducts />} />
            <Route path="update-product/:id" element={<UpdateProduct />} />

            <Route path="leads" element={<Leads />} />

            <Route path="dme-agency" element={<Users />} />
            <Route path="fee-management" element={<FeeSettings />} />
            <Route path="new-dme-agency" element={<AddDMEUser />} />
            <Route path="update-dme-agency/:id" element={<UpdateDMEUser />} />

            <Route path="agency-marketer" element={<AgencyMarketers />} />
            <Route path="agenciesdetail/:id" element={<AgenciesDetail />} />
            <Route path="add-new-agency" element={<AddNewAgency />} />
            <Route
              path="update-agency-marketer/:id"
              element={<UpdateAgency />}
            />

            <Route
              path="/superadmin/leads/leaditem/:id"
              element={<Leaditems />}
            />
          </Route>
        </Route>

        {/* admin restricted routes  */}
        <Route element={<ProtectedRoute allowed="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />

            <Route path="categories" element={<Categories />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="add-new-doctor" element={<AddDoctor />} />
            <Route path="update-doctor/:id" element={<EditDoctor />} />
            <Route path="subcategories" element={<SubCategories />} />
            <Route path="products" element={<Products />} />
            <Route path="leads" element={<Leads />} />
            <Route path="leadmanually" element={<LeadManually />} />

            <Route path="new-dme-agency" element={<AddDMEUser />} />
            <Route path="update-dme-agency/:id" element={<UpdateDMEUser />} />
            <Route path="dme-agency" element={<Users />} />
            <Route path="assignedleads" element={<AssignedLeads />} />
            <Route path="user-list" element={<AdminUserList />} />

            {/* <Route path="settings" element={<Settings />} /> */}
            <Route path="add-product" element={<AddNewProducts />} />
            <Route path="fee-management" element={<FeeSettings />} />
            <Route path="/admin/leads/leaditem/:id" element={<Leaditems />} />
            <Route path="agency-marketer" element={<AgencyMarketers />} />
            <Route
              path="agencydetail/:id"
              element={<AgencyMarketerDetails />}
            />
            <Route path="add-new-agency" element={<AddNewAgency />} />
            <Route path="add-new-category" element={<AddNewCategory />} />
            <Route path="add-new-subcategory" element={<AddNewSubCategory />} />
            <Route path="update-category/:id" element={<UpdateCategory />} />
            <Route path="agenciesdetail/:id" element={<AgenciesDetail />} />
            <Route
              path="update-subcategory/:id"
              element={<UpdateSubCategory />}
            />
            <Route path="update-product/:id" element={<UpdateProduct />} />
            <Route
              path="update-agency-marketer/:id"
              element={<UpdateAgency />}
            />
          </Route>
        </Route>

        {/* DME Agency Routes  */}
        <Route element={<ProtectedRoute allowed="dme" />}>
          <Route path="/dme" element={<DMELayout />}>
            <Route index element={<DMEUserDashboard />} />
            <Route path="leads" element={<Leadss />} />
            <Route path="settings" element={<Settings />} />
            <Route path="myleads" element={<MyLeads />} />
            <Route path="newdme" element={<NewDMEUser />} />
            <Route path="newstaffuser" element={<NewStaffUser />} />
            <Route path="marketplace" element={<DmeMarketplace />} />
            <Route path="products" element={<Products />} />
            <Route path="addproduct" element={<AddNewProducts />} />
            <Route path="updateproduct/:id" element={<UpdateProduct />} />
            <Route path="leaddetails" element={<LeadDetails />} />
            <Route path="/dme/leads/leaditem/:id" element={<Leaditems />} />
            <Route path="categories" element={<Categories />} />
            <Route path="addnewcategory" element={<AddNewCategory />} />
            <Route path="updatecategory/:id" element={<UpdateCategory />} />
            <Route path="subcategories" element={<SubCategories />} />
            <Route path="addnewsubcategory" element={<AddNewSubCategory />} />
            <Route path="updatesubcat/:id" element={<UpdateSubCategory />} />
            <Route path="staffuser" element={<DMEStaffUser />} />
            <Route path="updatestaffuser/:id" element={<NewStaffUser />} />
            {/* <Route path="shop" element={<AgencyShop />} /> */}
            <Route path="paymentmethods" element={<ChangePaymetMethod />} />
            <Route path="addpaymentmethods" element={<AddPaymentMethod />} />
            <Route path="paymenthistory" element={<PaymentHistory />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowed="dfc" />}>
          <Route path="/agency" element={<AgencyLayout />}>
            <Route index element={<AgencyDashboard />} />

            <Route path="agency-leads" element={<AgencyLeads />} />
            <Route path="bulk-upload" element={<BulkUploads />} />
            <Route path="shop" element={<AgencyShop />} />

            <Route path="leaddetails/:id" element={<LeadDetails />} />
            <Route path="/agency/leads/leaditem/:id" element={<Leaditems />} />
            <Route path="paymentmethods" element={<ChangePaymetMethod />} />
            <Route path="addpaymentmethods" element={<AddPaymentMethod />} />
            <Route path="payment-history" element={<PaymentHistory />} />
            <Route path="dme-agency" element={<AgencyDmeUser />} />
            <Route path="add-dme-agency" element={<NewDMEUser />} />
            <Route path="agency-staff-user" element={<AgencyStaffUser />} />
            <Route
              path="update-agency-staffuser/:id"
              element={<AgencyNewStaffUser />}
            />
            <Route
              path="new-agency-staff-user"
              element={<AgencyNewStaffUser />}
            />
            <Route path="updatedmeuser/:id" element={<NewDMEUser />} />
            <Route path="categories" element={<Categories />} />
            <Route path="add-new-category" element={<AddNewCategory />} />
            <Route path="updatecategory/:id" element={<UpdateCategory />} />
            <Route path="subcategories" element={<SubCategories />} />
            <Route path="add-new-subcategory" element={<AddNewSubCategory />} />
            <Route path="updatesubcat/:id" element={<UpdateSubCategory />} />
            <Route path="products" element={<Products />} />
            <Route path="add-product" element={<AddNewProducts />} />
            <Route path="update-product/:id" element={<UpdateProduct />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowed="subdfc" />}>
          <Route path="/subdfc" element={<SubDFCLayout />}>
            <Route index element={<DashboardStaff />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowed="subdme" />}>
          <Route path="/subdme" element={<SubDMELayout />}>
            <Route index element={<DashboardStaff />} />
          </Route>
        </Route>
      </Routes>

      <Toaster
        position="top-center"
        gutter={12}
        containerStyle={{ margin: "8px" }}
        toastOptions={{
          success: {
            duration: 2000,
            style: {
              fontSize: "16px",
              maxWidth: "500px",
              padding: "16px 24px",
              backgroundColor: "#DFF6DD",
              color: "#2E7D32",
              border: "1px solid #2E7D32",
              borderRadius: "8px",
              boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
            },
            iconTheme: {
              primary: "#2E7D32",
              secondary: "#FFFFFF",
            },
          },
          error: {
            duration: 2000,
            style: {
              fontSize: "16px",
              maxWidth: "500px",
              padding: "16px 24px",
              backgroundColor: "#FFEBEE",
              color: "#C62828",
              border: "1px solid #C62828",
              borderRadius: "8px",
              boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
            },
            iconTheme: {
              primary: "#C62828",
              secondary: "#FFFFFF",
            },
          },
          style: {
            fontSize: "16px",
            maxWidth: "500px",
            padding: "16px 24px",
            backgroundColor: "#E3F2FD",
            color: "#1565C0",
            border: "1px solid #1565C0",
            borderRadius: "8px",
            boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
          },
        }}
      />
    </BrowserRouter>
  );
}

export default App;
