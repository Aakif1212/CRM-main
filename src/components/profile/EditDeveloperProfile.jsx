import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import EditProfileAbout from './Editprofileabout';
import EditProfileAreasOfWork from './Editprofileareasofwork';
import EditProfileDocuments from './Editprofiledocuments';
import EditProfileOpeningHours from './Editprofileopeninghours';
import EditProfileCompanyDetails from './Editprofilecompanydetails';
import { useUpdateUserProfile, useUpdateOnboarding } from '../../hooks/useOnboarding';

const EditDeveloperProfile = ({ 
    onboardingData,
    authUser,
    isLoading,
    isError,
    error,
    userId = null // userId for admin view API calls
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('professionalDetails');
    
    // Initialize update mutations in parent component with userId if provided
    const updateUserProfile = useUpdateUserProfile(userId);
    const updateOnboarding = useUpdateOnboarding(userId);
        // Set initial tab from location state if provided - MOVED BEFORE CONDITIONAL RETURNS
        useEffect(() => {
            if (location.state?.activeTab) {
                setActiveTab(location.state.activeTab);
            }
        }, [location.state]);
    
    // Merge onboarding data with auth user (same logic as DeveloperProfile)
    // Compute directly without memoization to avoid stale data issues
    const userData = {
        ...authUser,
        ...onboardingData,
    };
    
    // Show loading state
    if (isLoading) {
        return (
            <div className="h-[calc(100vh-70px)] bg-[#F1F5F9] p-5 flex items-center justify-center">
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
            <div className="h-[calc(100vh-70px)] bg-[#F1F5F9] p-5 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 mb-2">Error loading profile</div>
                    <div className="text-sm text-gray-600">{error?.message || 'An error occurred'}</div>
                </div>
            </div>
        );
    }

   
    const tabs = [
        { key: 'professionalDetails', label: 'Professional Details' },
        { key: 'companydetails', label: 'Company Details' },
        { key: 'areasOfWork', label: 'Areas of Work' },
        
        { key: 'documents', label: 'Documents' },
        { key: 'openingHours', label: 'Opening Hours' }
    ];

    const handleDiscard = () => {
        if (userId) {
            // Navigate back to admin view user profile
            navigate(`/superadmin/users/${userId}`);
        } else {
            navigate('/developer/profile');
        }
    };

    const handleNext = () => {
        const tabOrder = ['professionalDetails', 'companydetails', 'areasOfWork', 'documents', 'openingHours'];
        const currentIndex = tabOrder.indexOf(activeTab);

        if (currentIndex < tabOrder.length - 1) {
            setActiveTab(tabOrder[currentIndex + 1]);
        } else {
            if (userId) {
                // Navigate back to admin view user profile
                navigate(`/superadmin/users/${userId}`);
            } else {
                navigate('/developer/profile');
            }
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'professionalDetails':
                return <EditProfileAbout onDiscard={handleDiscard} onNext={handleNext} userData={userData} updateUserProfile={updateUserProfile} />;
                case 'companydetails':
                return <EditProfileCompanyDetails onDiscard={handleDiscard} onNext={handleNext} userData={userData} updateOnboarding={updateOnboarding} />;

            case 'areasOfWork':
                return <EditProfileAreasOfWork onDiscard={handleDiscard} onNext={handleNext} userData={userData} updateOnboarding={updateOnboarding} />;
                        case 'documents':
                return <EditProfileDocuments onDiscard={handleDiscard} onNext={handleNext} userData={userData} updateOnboarding={updateOnboarding} userId={userId} isAdminView={!!userId} />;
            case 'openingHours':
                return <EditProfileOpeningHours onDiscard={handleDiscard} onNext={handleNext} userData={userData} updateOnboarding={updateOnboarding} />;

            default:
                return <EditProfileAbout onDiscard={handleDiscard} onNext={handleNext} userData={userData} updateUserProfile={updateUserProfile} />;
        }
    };

    return (
        <div className="h-[calc(100vh-70px)] bg-[#F1F5F9] p-5">
            {/* Header */}
            <div className="mb-5">
                <h1 className="text-[22px] font-bold text-[#111827]">Edit Your Profile</h1>
                <p className="text-[16px] text-[#4B5563] font-normal">
                    A clear, trusted profile helps buyers and clients connect with you.
                </p>
            </div>
            {/* Tabs */}
            <div>
                <div className="flex items-center gap-8 mb-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`relative px-1 pb-1 text-[15px] font-bold transition-all ${activeTab === tab.key
                                ? 'text-[#10D1FC]'
                                : 'text-[#475569] hover:text-[#1E293B]'
                                }`}
                        >
                            {tab.label}
                            {activeTab === tab.key && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10D1FC]" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <div className="rounded-xl p-3 bg-white">{renderTabContent()}</div>
        </div>
    );
};

export default EditDeveloperProfile;