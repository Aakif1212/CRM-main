// hooks/useSuperAdmin.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../API";
import { notification } from "../utils/notification";

const useSuperAdmin = () => {
    const queryClient = useQueryClient();

    // Get users query
    const useGetUsers = (search = "", page = 1, limit = 10, role = "all") => {
        return useQuery({
            queryKey: ["users", search, page, limit, role],
            queryFn: async () => {
                const response = await api.getUsers(search, page, limit, role);
                return response.data;
            },
            refetchOnMount: false, // Don't refetch if data is fresh
            refetchOnWindowFocus: false, // Don't refetch on window focus
            refetchOnReconnect: false, // Don't refetch on reconnect
        });
    };

    // Get single user query
    const useGetUserById = (userId) => {
        return useQuery({
            queryKey: ["user", userId],
            queryFn: async () => {
                const response = await api.getUserById(userId);
                return response.data;
            },
            enabled: !!userId,
            staleTime: 30 * 1000, // Consider data fresh for 30 seconds
            gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
            refetchOnMount: false, // Don't refetch on mount if data is fresh
            refetchOnWindowFocus: false, // Don't refetch on window focus
            refetchOnReconnect: true, // Only refetch on reconnect
        });
    };

    // Create user mutation
    const useCreateUser = () => {
        return useMutation({
            mutationFn: api.createUser,
            onSuccess: (data) => {
                notification("Success", data.data.message || "User created successfully", "green");
                queryClient.invalidateQueries(["users"]);
            },
            onError: (error) => {
                notification(
                    "Error",
                    error.response?.data?.message || "Failed to create user",
                    "red"
                );
            },
        });
    };

    // Update user mutation
    const useUpdateUser = () => {
        return useMutation({
            mutationFn: ({ userId, userData }) => api.editUser(userId, userData),
            onSuccess: (data) => {
                notification("Success", data.data.message || "User updated successfully", "green");
                queryClient.invalidateQueries(["users"]);
            },
            onError: (error) => {
                notification(
                    "Error",
                    error.response?.data?.message || "Failed to update user",
                    "red"
                );
            },
        });
    };

    // Delete users mutation
    const useDeleteUsers = () => {
        return useMutation({
            mutationFn: api.deleteUser,
            onSuccess: (data) => {
                notification("Success", data.data.message || "Users deleted successfully", "green");
                queryClient.invalidateQueries(["users"]);
            },
            onError: (error) => {
                notification(
                    "Error",
                    error.response?.data?.message || "Failed to delete users",
                    "red"
                );
            },
        });
    };

    // Update user status mutation
    const useUpdateUserStatus = () => {
        return useMutation({
            mutationFn: api.bulkUpdateUserStatus,
            onSuccess: (data) => {
                notification("Success", data.data.message || "User status updated successfully", "green");
                queryClient.invalidateQueries(["users"]);
            },
            onError: (error) => {
                notification(
                    "Error",
                    error.response?.data?.message || "Failed to update user status",
                    "red"
                );
            },
        });
    };

    // Send bulk email mutation
    const useSendBulkEmail = () => {
        return useMutation({
            mutationFn: api.sendBulkEmail,
            onSuccess: (data) => {
                console.log("fucked")
                notification("Success", data.data.message || "Emails sent successfully", "green");
                queryClient.invalidateQueries(["bulkEmailHistory"]);
            },
            onError: (error) => {
                notification(
                    "Error",
                    error.response?.data?.message || "Failed to send emails",
                    "red"
                );
            },
        });
    };


    // Get bulk email history query
    const useGetBulkEmailHistory = (search = "", page = 1, limit = 10) => {
        return useQuery({
            queryKey: ["bulkEmailHistory", search, page, limit],
            queryFn: async () => {
                const response = await api.getBulkEmailHistory(search, page, limit);
                return response.data;
            },
        });
    };

    // Get dashboard data query
    const useGetDashboard = (filterType = 'current_month', dateRange = null) => {
        return useQuery({
            queryKey: ["dashboard", filterType, dateRange?.startDate, dateRange?.endDate],
            queryFn: async () => {
                const response = await api.getSuperAdminDashboard(filterType, dateRange);
                // API response structure: { status: 200, message: "...", data: { users, properties, dateRange } }
                // axios already extracts response.data, so response = { status, message, data }
                // We need to return the inner data object which contains users and properties
                return response?.data || response;
            },
            staleTime: 30 * 1000, // Consider data fresh for 30 seconds
            gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
            refetchOnMount: true, // Refetch on mount to ensure fresh data
            refetchOnWindowFocus: false, // Don't refetch on window focus
            refetchOnReconnect: true, // Only refetch on reconnect
        });
    };

    return {
        useGetUsers,
        useGetUserById,
        useCreateUser,
        useUpdateUser,
        useDeleteUsers,
        useUpdateUserStatus,
        useSendBulkEmail,
        useGetDashboard,
        useGetBulkEmailHistory
    };
};

export default useSuperAdmin;