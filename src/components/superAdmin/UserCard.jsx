import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Send, Edit, Loader2 } from 'lucide-react';
import { Checkbox } from '@mantine/core';
import clsx from 'clsx';

const UserCard = ({ user, isSelected, onSelect, onAction, isSendingCredentials = false }) => {
    const navigate = useNavigate();

    const handleNameClick = (e) => {
        e.stopPropagation();
        navigate(`/superadmin/users/${user.id}`);
    };

    const handleMetricClick = (e, tab) => {
        e.stopPropagation();
        navigate(`/superadmin/users/${user.id}?tab=${tab}`);
    };
    const formatNumber = (num) => {
        if (!num) return '0';
        if (num >= 1000) {
            return `${(num / 1000).toFixed(1)}k`;
        }
        return num.toString();
    };

    const shouldShowMetrics = () => {
        const role = user?.role?.toLowerCase();
        return role === 'developer' || role === 'agent' || role === 'private-owner' || role === 'owner' || role === 'marketer';
    };

    const shouldShowListingButton = () => {
        const role = user?.role?.toLowerCase();
        return role === 'agent' || role === 'owner' || role === 'agent' || role === 'private-owner';
    };

    const shouldShowProjectButton = () => {
        const role = user?.role?.toLowerCase();
        return role === 'agent' || role === 'developer' || role === 'marketer';
    };

    return (
        <div
            className={clsx(
                'flex items-center p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors',
                isSelected && 'bg-cyan-50 hover:bg-cyan-100'
            )}
        >
            {/* Checkbox */}
            <div className="flex items-center rtl:ml-6 ltr:mr-0">
                <Checkbox
                    checked={isSelected}
                    onChange={() => onSelect(user.id)}
                    color="#00D4FF"
                    radius="sm"
                    styles={{
                        input: {
                            cursor: 'pointer',
                            borderColor: '#d1d5db',
                            '&:checked': {
                                backgroundColor: '#06b6d4',
                                borderColor: '#06b6d4',
                            },
                        },
                    }}
                />
            </div>

            {/* User Info */}
            <div className="flex-1 grid grid-cols-3 gap-4 ml-6">
                {/* User Details */}
                <div className="col-span-1 flex items-center gap-3">
                    <div className="relative ">
                        <img
                            src={
                                user.profileImage ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    user.fullName || 'User'
                                )}&background=random`
                            }
                            alt={user.fullName}
                            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full object-cover "
                            onError={(e) => {
                                if (user.profileImage) {
                                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        user.fullName || 'User'
                                    )}&background=random`;
                                }
                            }}
                        />

                        {user.active && (
                            <div className="absolute bottom-0 start-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                        )}
                    </div>

                    <div className="min-w-0">
                        <h3
                            onClick={handleNameClick}
                            className="font-bold text-[#1F2937] text-[16px] truncate cursor-pointer hover:text-[#10D1FC] transition-colors"
                        >
                            {user.fullName}
                        </h3>
                        <p className="text-sm font-[400] text-[#0891B2] capitalize">{user.role}</p>
                    </div>
                </div>

                {/* Performance Metrics */}
                {shouldShowMetrics() ? (
                    <div className="col-span-1 flex items-center gap-8">
                        {/* Projects metric - Show for developer, marketer, and agent */}
                        {(user?.role?.toLowerCase() === 'developer' || user?.role?.toLowerCase() === 'marketer' || user?.role?.toLowerCase() === 'agent') && (
                            <div className="text-center cursor-pointer" onClick={(e) => handleMetricClick(e, 'projects')}>
                                <div className="flex items-center gap-2 px-3 py-[10px] rounded-lg bg-[#E2E7FF] hover:bg-[#D1D9FF] transition-colors">
                                    <div className="w-[15px] h-[14px]">
                                        <img
                                            src="/icons/projects.svg"
                                            alt="Projects"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <span className="text-[20px] font-bold leading-[20px] text-[#115BC6]">
                                        {user?.projects || 0}
                                    </span>
                                </div>
                                <p className="text-xs text-[#6B7280] font-medium mt-[6px]">Projects</p>
                            </div>
                        )}

                        {/* Listings metric - Show for agent and owner */}
                        {(user?.role?.toLowerCase() === 'agent' || user?.role?.toLowerCase() === 'private-owner' || user?.role?.toLowerCase() === 'owner') && (
                            <div className="text-center cursor-pointer" onClick={(e) => handleMetricClick(e, 'listings')}>
                                <div className="flex items-center gap-2 px-3 py-[10px] rounded-lg bg-[#E3F3F5] hover:bg-[#D1E8EB] transition-colors">
                                    <div className="w-[15px] h-[14px]">
                                        <img
                                            src="/icons/listings.svg"
                                            alt="Listings"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <span className="text-[20px] font-bold leading-[20px] text-[#14CADA]">
                                        {user?.listings || 0}
                                    </span>
                                </div>
                                <p className="text-xs text-[#6B7280] font-medium mt-[6px]">Listings</p>
                            </div>
                        )}

                        <div className="text-center cursor-pointer" >
                            <div className="flex items-center gap-2 px-3 py-[10px] rounded-lg bg-[#E3F5E4] hover:bg-[#D1E8D3] transition-colors " onClick={(e) => handleMetricClick(e, 'documents')}>
                                <div className="w-[12px] h-[13px]">
                                    <img src="/icons/docs.svg" alt="Documents" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-[20px] font-bold leading-[20px] text-[#17C734]">
                                    {user.documents || 0}
                                </span>
                            </div>
                            <p className="text-xs text-[#6B7280] font-medium mt-[6px]">Documents</p>
                        </div>

                        <div className="text-center">
                            <div className="flex items-center gap-2 px-3 py-[10px] rounded-lg bg-[#F5EFE3]">
                                <div className="w-[15px] h-[11px]">
                                    <img src="/icons/money.svg" alt="Spent" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-[20px] font-bold leading-[20px] text-[#EBAC25]">
                                    {formatNumber(user.spent)}
                                </span>
                            </div>
                            <p className="text-xs text-[#6B7280] font-medium mt-[6px]">Spent</p>
                        </div>
                    </div>
                ) : (
                    <div className="col-span-1 flex items-center gap-8"></div>
                )}

                {/* Quick Actions */}
                <div className="col-span-1 flex items-center justify-end mr-5 gap-2">
                    {/* Listing Button - Show for agents and owners */}
                    {shouldShowListingButton() && (
                        <button
                            onClick={() => onAction(user.id, 'listings')}
                            className="flex items-center gap-2 w-[110px] justify-center py-[10px] bg-white border border-[#CBD5E1] rounded-full transition-colors hover:bg-gray-50"
                        >
                            <Plus className="size-4 text-[#475569] font-bold" fontWeight={700} />
                            <span className="text-sm font-bold text-[#475569]">Listing</span>
                        </button>
                    )}

                    {/* Project Button - Show for agents and developers */}
                    {shouldShowProjectButton() && (
                        <button
                            onClick={() => onAction(user.id, 'projects')}
                            className="flex items-center gap-2 w-[110px] justify-center py-[10px] bg-white border border-[#CBD5E1] rounded-full transition-colors hover:bg-gray-50"
                        >
                            <Plus className="size-4 text-[#475569] font-bold" fontWeight={700} />
                            <span className="text-sm font-bold text-[#475569]">Project</span>
                        </button>
                    )}

                    {/* Send Credentials Button - Only show when active is false */}
                    {user.active === false && (
                        <button
                            onClick={() => onAction(user.id, 'sendCredentials')}
                            disabled={isSendingCredentials}
                            className="flex items-center justify-center w-10 h-10 border border-[#CBD5E1] rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Send Credentials"
                        >
                            {isSendingCredentials ? (
                                <Loader2 className="w-4 h-4 animate-spin" color="#475569" />
                            ) : (
                                <Send className="w-4 h-4" color="#475569" />
                            )}
                        </button>
                    )}

                    <button
                        onClick={() => onAction(user.id, 'edit')}
                        className="flex items-center justify-center w-10 h-10 border border-[#CBD5E1] rounded-full hover:bg-gray-50 transition-colors"
                        title="Edit User"
                    >
                        <Edit className="w-4 h-4" color="#475569" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserCard;