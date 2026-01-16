import React, { useEffect } from 'react';
import { TbBuildingSkyscraper } from "react-icons/tb";
import { useAuth } from '../../providers/AuthProvider';
import { FiClock } from 'react-icons/fi';
import { IoShieldCheckmarkOutline } from 'react-icons/io5';
import { HiOutlineBookOpen } from 'react-icons/hi';
import { useGetFullOnboardingData } from '../../hooks/useOnboarding';

const ProfileProfessionalDetails = ({ user: propUser }) => {
    const { user: authUser } = useAuth();
    // Only fetch if we don't have propUser (admin view provides data)
    const { data: onboardingData } = useGetFullOnboardingData(!propUser);
    
    // Use prop user if provided (for admin view), otherwise use onboarding data or auth user
    // onboardingData is the inner data object from API response
    const user = propUser || onboardingData || authUser;

    // Use onboarding data
    const professionalData = {
        companyInfo: {
            name: user?.companyName || 'N/A',
            registrationNumber: user?.registrationNumber || 'N/A',
            logo: user?.companyLogoUrl || null
        },
        license: {
            number: user?.licenseNumber || 'N/A'
        },
        experience: {
            years: user?.companyYearsOfExperience || 0,
            since: user?.workingSince || 'N/A'
        },
        openingHours: user?.workingHours || []
    };

    const formatTime = (time) => {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        return `${displayHour}:${minutes} ${period}`;
    };

    // Group consecutive days with the same hours
    const getGroupedWorkingHours = () => {
        const openingHours = professionalData.openingHours || [];
        if (openingHours.length === 0) return [];

        const groups = [];
        let currentGroup = null;

        openingHours.forEach((day, index) => {
            const dayKey = `${day.isOpen ? 'open' : 'closed'}_${day.startTime || ''}_${day.endTime || ''}`;
            
            // Check if this day has the same hours as the previous day (consecutive check)
            const previousDay = index > 0 ? openingHours[index - 1] : null;
            const previousDayKey = previousDay 
                ? `${previousDay.isOpen ? 'open' : 'closed'}_${previousDay.startTime || ''}_${previousDay.endTime || ''}`
                : null;
            const isConsecutive = previousDayKey === dayKey;

            if (!currentGroup || !isConsecutive) {
                // Start a new group
                if (currentGroup) {
                    groups.push(currentGroup);
                }
                currentGroup = {
                    key: dayKey,
                    days: [day],
                    isOpen: day.isOpen,
                    startTime: day.startTime,
                    endTime: day.endTime,
                };
            } else {
                // Add to current group (only if consecutive with same hours)
                currentGroup.days.push(day);
            }
        });

        // Add the last group
        if (currentGroup) {
            groups.push(currentGroup);
        }

        return groups;
    };

    const formatDayRange = (days) => {
        if (days.length === 1) {
            return days[0].dayOfWeek;
        }
        return `${days[0].dayOfWeek} - ${days[days.length - 1].dayOfWeek}`;
    };

    const groupedHours = getGroupedWorkingHours();

    // Calculate "Since" year: current year - years of experience
    const currentYear = new Date().getFullYear();
    const sinceYear = professionalData.experience.years > 0 
        ? currentYear - professionalData.experience.years 
        : currentYear;

    return (
        <div className="space-y-4">
            {/* Company Information & Opening Hours Row */}
            <div className="grid grid-cols-2 gap-4">
                {/* Company Information */}
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
                    <div className="flex items-start gap-6">
                        {/* Company Logo */}
                        <div className=" w-[200px] h-[120px] bg-[#F1F5F9] rounded-xl flex items-center justify-center flex-shrink-0">
                            {professionalData.companyInfo.logo ? (
                                <img
                                    src={professionalData.companyInfo.logo}
                                    alt={professionalData.companyInfo.name}
                                    className="w-full h-full object-cover rounded-xl"
                                />
                            ) : (
                                <div className="text-center p-4">
                                    <svg className="w-12 h-12 text-[#CBD5E1] mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    <span className="text-xs text-[#94A3B8] font-medium">COMPANY LOGO</span>
                                </div>
                            )}
                        </div>

                        {/* Company Details */}
                        <div className="flex-1">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-[#EBFEFF] rounded-lg flex items-center justify-center flex-shrink-0">
                                    <TbBuildingSkyscraper className=' size-5 text-[#10D1FC]' />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-[#1E293B] mb-1 flex items-center gap-2">
                                        Company Information
                                    </h3>
                                    <div className="mb-3 mt-2">
                                        <div className="text-sm font-normal text-[#475569]">
                                            Company Name
                                        </div>
                                        <div className="text-base font-semibold text-[#1E293B]">
                                            {professionalData.companyInfo.name}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm font-normal text-[#475569]">
                                            Registration Number
                                        </div>
                                        <div className="text-base font-semibold text-[#1E293B] truncate max-w-[200px]">
                                            {professionalData.companyInfo.registrationNumber}
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Opening Hours */}
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-[#EBFEFF] rounded-lg flex items-center justify-center flex-shrink-0">
                            <FiClock className=' size-5 text-[#10D1FC]' />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-[#1E293B]">Opening Hours</h3>
                            <div className="space-y-2 mt-2">
                                {groupedHours.length > 0 ? (
                                    groupedHours.map((group, index) => (
                                        <div key={index} className="flex items-center max-w-[300px] justify-between">
                                            <span className="text-sm font-normal text-[#64748B]">
                                                {formatDayRange(group.days)}:
                                            </span>
                                            <span className={`text-sm font-semibold ${
                                                !group.isOpen ? 'text-[#EF4444]' : 'text-[#1E293B]'
                                            }`}>
                                                {group.isOpen 
                                                    ? `${formatTime(group.startTime)} - ${formatTime(group.endTime)}`
                                                    : 'Closed'
                                                }
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-sm text-[#64748B]">No opening hours available</div>
                                )}
                            </div>
                        </div>
                    </div>


                </div>
            </div>

            {/* License Verification & Experience Row */}
            <div className="grid grid-cols-2 gap-4">
                {/* License Verification */}
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-[#EBFEFF] rounded-lg flex items-center justify-center flex-shrink-0">
                            <IoShieldCheckmarkOutline className=' size-5 text-[#10D1FC]' />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-[#1E293B] mb-4">
                                License Verification
                            </h3>
                            <div>
                                <div className="text-sm font-medium text-[#475569]">
                                    License Number
                                </div>
                                <div className="text-base font-normal text-[#1E293B] truncate max-w-[200px]">
                                    {professionalData.license.number}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Experience */}
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-[#EBFEFF] rounded-lg flex items-center justify-center flex-shrink-0">
                            <HiOutlineBookOpen className=' size-5 text-[#10D1FC]' />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-[#1E293B]">Experience</h3>
                            <div className="flex items-baseline gap-2 mb-1">
                                <span className="text-[32px] font-bold text-[#1E293B]">
                                    {professionalData.experience.years}+
                                </span>
                                <span className="text-base font-normal text-[#1E293B]">
                                    Years of Experience
                                </span>
                            </div>
                            <div className="text-sm font-medium text-[#475569]">
                                Since {sinceYear}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileProfessionalDetails;