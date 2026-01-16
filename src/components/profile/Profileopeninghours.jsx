import React, { useEffect } from 'react';
import { useAuth } from '../../providers/AuthProvider';
import { useGetFullOnboardingData } from '../../hooks/useOnboarding';

const ProfileOpeningHours = ({ user: propUser }) => {
    const { user: authUser } = useAuth();
    // Only fetch if we don't have propUser (admin view provides data)
    const { data: onboardingData } = useGetFullOnboardingData(!propUser);
    
    // Use prop user if provided (for admin view), otherwise use onboarding data or auth user
    // onboardingData is the inner data object from API response
    const user = propUser || onboardingData || authUser;

    // Use onboarding data for opening hours
    const openingHours = user?.workingHours || [];

    const formatTime = (time) => {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        return `${displayHour}:${minutes} ${period}`;
    };

    return (
        <div className="space-y-4">
            {/* Opening Hours Section */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-2 mb-3">
                    <svg className="w-5 h-5 text-[#10D1FC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="text-lg font-bold text-[#1E293B]">Opening Hours</h3>
                </div>

                <div className="space-y-0">
                    {openingHours.map((day, index) => (
                        <div
                            key={index}
                            className={`flex items-center justify-between gap-4 py-3 px-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors duration-200 cursor-pointer group ${index === 0 ? 'rounded-t-md' : ''} ${index === openingHours.length - 1 ? 'rounded-b-md' : ''}`}
                        >
                            {/* Day of Week */}
                            <div className="flex items-center w-[100px] flex-shrink-0">
                                <span className="text-sm font-semibold text-[#475569] group-hover:text-[#10D1FC] transition-colors">
                                    {day.dayOfWeek}
                                </span>
                            </div>

                            {/* Divider Line */}
                            <div className="flex-1 h-px bg-gray-200 mx-2 opacity-50"></div>

                            {/* Hours or Closed Status */}
                            <div className="flex items-center gap-2 flex-shrink-0">
                                {day.isOpen ? (
                                    <>
                                        <div className="w-2 h-2 rounded-full bg-[#1CCA5B] flex-shrink-0 shadow-sm"></div>
                                        <span className="text-sm font-medium text-[#1E293B] whitespace-nowrap">
                                            {formatTime(day.startTime)} - {formatTime(day.endTime)}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-2 h-2 rounded-full bg-[#EF4444] flex-shrink-0 shadow-sm"></div>
                                        <span className="text-sm font-medium text-[#EF4444] whitespace-nowrap">
                                            Closed
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProfileOpeningHours;