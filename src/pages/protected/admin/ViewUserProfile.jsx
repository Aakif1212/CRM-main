import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../providers/AuthProvider';
import useSuperAdmin from '../../../hooks/useSuperAdmin';
import { useGetFullOnboardingData } from '../../../hooks/useOnboarding';
import AgentProfile from '../../../components/profile/Agentprofile';
import DeveloperProfile from '../../../components/profile/DeveloperProfile';
import OwnerProfle from '../../../components/profile/OwnerProfle';
import DeleteUsersModal from '../../../components/modal/DeleteUsersModal';

const ViewUserProfile = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const { useGetUserById, useDeleteUsers } = useSuperAdmin();
    
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const { data: userData, isLoading: isLoadingUser, refetch } = useGetUserById(userId);
    const { data: onboardingData, isLoading: isLoadingOnboarding, isError, error } = useGetFullOnboardingData(true, userId);
    const deleteUsersMutation = useDeleteUsers();

    // Extract user from response - API returns { userData: {...} } or { user: {...} }
    const user = userData?.userData || userData?.user || userData;
    const isLoading = isLoadingUser || isLoadingOnboarding;
    
    // Debug: Log the fetched user data
    useEffect(() => {
        if (userData) {
            console.log('ViewUserProfile: Raw API response:', userData);
        }
        if (user && userId) {
            console.log('ViewUserProfile: Extracted user for ID:', userId);
            console.log('ViewUserProfile: User object:', user);
            console.log('ViewUserProfile: User ID:', user.id);
            console.log('ViewUserProfile: User name:', user.fullName || user.name);
            console.log('ViewUserProfile: User role:', user.role);
            console.log('ViewUserProfile: User email:', user.email);
        }
    }, [user, userId, userData]);

    const handleEditProfile = () => {
        // Navigate to edit profile page instead of opening modal
        navigate(`/superadmin/users/${userId}/edit-profile`);
    };

    const handleDelete = () => {
        setDeleteModalOpen(true);
    };

    const handleSendEmail = () => {
        // Navigate to Email Management page with compose tab active and user pre-selected
        navigate(`/superadmin/email-users?tab=compose&userId=${user.id}`);
    };

    const handleDeleteConfirm = async () => {
        try {
            setDeleteModalOpen(false);
            // Navigate immediately to prevent any extra API calls from this component
            // This will unmount the component and cancel pending queries
            navigate('/superadmin/users', { replace: true });
            // Perform the delete mutation in the background
            // The mutation's onSuccess will invalidate the users list query
            await deleteUsersMutation.mutateAsync([user.id]);
        } catch (error) {
            console.error('Error deleting user:', error);
            // Error is already handled by the mutation's onError callback
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <div className="text-lg text-gray-600">Loading ...</div>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-gray-500">User not found</div>
            </div>
        );
    }

    // Determine which profile component to render based on user role
    const roleLower = user.role?.toLowerCase();
    const isAdminView = currentUser?.role === 'superadmin';

    // Render the appropriate profile component with admin props
    const profileProps = {
        user: user, // This is the clicked user's data fetched by ID
        isAdminView: isAdminView,
        onEditProfile: handleEditProfile,
        onDelete: handleDelete,
        onSendEmail: handleSendEmail,
        // Pass onboarding data and userId for admin view
        onboardingData: onboardingData,
        authUser: user, // For admin view, authUser is the viewed user
        isLoading: isLoading,
        isError: isError,
        error: error,
        userId: userId, // Pass userId so profile components can use it for API calls
    };
    
    // Debug: Log what we're passing to profile component
    console.log('ViewUserProfile: Passing to profile component:', {
        userId: user?.id,
        userName: user?.fullName || user?.name,
        userRole: user?.role,
        isAdminView: isAdminView
    });

    let ProfileComponent = null;
    
    if (roleLower === 'agent') {
        ProfileComponent = <AgentProfile {...profileProps} />;
    } else if (roleLower === 'developer') {
        ProfileComponent = <DeveloperProfile {...profileProps} />;
    } else if (roleLower === 'private-owner' || roleLower === 'owner') {
        ProfileComponent = <OwnerProfle {...profileProps} />;
    } else {
        // Default fallback - show agent profile
        ProfileComponent = <AgentProfile {...profileProps} />;
    }

    return (
        <>
            {ProfileComponent}
            
            {/* Modals */}
            <DeleteUsersModal
                opened={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
                usersCount={1}
                isLoading={deleteUsersMutation.isLoading}
            />
        </>
    );
};

export default ViewUserProfile;
