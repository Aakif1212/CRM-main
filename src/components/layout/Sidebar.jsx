import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";

// 🔹 Role-based Menu Configuration
const menuConfig = {
    "private-owner": (role) => [
        {
            id: "home",
            label: "Home",
            href: `/${role}/dashboard`,
            icon: "/icons/home.svg",
            iconActive: "/icons/home-ac.svg",
        },
        {
            id: "my-listings",
            label: "My listings",
            href: "/private-owner/my-listings",
            icon: "/icons/my-listings.svg",
            iconActive: "/icons/my-listings-ac.svg",
        },
        {
            id: "leads",
            label: "Leads",
            href: "/private-owner/leads",
            icon: "/icons/leads.svg",
            iconActive: "/icons/leads-ac.svg",
        },
        {
            id: "meetings",
            label: "Meetings",
            href: "/private-owner/meetings",
            icon: "/icons/meetings.svg",
            iconActive: "/icons/meetings-ac.svg",
        },
        {
            id: "payments",
            label: "Payments",
            href: "/private-owner/payments",
            icon: "/icons/payments.svg",
            iconActive: "/icons/payments-ac.svg",
        },
    ],
    developer: (role) => [
        {
            id: "home",
            label: "Home",
            href: `/${role}/dashboard`,
            icon: "/icons/home.svg",
            iconActive: "/icons/home-ac.svg",
        },
        {
            id: "my-projects",
            label: "My Projects",
            href: "/developer/my-projects",
            icon: "/icons/my-listings.svg",
            iconActive: "/icons/my-listings-ac.svg",
        },
        {
            id: "leads",
            label: "Leads",
            href: "/developer/leads",
            icon: "/icons/leads.svg",
            iconActive: "/icons/leads-ac.svg",
        },
        {
            id: "meetings",
            label: "Meetings",
            href: "/developer/meetings",
            icon: "/icons/meetings.svg",
            iconActive: "/icons/meetings-ac.svg",
        },
        {
            id: "payments",
            label: "Payments",
            href: "/developer/payments",
            icon: "/icons/payments.svg",
            iconActive: "/icons/payments-ac.svg",
        },
    ],
    marketer: (role) => [
        {
            id: "home",
            label: "Home",
            href: `/${role}/dashboard`,
            icon: "/icons/home.svg",
            iconActive: "/icons/home-ac.svg",
        },
        {
            id: "my-projects",
            label: "My Projects",
            href: "/marketer/my-projects",
            icon: "/icons/my-listings.svg",
            iconActive: "/icons/my-listings-ac.svg",
        },
        {
            id: "leads",
            label: "Leads",
            href: "/marketer/leads",
            icon: "/icons/leads.svg",
            iconActive: "/icons/leads-ac.svg",
        },
        {
            id: "meetings",
            label: "Meetings",
            href: "/marketer/meetings",
            icon: "/icons/meetings.svg",
            iconActive: "/icons/meetings-ac.svg",
        },
        {
            id: "payments",
            label: "Payments",
            href: "/marketer/payments",
            icon: "/icons/payments.svg",
            iconActive: "/icons/payments-ac.svg",
        },
    ],
    agent: (role) => [
        {
            id: "home",
            label: "Home",
            href: `/${role}/dashboard`,
            icon: "/icons/home.svg",
            iconActive: "/icons/home-ac.svg",
        },
        {
            id: "my-listings",
            label: "My listings",
            href: "/agent/my-listings",
            icon: "/icons/my-listings.svg",
            iconActive: "/icons/my-listings-ac.svg",
        },
        {
            id: "mls-saved",
            label: "MLS - Saved",
            href: "/agent/mls-saved",
            icon: "/icons/mls.svg",
            iconActive: "/icons/mls-ac.svg",
        },
        {
            id: "mls-explore",
            label: "MLS - Explore",
            href: "/agent/mls-explore",
            icon: "/icons/mls.svg",
            iconActive: "/icons/mls-ac.svg",
        },
        {
            id: "my-clients",
            label: "My clients",
            href: "/agent/my-clients",
            icon: "/icons/clients.svg",
            iconActive: "/icons/clients-ac.svg",
        },
        {
            id: "leads",
            label: "Leads",
            href: "/agent/leads",
            icon: "/icons/leads.svg",
            iconActive: "/icons/leads-ac.svg",
        },
        {
            id: "meetings",
            label: "Meetings",
            href: "/agent/meetings",
            icon: "/icons/meetings.svg",
            iconActive: "/icons/meetings-ac.svg",
        },
        {
            id: "sign-hub",
            label: "Sign hub",
            href: "/agent/sign-hub",
            icon: "/icons/sign.svg",
            iconActive: "/icons/sign-ac.svg",
        },
        {
            id: "documents",
            label: "Documents",
            href: "/agent/documents",
            icon: "/icons/documents.svg",
            iconActive: "/icons/documents-ac.svg",
        },
        {
            id: "payments",
            label: "Payments",
            href: "/agent/payments",
            icon: "/icons/payments.svg",
            iconActive: "/icons/payments-ac.svg",
        },
    ],
    superadmin: (role) => [
        {
            id: "home",
            label: "Home",
            href: `/${role}/dashboard`,
            icon: "/icons/home.svg",
            iconActive: "/icons/home-ac.svg",
        },
        {
            id: "users",
            label: "Users",
            href: "/superadmin/users",
            icon: "/icons/clients.svg",
            iconActive: "/icons/clients-ac.svg",
        },
        {
            id: "emails",
            label: "Emails",
            href: "/superadmin/email-users",
            icon: "/icons/sms.svg",
            iconActive: "/icons/sms-ac.svg",
        },
        {
            id: "listings-projects",
            label: "Properties",
            href: "/superadmin/listings-projects",
            icon: "/icons/bi_houses.svg",
            iconActive: "/icons/bi_houses-ac.svg",
        },
        {
            id: "area-data",
            label: "Area Data",
            href: "/superadmin/area-data",
            icon: "/icons/location2.svg",
            iconActive: "/icons/location2-ac.svg",
        },
    ],
};

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const role = user?.role || "private-owner";
    const menuItems = menuConfig[role] ? menuConfig[role](role) : [];

    const isActive = (href) =>
        href === "/" ? location.pathname === "/" : location.pathname.startsWith(href);

    return (
        <div className="bg-white border-r border-gray-200 h-[calc(100vh-70px)] flex flex-col sticky top-[70px] left-0 z-50">
            {/* Scrollable Menu */}
            <nav className="flex-1 overflow-y-auto">
                <ul>
                    {menuItems.map((item) => {
                        const active = isActive(item.href);

                        return (
                            <li key={item.id}>
                                <button
                                    onClick={() => navigate(item.href)}
                                    className={`w-full flex flex-col items-center px-3 py-3 cursor-pointer text-sm font-medium text-left
                    ${active
                                            ? "bg-cyan-50 text-[#01A3FE] border-l-5"
                                            : "text-[#1E293B] hover:bg-gray-50 hover:text-gray-900"
                                        }`}
                                >
                                    {/* Icon */}
                                    <div className="flex-shrink-0">
                                        <img
                                            src={active ? item.iconActive : item.icon}
                                            alt={item.label}
                                            className="w-6 h-5"
                                        />
                                    </div>

                                    {/* Label */}
                                    <span className="truncate text-center font-[400] text-[14px]">
                                        {item.label}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </div>
    );
};

export default Sidebar;
