import { RiHomeLine } from "react-icons/ri";
import { Link } from "react-router-dom";

const MyProjectHeader = ({ role = "developer" }) => {
    // Determine route based on role
    const getUploadRoute = () => {
        if (role === "agent") {
            return "/agent/add-project";
        }
        return "/developer/upload-project";
    };

    return (
        <div className="flex items-center justify-between py-3 px-5 ">
            {/* Title & Subtitle */}
            <div className="flex flex-col">
                <h1 className="text-[24px] font-bold text-[#111827]">
                    My Projects
                </h1>
                <p className="text-[#6B7280] font-normal text-[14px]">
                    Upload and Manage Your Projects.
                </p>
            </div>

            {/* Add Listing Button */}
            <Link
                to={getUploadRoute()}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#10D1FC] text-white rounded-full cursor-pointer transition-colors duration-200 shadow-sm"
            >
                <RiHomeLine className="w-5 h-5" />
                <span className="text-sm font-medium">Add Project</span>
            </Link>
        </div>
    );
};

export default MyProjectHeader;