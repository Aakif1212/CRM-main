import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useAuth } from "../../providers/AuthProvider";
import { useOnboardingStore } from "../../stores/onboardingStore";

const MainLayout = () => {
    const { user } = useAuth();
    const { setUserRole, setAccountType, openModal } = useOnboardingStore();

    useEffect(() => {
        if (user && user.onboardingCompleted === false && user?.role !== "superadmin") {
            // Set role and account type
            if (user.role) setUserRole(user.role);
            if (user.accountType) setAccountType(user.accountType);

            // Open onboarding modal
            openModal();
        }
    }, [user, openModal, setUserRole, setAccountType]);

    return (
        <div className="h-screen flex flex-col overflow-hidden">
            <Navbar />
            <div className="flex-1 flex overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
