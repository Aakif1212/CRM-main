import React, { useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { useAuth } from '../../providers/AuthProvider';
import { PiMapPinSimpleBold } from 'react-icons/pi';
import { useGetFullOnboardingData } from '../../hooks/useOnboarding';

const ProfileAreasOfWork = ({ user: propUser }) => {
    const { user: authUser } = useAuth();
    // Only fetch if we don't have propUser (admin view provides data)
    const { data: onboardingData } = useGetFullOnboardingData(!propUser);
    
    // Use prop user if provided (for admin view), otherwise use onboarding data or auth user
    // onboardingData is the inner data object from API response
    const user = propUser || onboardingData || authUser;
    const isDeveloper = user?.role === 'developer';

    // For developers: use geographicFootprint, for agents: use workAreas
    const geographicFootprint = user?.geographicFootprint;
    const workAreas = user?.workAreas || [];

    // For developers: display geographic footprint
    if (isDeveloper && geographicFootprint) {
        const { countryName, cities } = geographicFootprint;
        
        return (
            <div className="space-y-4 bg-white rounded-xl border border-[#E2E8F0] p-5">
                {/* Title Section */}
                <div className="mb-6">
                    <h3 className="text-lg font-bold text-[#1E293B] mb-1">
                        Cities and Regions
                    </h3>
                    <p className="text-sm text-[#64748B]">
                        Areas where the developer is actively operating
                    </p>
                </div>

                {cities && cities.length > 0 ? (
                    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
                        {/* Country Header with Pin Icon */}
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-[#EBFEFF] rounded-lg flex items-center justify-center flex-shrink-0">
                                <PiMapPinSimpleBold className='size-5 text-[#10D1FC]' />
                            </div>
                            <h3 className="text-lg font-bold text-[#1E293B]">
                                {countryName}
                            </h3>
                        </div>
                        
                        {/* Cities as Tags */}
                        <div className="flex flex-wrap gap-2">
                            {cities.map((city, idx) => (
                                <span
                                    key={idx}
                                    className="px-3 py-1.5 border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#334155]"
                                >
                                    {city}
                                </span>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                        <div className="w-16 h-16 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
                            <MapPin size={32} className="text-[#94A3B8]" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">
                            No geographic footprint added
                        </h3>
                        <p className="text-sm text-gray-500">
                            Add your geographic footprint to let clients know where you operate.
                        </p>
                    </div>
                )}
            </div>
        );
    }

    // For agents: display work areas (existing logic)
    return (
        <div className="space-y-4">
            {workAreas.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                    {workAreas.map((area, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-xl border border-[#CBD5E1] p-4"
                        >
                            {/* City Header */}
                            <div className="flex gap-3 ">
                                <div className="w-10 h-10 bg-[#EBFEFF] rounded-lg flex items-center justify-center flex-shrink-0">
                                    <PiMapPinSimpleBold className=' size-5 text-[#10D1FC]' />
                                </div>
                                <div className=' flex flex-col gap-3'>
                                    <h3 className="text-lg font-bold text-[#1E293B]">
                                        {area.cityName}
                                    </h3>
                                    {/* Neighborhoods */}
                                    <div className="flex flex-wrap gap-2">
                                        {area.neighborhoods.map((neighborhood, idx) => (
                                            <span
                                                key={idx}
                                                className="px-3 py-1.5  border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#334155]"
                                            >
                                                {neighborhood}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>


                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                    <div className="w-16 h-16 bg-[#F1F5F9] rounded-full flex items-center justify-center mx-auto mb-4">
                        <MapPin size={32} className="text-[#94A3B8]" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">
                        No work areas added
                    </h3>
                    <p className="text-sm text-gray-500">
                        Add your work areas to let clients know where you operate.
                    </p>
                </div>
            )}
        </div>
    );
};

export default ProfileAreasOfWork;