import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import * as API from '../API';
import { useAuth } from '../providers/AuthProvider';

/**
 * Unified hook to update user profile data AND/OR onboarding data
 * If userId is provided and user is superadmin, uses super admin APIs
 * Otherwise uses regular user APIs
 * @param {string} userId - Optional userId for super admin to update another user's data
 * @returns {Object} { mutate, mutateAsync, isLoading, isError, error }
 * 
 * @example
 * // Update profile only
 * const updateUser = useUpdateUserData(userId);
 * updateUser.mutate({ profileData: {...}, onboardingData: null });
 * 
 * // Update onboarding only
 * updateUser.mutate({ profileData: null, onboardingData: {...} });
 * 
 * // Update both
 * updateUser.mutate({ profileData: {...}, onboardingData: {...} });
 * 
 * // Regular user updating their own profile
 * const updateUser = useUpdateUserData();
 * updateUser.mutate({ profileData: {...}, onboardingData: null });
 */
export const useUpdateUserData = (userId = null) => {
    const queryClient = useQueryClient();
    const { user: currentUser, setUser } = useAuth();
    const isSuperAdmin = currentUser?.role === 'superadmin';
    const shouldUseSuperAdminAPI = isSuperAdmin && userId;

    return useMutation({
        mutationFn: async ({ profileData, onboardingData }) => {
            const results = {};

            // Update profile data if provided
            if (profileData) {
                let profileResponse;
                if (shouldUseSuperAdminAPI) {
                    // Super admin updating another user's profile
                    profileResponse = await API.updateSuperAdminUserProfile(userId, profileData);
                } else {
                    // Regular user updating their own profile
                    profileResponse = await API.updateUserProfile(profileData);
                }
                
                if (!profileResponse || profileResponse.status !== 200) {
                    throw new Error('Failed to update profile');
                }
                results.profile = profileResponse.data;
            }

            // Update onboarding data if provided
            if (onboardingData) {
                let onboardingResponse;
                if (shouldUseSuperAdminAPI) {
                    // Super admin updating another user's onboarding data
                    onboardingResponse = await API.updateSuperAdminOnboarding(userId, onboardingData);
                } else {
                    // Regular user updating their own onboarding data
                    onboardingResponse = await API.updateOnboarding(onboardingData);
                }
                
                if (!onboardingResponse || onboardingResponse.status !== 200) {
                    throw new Error('Failed to update onboarding');
                }
                results.onboarding = onboardingResponse.data;
            }

            return results;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Profile updated successfully!',
                color: 'green',
            });

            // Only update auth context if updating own profile (not super admin updating another user)
            if (!shouldUseSuperAdminAPI && variables.profileData && setUser && currentUser) {
                // Use user from response if available, otherwise merge variables with current user
                const updatedUser = data?.profile?.user 
                    ? { ...currentUser, ...data.profile.user }
                    : { ...currentUser, ...variables.profileData };
                
                setUser(updatedUser);
                // Update localStorage to keep it in sync
                localStorage.setItem('userInfo', JSON.stringify(updatedUser));
            }

            // Invalidate queries to trigger immediate update
            if (shouldUseSuperAdminAPI) {
                // Invalidate both super admin and regular queries
                if (variables.onboardingData) {
                    queryClient.invalidateQueries({ queryKey: ['onboarding', 'full', 'superadmin', userId] });
                }
                if (variables.profileData) {
                    queryClient.invalidateQueries({ queryKey: ['user', 'superadmin', userId] });
                }
                queryClient.invalidateQueries({ queryKey: ['onboarding', 'status'] });
            } else {
                if (variables.onboardingData) {
                    queryClient.invalidateQueries({ queryKey: ['onboarding', 'full'] });
                }
                if (variables.profileData) {
                    queryClient.invalidateQueries({ queryKey: ['onboarding', 'full'] });
                    // Force refetch to get fresh data
                    queryClient.refetchQueries({ queryKey: ['onboarding', 'full'] });
                }
                queryClient.invalidateQueries({ queryKey: ['onboarding', 'status'] });
            }
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update profile',
                color: 'red',
            });
        }
    });
};

