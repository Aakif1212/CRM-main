import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const NoSidebarLayout = () => {
    return (
        <div className="h-screen">
            <Navbar />
            <main className="flex-1 overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default NoSidebarLayout;
