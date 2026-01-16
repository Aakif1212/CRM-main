import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import { useEffect, useState } from "react";
import SetPasswordModal from "../components/modal/SetPasswordModal";

// Layouts & Common
import MainLayout from "../components/layout/MainLayout";
import NoSidebarLayout from "../components/layout/NoSidebarLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";
import LandingPage from "../pages/public/LandingPage";
import ComingSoon from "../pages/public/ComingSoon";

// Owner Pages
import OwnerDashboard from "../pages/protected/owner/OwnerDashboard";
import OwnerMyListings from "../pages/protected/owner/MyListings";
import OwnerDevLeads from "../pages/protected/owner/Leads";
import OwnerDevMeetings from "../pages/protected/owner/Meetings";
import OwnerDevPayments from "../pages/protected/owner/Payments";
import OwnerProfile from '../pages/protected/owner/Profile'
import EditOwnerProfile from '../pages/protected/owner/EditProfile'
import OwnerCreateListings from '../pages/protected/owner/CreateListings'

// Developer Pages
import DeveloperDashboard from "../pages/protected/developer/DeveloperDashboard";
import MyProjects from "../pages/protected/developer/MyProjects";
import DevLeads from "../pages/protected/developer/Leads";
import DevMeetings from "../pages/protected/developer/Meetings";
import DevPayments from "../pages/protected/developer/Payments";
import DeveloperProfile from '../pages/protected/developer/Profile'
import EditDeveloperProfile from '../pages/protected/developer/EditProfile'
import DeveloperUploadProjects from "../pages/protected/developer/UploadProjects";

// Agent Pages
import AgentDashboard from "../pages/protected/agent/AgentDashboard";
import MyListings from "../pages/protected/agent/MyListings";
import MlsSaved from "../pages/protected/agent/MlsSaved";
import MlsExplore from "../pages/protected/agent/MlsExplore";
import MyClients from "../pages/protected/agent/MyClients";
import Leads from "../pages/protected/agent/Leads";
import Meetings from "../pages/protected/agent/Meetings";
import SignHub from "../pages/protected/agent/SignHub";
import Documents from "../pages/protected/agent/Documents";
import Payments from "../pages/protected/agent/Payments";
import AgentProfile from '../pages/protected/agent/Profile'
import EditAgentProfile from '../pages/protected/agent/EditProfile'
import AgentCreateListings from '../pages/protected/agent/CreateListings'
import AgentUploadProjects from "../pages/protected/agent/UploadProjects";

// Superadmin Pages
import UserManagement from "../pages/protected/admin/UserManagement";
import Dashboard from "../pages/protected/admin/Dashboard";
import EmailManagment from "../pages/protected/admin/EmailManagment";
import ListingsAndProjects from "../pages/protected/admin/ListingsAndProjects";
import AreaData from "../pages/protected/admin/AreaData";
import AdminProfile from '../pages/protected/admin/Profile'
import ViewUserProfile from '../pages/protected/admin/ViewUserProfile'
import EditUserProfile from '../pages/protected/admin/EditUserProfile'
import AdminCreateListing from '../pages/protected/admin/CreateListing'
import AdminUploadProject from '../pages/protected/admin/UploadProject'

// Helper to get the correct base path based on role
const getRoleBasePath = (role) => {
  if (role === "developer") return "/developer";
  if (role === "marketer") return "/marketer";
  return "/developer"; // Default
};

// Component to ensure user is on the correct path based on their role
const RolePathValidator = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  
  if (!user) return children;
  
  const correctBasePath = getRoleBasePath(user.role);
  const currentPath = location.pathname;
  
  // If user is on wrong path, redirect to correct one
  if (user.role === "developer" && currentPath.startsWith("/marketer")) {
    const newPath = currentPath.replace("/marketer", "/developer");
    return <Navigate to={newPath} replace />;
  }
  
  if (user.role === "marketer" && currentPath.startsWith("/developer")) {
    const newPath = currentPath.replace("/developer", "/marketer");
    return <Navigate to={newPath} replace />;
  }
  
  return children;
};

const AppRoutes = () => {
  const authContext = useAuth();
  const user = authContext?.user;
  const location = useLocation();
  const navigate = useNavigate();
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);
  const [invitationToken, setInvitationToken] = useState(null);
  const [invitationEmail, setInvitationEmail] = useState(null);

  // Check for invitation URL parameters
  // Only show modal if user is NOT authenticated and on the landing page
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const type = searchParams.get('type');
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    // If user is authenticated and there's a set-password link, log them out first
    if (user && type === 'set-password' && token && email) {
      // Clear localStorage to log out the current user
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      localStorage.clear();
      
      // Clear user state in context
      if (authContext.setUser) {
        authContext.setUser(null);
      }
      
      // Navigate to landing page with the set-password parameters preserved
      navigate(`/?type=set-password&token=${token}&email=${encodeURIComponent(email)}`, { replace: true });
      
      // Don't show modal yet - wait for next render when user is null
      return;
    }

    // If user is authenticated (and no set-password link), never show the modal and clean up URL
    if (user) {
      setShowSetPasswordModal(false);
      setInvitationToken(null);
      setInvitationEmail(null);
      if (type === 'set-password') {
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
      return;
    }

    // Only show modal if:
    // 1. URL has set-password parameters
    // 2. User is NOT authenticated (not logged in)
    // 3. User is on the landing page (/) or root path
    if (type === 'set-password' && token && email && location.pathname === '/') {
      setInvitationToken(token);
      setInvitationEmail(decodeURIComponent(email));
      setShowSetPasswordModal(true);
      
      // Clean up URL parameters
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    } else {
      // If not on landing page or no valid params, don't show modal
      setShowSetPasswordModal(false);
      setInvitationToken(null);
      setInvitationEmail(null);
      
      // Clean up URL parameters if they exist
      if (type === 'set-password') {
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, [location.search, location.pathname, user, navigate, authContext]);

  const handleCloseSetPasswordModal = () => {
    setShowSetPasswordModal(false);
    setInvitationToken(null);
    setInvitationEmail(null);
  };

  return (
    <>
      <SetPasswordModal
        opened={showSetPasswordModal}
        onClose={handleCloseSetPasswordModal}
        token={invitationToken}
        email={invitationEmail}
      />
      <Routes>
      {/* Public */}
      <Route
        path="/"
        element={
          user ? (
            user?.role === "agent" ? (
              <Navigate to="/agent/dashboard" />
            ) : user?.role === "private-owner" ? (
              <Navigate to="/private-owner/dashboard" />
            ) : user?.role === "developer" ? (
              <Navigate to="/developer/dashboard" />
            ) : user?.role === "marketer" ? (
              <Navigate to="/marketer/dashboard" />
            ) : user?.role === "superadmin" ? (
              <Navigate to="/superadmin/dashboard" />
            ) : (
              <LandingPage />
            )
          ) : (
            <LandingPage />
          )
        }
      />

      {/* Role-based Dashboard Redirect */}
      <Route
        path="/dashboard"
        element={
          user?.role === "agent" ? (
            <Navigate to="/agent/dashboard" />
          ) : user?.role === "private-owner" ? (
            <Navigate to="/private-owner/dashboard" />
          ) : user?.role === "developer" ? (
            <Navigate to="/developer/dashboard" />
          ) : user?.role === "marketer" ? (
            <Navigate to="/marketer/dashboard" />
          ) : user?.role === "superadmin" ? (
            <Navigate to="/superadmin/dashboard" />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* Agent Routes */}
      <Route
        path="/agent"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AgentDashboard />} />
        <Route path="my-listings" element={<MyListings />} />
        <Route path="mls-saved" element={<MlsSaved />} />
        <Route path="mls-explore" element={<MlsExplore />} />
        <Route path="my-clients" element={<MyClients />} />
        <Route path="leads" element={<Leads />} />
        <Route path="meetings" element={<Meetings />} />
        <Route path="sign-hub" element={<SignHub />} />
        <Route path="documents" element={<Documents />} />
        <Route path="payments" element={<Payments />} />
        <Route path="profile" element={<AgentProfile />} />
        <Route path="edit-profile" element={<EditAgentProfile />} />
      </Route>

      {/* Agent Create Listing Route - Protected but NO Sidebar */}
      <Route
        path="/agent/create-listing"
        element={
          <ProtectedRoute allowedRoles={["agent", "superadmin"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AgentCreateListings />} />
      </Route>

      {/* Agent Upload Project Route - Protected but NO Sidebar */}
      <Route
        path="/agent/add-project"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AgentUploadProjects />} />
      </Route>

      {/* Owner Routes */}
      <Route
        path="/private-owner"
        element={
          <ProtectedRoute allowedRoles={["private-owner"]}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<OwnerDashboard />} />
        <Route path="my-listings" element={<OwnerMyListings />} />
        <Route path="leads" element={<OwnerDevLeads />} />
        <Route path="meetings" element={<OwnerDevMeetings />} />
        <Route path="payments" element={<OwnerDevPayments />} />
        <Route path="profile" element={<OwnerProfile />} />
        <Route path="edit-profile" element={<EditOwnerProfile />} />
      </Route>

      {/* Owner Create Listing Route - Protected but NO Sidebar */}
      <Route
        path="/private-owner/create-listing"
        element={
          <ProtectedRoute allowedRoles={["private-owner"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OwnerCreateListings />} />
      </Route>

      {/* Developer/Marketer Routes - Single definition, paths determined by role */}
      <Route
        path="/developer"
        element={
          <ProtectedRoute allowedRoles={["developer", "marketer"]}>
            <RolePathValidator>
              <MainLayout />
            </RolePathValidator>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DeveloperDashboard />} />
        <Route path="my-projects" element={<MyProjects />} />
        <Route path="leads" element={<DevLeads />} />
        <Route path="meetings" element={<DevMeetings />} />
        <Route path="payments" element={<DevPayments />} />
        <Route path="profile" element={<DeveloperProfile />} />
        <Route path="edit-profile" element={<EditDeveloperProfile />} />
      </Route>
      
      <Route
        path="/marketer"
        element={
          <ProtectedRoute allowedRoles={["developer", "marketer"]}>
            <RolePathValidator>
            <MainLayout />
            </RolePathValidator>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DeveloperDashboard />} />
        <Route path="my-projects" element={<MyProjects />} />
        <Route path="leads" element={<DevLeads />} />
        <Route path="meetings" element={<DevMeetings />} />
        <Route path="payments" element={<DevPayments />} />
        <Route path="profile" element={<DeveloperProfile />} />
        <Route path="edit-profile" element={<EditDeveloperProfile />} />
      </Route>
      
      <Route
        path="/developer/upload-project"
        element={
          <ProtectedRoute allowedRoles={["developer", "marketer", "superadmin"]}>
            <RolePathValidator>
              <NoSidebarLayout />
            </RolePathValidator>
          </ProtectedRoute>
        }
      >
        <Route index element={<DeveloperUploadProjects />} />
      </Route>
      
      <Route
        path="/marketer/upload-project"
        element={
          <ProtectedRoute allowedRoles={["developer", "marketer", "superadmin"]}>
            <RolePathValidator>
              <NoSidebarLayout />
            </RolePathValidator>
          </ProtectedRoute>
        }
      >
        <Route index element={<DeveloperUploadProjects />} />
      </Route>
      
      <Route
        path="/developer/edit-project"
        element={
          <ProtectedRoute allowedRoles={["developer", "marketer"]}>
            <RolePathValidator>
            <NoSidebarLayout />
            </RolePathValidator>
          </ProtectedRoute>
        }
      >
        <Route index element={<DeveloperUploadProjects />} />
      </Route>
      
      <Route
        path="/marketer/edit-project"
        element={
          <ProtectedRoute allowedRoles={["developer", "marketer"]}>
            <RolePathValidator>
              <NoSidebarLayout />
            </RolePathValidator>
          </ProtectedRoute>
        }
      >
        <Route index element={<DeveloperUploadProjects />} />
      </Route>

      {/* Superadmin Routes */}
      <Route
        path="/superadmin"
        element={
          <ProtectedRoute allowedRoles={["superadmin"]}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="users/:userId" element={<ViewUserProfile />} />
        <Route path="users/:userId/edit-profile" element={<EditUserProfile />} />
        <Route path="email-users" element={<EmailManagment />} />
        <Route path="listings-projects" element={<ListingsAndProjects />} />
        <Route path="area-data" element={<AreaData />} />
        <Route path="profile" element={<AdminProfile />} />
      </Route>

      {/* Superadmin Create Listing Route - Protected but NO Sidebar */}
      <Route
        path="/superadmin/users/:userId/create-listing"
        element={
          <ProtectedRoute allowedRoles={["superadmin"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminCreateListing />} />
      </Route>

      {/* Superadmin Upload Project Route - Protected but NO Sidebar */}
      <Route
        path="/superadmin/users/:userId/upload-project"
        element={
          <ProtectedRoute allowedRoles={["superadmin"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminUploadProject />} />
      </Route>

      {/* Superadmin Edit Listing Route - Protected but NO Sidebar */}
      <Route
        path="/superadmin/edit-listing"
        element={
          <ProtectedRoute allowedRoles={["superadmin"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AgentCreateListings />} />
      </Route>

      {/* Superadmin Edit Project Route - Protected but NO Sidebar */}
      <Route
        path="/superadmin/edit-project"
        element={
          <ProtectedRoute allowedRoles={["superadmin"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DeveloperUploadProjects />} />
      </Route>

      {/* Agent Edit Listing Route - Protected but NO Sidebar */}
      <Route
        path="/agent/edit-listing"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AgentCreateListings />} />
      </Route>

      {/* Agent Edit Project Route - Protected but NO Sidebar */}
      <Route
        path="/agent/edit-project"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AgentUploadProjects />} />
      </Route>

      {/* Owner Edit Listing Route - Protected but NO Sidebar */}
      <Route
        path="/private-owner/edit-listing"
        element={
          <ProtectedRoute allowedRoles={["private-owner"]}>
            <NoSidebarLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OwnerCreateListings />} />
      </Route>

      {/* Public Project Detail Route - Coming Soon */}
      <Route
        path="/project/:id"
        element={<ComingSoon />}
      />

      {/* Public Listing Detail Route - Coming Soon */}
      <Route
        path="/listing/:id"
        element={<ComingSoon />}
      />

      </Routes>
    </>
  );
};

export default AppRoutes;