import React from 'react';
import { MdOutlineMail } from 'react-icons/md';
import { PiPhoneThin } from 'react-icons/pi';
import { AiOutlineUser } from 'react-icons/ai';
import { LuUserRound } from "react-icons/lu";
import { LuBadgeCheck } from "react-icons/lu";
import { MdDeleteOutline } from "react-icons/md";
import { HiOutlineMail } from "react-icons/hi";

const ProfileHeader = ({ onEdit, user, isAdminView = false, onDelete, onSendEmail }) => {
    return (
        <div className="bg-white border border-[#DAE0E7] rounded-xl p-3">
            <div className="flex items-center justify-between">
                {/* Left Side - User Info */}
                <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="relative">
                        {user?.profileImage ? (
                            <img
                                src={user.profileImage}
                                alt={user?.fullName}
                                className="w-[88px] h-[88px] rounded-full object-cover"
                            />
                        ) : (
                            <div className="w-[88px] h-[88px] rounded-full bg-[#EBFEFF] flex items-center justify-center">
                                <AiOutlineUser size={36} color="#10D1FC" />
                            </div>
                        )}
                    </div>

                    {/* User Details */}
                    <div className="flex flex-col ">
                        <div className="flex items-center gap-3">
                            <h2 className="text-[24px] font-[400] text-[#1D2530] truncate max-w-[450px]">
                                {user?.fullName || 'User Name'}
                            </h2>
                            <span className="bg-[#34C759] text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                                <LuBadgeCheck size={14} />
                                Active
                            </span>
                        </div>

                        <div className="text-[16px] text-[#65758B] font-[400]">
                            {user?.role === "private-owner" ? "Owner" : user?.role === "agent" ? "Agent" : user?.role === "developer" ? "Developer" :user?.role === "marketer" ? "Marketer": "User"}
                        </div>

                        <div className="flex flex-col gap-2 mt-1">
                            <div className="flex items-center gap-2 text-[14px] text-[#65758B]">
                                <PiPhoneThin className="w-4 h-4 text-[#1D8CE7]" />
                                <span>{user?.phoneNumber || '+1 (555) 123-4567'}</span>
                            </div>

                            <div className="flex items-center gap-2 text-[14px] text-[#65758B]">
                                <MdOutlineMail className="w-4 h-4 text-[#1D8CE7]" />
                                <span>{user?.email || 'user@example.com'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Action Buttons */}
                <div className="flex items-center gap-2">
                    
                    <button
                        onClick={onEdit}
                        className="bg-[#10D1FC] px-6 py-2.5 rounded-full transition-all flex items-center gap-2"
                    >
                        <LuUserRound className='text-white' />
                        <span className='font-bold text-[14px] text-white'>Edit</span>
                    </button>
                    {isAdminView && (
                        <>
                            <button
                                onClick={onSendEmail}
                                className=" bg-[#ECC506] text-white px-4 py-2.5 rounded-full transition-all flex items-center gap-2"
                                title="Send Email"
                            >
                                <HiOutlineMail className='' size={18} />
                                <span className='font-bold text-[14px] '>Send Email</span>
                            </button>
                            <button
                                onClick={onDelete}
                                className="bg-[#FF3B30] px-4 py-2.5 text-white rounded-full transition-all flex items-center gap-2 "
                                title="Delete User"
                            >
                                <MdDeleteOutline className='' size={18} />
                                <span className='font-bold text-[14px] '>Delete</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileHeader;