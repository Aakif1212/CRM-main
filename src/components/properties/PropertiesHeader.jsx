import { RiHomeLine, RiBuildingLine } from "react-icons/ri";
import { Link } from "react-router-dom";

const PropertiesHeader = ({ role = "superadmin" }) => {
    // Determine routes and content based on role
    const getProjectRoute = () => {
        if (role === "agent") {
            return "/agent/add-project";
        }
        return "/developer/upload-project";
    };

    const getListingRoute = () => {
        if (role === "agent") {
            return "/agent/create-listing";
        }
        if (role === "owner") {
            return "/private-owner/create-listing";
        }
        return "/agent/create-listing";
    };

    const getTitle = () => {
        switch (role) {
            case "superadmin":
                return "Property Management";
            case "developer":
                return "My Projects";
            default:
                return "My Listings";
        }
    };

    const getSubtitle = () => {
        switch (role) {
            case "superadmin":
                return "Upload and Manage the Listings and Projects.";
            case "developer":
                return "Upload and Manage Your Projects.";
            case "agent":
                return "Upload and Manage Your Listings and Projects.";
            case "owner":
                return "Upload and Manage Your Listings";
            default:
                return "Upload and Manage Your Listings and Projects.";
        }
    };

    return (
        <div className="flex items-center justify-between py-3 px-5">
            {/* Title & Subtitle */}
            <div className="flex flex-col">
                <h1 className="text-[24px] font-bold text-[#111827]">
                    {getTitle()}
                </h1>
                <p className="text-[#6B7280] font-normal text-[14px]">
                    {getSubtitle()}
                </p>
            </div>

            {/* Action Buttons - Only show for non-admin roles */}
            {role !== "superadmin" && (
                <div className='flex gap-3'>
                    {/* Add Project Button - Only for agents and developers */}
                    {(role === "agent" || role === "developer") && (
                        <Link
                            to={getProjectRoute()}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white text-[#10D1FC] border border-[#10D1FC] rounded-full hover:bg-[#0EBDE5] hover:text-white cursor-pointer transition-colors duration-200 shadow-sm"
                        >
                            <RiBuildingLine className="w-5 h-5" />
                            <span className="text-sm font-medium">Add Project</span>
                        </Link>
                    )}
                    {/* Add Listing Button - For all non-admin roles except developer */}
                    {role !== "developer" && (
                        <Link
                            to={getListingRoute()}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#10D1FC] text-white rounded-full hover:bg-[#0EBDE5] cursor-pointer transition-colors duration-200 shadow-sm"
                        >
                            <RiHomeLine className="w-5 h-5" />
                            <span className="text-sm font-medium">Add Listing</span>
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
};

export default PropertiesHeader;

