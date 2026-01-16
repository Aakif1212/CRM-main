import React from 'react';
import { useParams } from 'react-router-dom';
import { useGetFullOnboardingData } from '../../../hooks/useOnboarding';
import useSuperAdmin from '../../../hooks/useSuperAdmin';
import EditAgentProfile from '../../../components/profile/Editagentprofile';
import EditDeveloperProfile from '../../../components/profile/EditDeveloperProfile';
import OwnerEditProfile from '../../../components/profile/OwnerEditprofile';

const EditUserProfile = () => {
    const { userId } = useParams();
    const { useGetUserById } = useSuperAdmin();
    
    // Fetch user data and onboarding data using userId
    const { data: userData, isLoading: isLoadingUser } = useGetUserById(userId);
    const { data: onboardingData, isLoading: isLoadingOnboarding, isError, error } = useGetFullOnboardingData(true, userId);
    
    const isLoading = isLoadingUser || isLoadingOnboarding;
    
    // Extract user from response
    const user = userData?.userData || userData?.user || userData;
    const roleLower = user?.role?.toLowerCase();
    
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
    if (isError || !user) {
        return (
            <div className="h-[calc(100vh-70px)] bg-[#F1F5F9] p-5 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 mb-2">Error loading profile</div>
                    <div className="text-sm text-gray-600">{error?.message || 'User not found'}</div>
                </div>
            </div>
        );
    }
    
    // Determine which edit profile component to render based on user role
    const editProfileProps = {
        onboardingData: onboardingData,
        authUser: user, // For admin view, authUser is the viewed user
        isLoading: isLoading,
        isError: isError,
        error: error,
        userId: userId, // Pass userId so edit components can use it for API calls
    };
    
    // Render the appropriate edit profile component
    if (roleLower === 'agent') {
        return <EditAgentProfile {...editProfileProps} />;
    } else if (roleLower === 'developer' || roleLower === 'marketer') {
        // Developers and marketers both use EditDeveloperProfile which includes Company Details tab
        return <EditDeveloperProfile {...editProfileProps} />;
    } else if (roleLower === 'private-owner' || roleLower === 'owner') {
        return <OwnerEditProfile {...editProfileProps} />;
    } else {
        // Default fallback - show agent edit profile
        return <EditAgentProfile {...editProfileProps} />;
    }
};

export default EditUserProfile;

