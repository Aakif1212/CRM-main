import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ProfileProfessionalDetails from './Profileprofessionaldetails';
import ProfileAreasOfWork from './Profileareasofwork';
import ProfileListings from './Profilelistings';
import ProfileProjects from './Profileprojects';
import ProfileDocuments from './Profiledocuments';
import ProfileHeader from './Profileheader';

const AgentProfile = ({ 
    user: adminViewUser, 
    isAdminView = false, 
    onEditProfile: adminHandleEdit, 
    onDelete, 
    onSendEmail,
    // New props from page component
    onboardingData,
    authUser,
    isLoading,
    isError,
    error,
    userId // userId for admin view API calls
}) => {
    // All hooks must be called before any conditional returns
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const tabFromUrl = searchParams.get('tab');
    const [activeTab, setActiveTab] = useState('professionalDetails');

    // Set initial tab from URL parameter
    useEffect(() => {
        if (tabFromUrl && ['professionalDetails', 'areasOfWork', 'listings', 'projects', 'documents'].includes(tabFromUrl)) {
            setActiveTab(tabFromUrl);
        }
    }, [tabFromUrl]);
    
    // Merge onboarding data with user data
    // Prioritize authUser for basic profile fields (fullName, phoneNumber, whatsapp, profileImage, email)
    // and onboardingData for onboarding-specific fields (workAreas, workingHours, etc.)
    // Compute directly without memoization to avoid stale data issues
    let user;
    if (isAdminView) {
        // In admin view, merge adminViewUser with onboardingData
        user = {
            ...onboardingData,
            ...adminViewUser,
            // Explicitly ensure profile fields from adminViewUser take precedence
            fullName: adminViewUser?.fullName || onboardingData?.fullName,
            phoneNumber: adminViewUser?.phoneNumber || onboardingData?.phoneNumber,
            whatsapp: adminViewUser?.whatsapp || onboardingData?.whatsapp,
            profileImage: adminViewUser?.profileImage || onboardingData?.profileImage,
            email: adminViewUser?.email || onboardingData?.email,
        };
    } else {
        // Merge: onboardingData first, then authUser to prioritize authUser for profile fields
        user = {
            ...onboardingData,
            ...authUser,
            // Explicitly ensure profile fields from authUser take precedence
            fullName: authUser?.fullName || onboardingData?.fullName,
            phoneNumber: authUser?.phoneNumber || onboardingData?.phoneNumber,
            whatsapp: authUser?.whatsapp || onboardingData?.whatsapp,
            profileImage: authUser?.profileImage || onboardingData?.profileImage,
            email: authUser?.email || onboardingData?.email,
        };
    }
    
    // Debug: Log which user is being used
    if (isAdminView) {
        console.log('AgentProfile (Admin View): Using user:', user?.id, user?.fullName || user?.email);
    }
    
    // Show loading state
    if (isLoading) {
        return (
            <div className="h-[calc(100vh-30px)] bg-[#F1F5F9] p-5 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <div className="text-lg text-gray-600">Loading profile...</div>
                </div>
            </div>
        );
    }
    
    // Show error state
    if (isError) {
        return (
            <div className="h-[calc(100vh-30px)] bg-[#F1F5F9] p-5 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 mb-2">Error loading profile</div>
                    <div className="text-sm text-gray-600">{error?.message || 'An error occurred'}</div>
                </div>
            </div>
        );
    }

    const handleEditProfile = () => {
        if (adminHandleEdit) {
            adminHandleEdit();
        } else {
            if (isAdminView && userId) {
                // Navigate to admin edit profile page
                navigate(`/superadmin/users/${userId}/edit-profile`);
            } else {
                navigate('/agent/edit-profile');
            }
        }
    };

    const tabs = [
        { key: 'professionalDetails', label: 'Professional Details' },
        { key: 'areasOfWork', label: 'Areas of work' },
        { key: 'listings', label: 'Listings' },
        { key: 'projects', label: 'Projects' },
        { key: 'documents', label: 'Documents' }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'professionalDetails':
                return <ProfileProfessionalDetails user={user} />;
            case 'areasOfWork':
                return <ProfileAreasOfWork user={user} />;
            case 'listings':
                return <ProfileListings user={user} userId={userId} isAdminView={isAdminView} />;
            case 'projects':
                return <ProfileProjects user={user} userId={userId} isAdminView={isAdminView} />;
            case 'documents':
                return <ProfileDocuments user={user} userId={userId} isAdminView={isAdminView} />;
            default:
                return <ProfileProfessionalDetails user={user} />;
        }
    };

    return (
        <div className="h-[calc(100vh-50px)] bg-[#F1F5F9] p-5 flex flex-col overflow-hidden">
            {/* Profile Header */}
            <ProfileHeader 
                onEdit={handleEditProfile} 
                user={user} 
                isAdminView={isAdminView}
                onDelete={onDelete}
                onSendEmail={onSendEmail}
            />

            {/* Tabs */}
            <div className="bg-white p-1 rounded-full my-3 flex-shrink-0">
                <div className="flex items-center gap-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-2 py-1 flex-1 rounded-full transition-all ${activeTab === tab.key
                                ? 'bg-[#10D1FC]'
                                : 'bg-transparent hover:bg-gray-50'
                                }`}
                        >
                            <span
                                className={`text-[14px] font-bold ${activeTab === tab.key ? 'text-white' : 'text-[#64748B]'
                                    }`}
                            >
                                {tab.label}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <div className="w-full mx-auto overflow-y-auto overflow-x-hidden flex-1 min-h-0 hide-scrollbar">
                <style>{`
                    .hide-scrollbar {
                        -ms-overflow-style: none;  /* IE and Edge */
                        scrollbar-width: none;  /* Firefox */
                    }
                    .hide-scrollbar::-webkit-scrollbar {
                        display: none;  /* Chrome, Safari and Opera */
                    }
                `}</style>
                {renderTabContent()}
            </div>
        </div>
    );
};

export default AgentProfile;