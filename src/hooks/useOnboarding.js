import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import * as API from '../API';
import { useOnboardingStore } from '../stores/onboardingStore';
import { useAuth } from '../providers/AuthProvider';

/**
 * Hook to fetch onboarding status (only checks if onboarding is completed)
 */
export const useGetOnboardingStatus = () => {
    const {
        openModal,
        closeModal,
        setUserRole,
    } = useOnboardingStore();

    return useQuery({
        queryKey: ['onboarding', 'status'],
        queryFn: async () => {
            const response = await API.getOnboardingStatus();

            // Extract data from response
            const { completed, data } = response;

            if (data?.role) {
                setUserRole(data.role);
            }

            // Open or close modal based on completion status
            if (!completed) {
                openModal();
            } else {
                closeModal();
            }

            return response;
        },
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

/**
 * Hook to create/complete onboarding (called from WorkingHoursStep)
 */
export const useCreateOnboarding = () => {
    const queryClient = useQueryClient();
    const { resetStore, closeModal } = useOnboardingStore();

    return useMutation({
        mutationFn: async (onboardingData) => {
            const response = await API.createOnboarding(onboardingData);
            if (!response || (response.status !== 200 && response.status !== 201)) {
                throw new Error('Failed to complete onboarding');
            }
            return response.data;
        },
        onSuccess: () => {
            // Show success notification
            notifications.show({
                title: 'Success',
                message: 'Onboarding completed successfully!',
                color: 'green',
            });

            // Reset store and close modal
            // resetStore();
            // closeModal();

            // Invalidate queries
            queryClient.invalidateQueries({ queryKey: ['onboarding', 'status'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to complete onboarding',
                color: 'red',
            });
        }
    });
};

/**
 * Hook to get full onboarding data
 * @param {boolean} enabled - Whether the query should run
 * @param {string} userId - Optional userId. If provided, uses super admin API
 * @returns {Object} React Query hook result
 */
export const useGetFullOnboardingData = (enabled = true, userId = null) => {
    return useQuery({
        queryKey: userId ? ['onboarding', 'full', userId] : ['onboarding', 'full'],
        queryFn: async () => {
            try {
                let response;
                if (userId) {
                    // Super admin API: GET /api/superadmin/onboarding/{userId}
                    response = await API.getSuperAdminOnboardingData(userId);
                } else {
                    // Regular user API: GET /api/onboarding
                    response = await API.getFullOnboardingData();
                }
                
                if (response && response.data) {
                    return response.data;
                }
                return response;
            } catch (error) {
                if (error.response?.status === 502) {
                    console.error('502 Bad Gateway: Backend service is not responding');
                    throw new Error('Backend service is temporarily unavailable. Please try again later.');
                }
                throw error;
            }
        },
        enabled: enabled,
        retry: false,
        refetchOnMount: true,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        staleTime: 0, // Always consider data stale, so it refetches on mount
        gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    });
};

/**
 * Hook to update user profile (Professional Details - Basic Information)
 * @param {string} userId - Optional userId. If provided, uses super admin API
 * @returns {Object} React Query mutation hook
 */
export const useUpdateUserProfile = (userId = null) => {
    const queryClient = useQueryClient();
    const { user: currentUser, setUser } = useAuth();

    return useMutation({
        mutationFn: async (profileData) => {
            let response;
            if (userId) {
                // Super admin API: PATCH /api/superadmin/users/{userId}
                response = await API.editUser(userId, profileData);
            } else {
                // Regular user API: PATCH /api/users/profile
                response = await API.updateUserProfile(profileData);
            }
            
            if (!response || response.status !== 200) {
                throw new Error('Failed to update profile');
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: userId ? 'User profile updated successfully!' : 'Profile updated successfully!',
            //     color: 'green',
            // });

            // Only update auth context if it's the current user (not admin editing another user)
            if (!userId && setUser && currentUser) {
                // Use user from response if available, otherwise merge variables with current user
                const updatedUser = data?.user 
                    ? { ...currentUser, ...data.user }
                    : { ...currentUser, ...variables };
                
                setUser(updatedUser);
                // Update localStorage to keep it in sync
                localStorage.setItem('userInfo', JSON.stringify(updatedUser));
            }

            // Invalidate queries to trigger immediate update
            if (userId) {
                // Invalidate both the specific user's onboarding data and the user list
                queryClient.invalidateQueries({ queryKey: ['onboarding', 'full', userId] });
                queryClient.invalidateQueries({ queryKey: ['user', userId] });
                queryClient.invalidateQueries({ queryKey: ['users'] });
            } else {
                queryClient.invalidateQueries({ queryKey: ['onboarding', 'full'] });
                queryClient.refetchQueries({ queryKey: ['onboarding', 'full'] });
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

/**
 * Hook to update onboarding data (Areas of Work, Documents, Opening Hours, etc.)
 * @param {string} userId - Optional userId. If provided, uses super admin API
 * @returns {Object} React Query mutation hook
 */
export const useUpdateOnboarding = (userId = null) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (onboardingData) => {
            let response;
            if (userId) {
                // Super admin API: PATCH /api/superadmin/onboarding/{userId}
                response = await API.updateSuperAdminOnboarding(userId, onboardingData);
            } else {
                // Regular user API: PATCH /api/onboarding
                response = await API.updateOnboarding(onboardingData);
            }
            
            if (!response || response.status !== 200) {
                throw new Error('Failed to update onboarding');
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: userId ? 'User onboarding updated successfully!' : 'Profile updated successfully!',
                color: 'green',
            });

            // Invalidate queries to trigger refetch
            if (userId) {
                // Invalidate both the specific user's onboarding data and the user list
                queryClient.invalidateQueries({ queryKey: ['onboarding', 'full', userId] });
                queryClient.invalidateQueries({ queryKey: ['user', userId] });
                queryClient.invalidateQueries({ queryKey: ['users'] });
            } else {
                queryClient.invalidateQueries({ queryKey: ['onboarding', 'full'] });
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