import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import * as API from "../API";

// ============= Property Base Hooks =============
export const useCreateProperty = (userId = null) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            // If userId is provided, add it to the payload for admin creating listing for a user
            const payload = userId ? { ...data, userId } : data;
            const response = await API.createProperty(payload);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create property");
            }
            return response.data;
        },
        onSuccess: (data) => {
            // Invalidate all properties queries to refresh the list
            // This marks queries as stale, and active queries will refetch automatically
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            // Force refetch only for active queries (components that are currently mounted)
            queryClient.refetchQueries({
                queryKey: ['properties', 'all'],
                type: 'active' // Only refetch active queries
            });
            return data;
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create property',
                color: 'red',
            });
        }
    });
};

export const useGetProperty = (id) => {
    return useQuery({
        queryKey: ['property', id],
        queryFn: async () => {
            const response = await API.getPropertyById(id);
            return response.data;
        },
        enabled: !!id,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

export const useUpdateProperty = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.updateProperty(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update property");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // Invalidate property query to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['property', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            // Optional: Uncomment to show notifications
            // notifications.show({
            //     title: 'Success',
            //     message: 'Property updated successfully',
            //     color: 'green',
            // });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update property',
                color: 'red',
            });
        }
    });
};

export const usePublishProperty = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.publishProperty(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to publish property");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Property published successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['property', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to publish property',
                color: 'red',
            });
        }
    });
};

export const useDeleteProperty = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await API.deleteProperty(id);
            // DELETE requests can return 200 (OK) or 204 (No Content)
            if (!response || (response.status !== 200 && response.status !== 204)) {
                throw new Error("Failed to delete property");
            }
            return response.data;
        },
        onSuccess: () => {
            notifications.show({
                title: 'Success',
                message: 'Property deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete property',
                color: 'red',
            });
        }
    });
};

// Superadmin-specific hooks
export const useUpdateSuperAdminPropertyStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, status }) => {
            const response = await API.updateSuperAdminPropertyStatus(id, status);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update property status");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            const statusMessages = {
                'published': 'Property status updated to published successfully',
                'draft': 'Property status updated to draft successfully',
                'in_review': 'Property status updated to in review successfully',
                'inactive': 'Property status updated to inactive successfully',
            };
            notifications.show({
                title: 'Success',
                message: statusMessages[variables.status] || data?.message || 'Property status updated successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.id] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update property status',
                color: 'red',
            });
        }
    });
};

export const useDeleteSuperAdminProperty = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await API.deleteSuperAdminProperty(id);
            // DELETE requests can return 200 (OK) or 204 (No Content)
            if (!response || (response.status !== 200 && response.status !== 204)) {
                throw new Error("Failed to delete property");
            }
            return response.data;
        },
        onSuccess: () => {
            notifications.show({
                title: 'Success',
                message: 'Property deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete property',
                color: 'red',
            });
        }
    });
};

// Superadmin unit-specific hooks
export const useUpdateSuperAdminUnitStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ unitId, status }) => {
            const response = await API.updateSuperAdminUnitStatus(unitId, status);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update unit status");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            const statusMessages = {
                'published': 'Unit status updated to published successfully',
                'draft': 'Unit status updated to draft successfully',
                'in_review': 'Unit status updated to in review successfully',
                'inactive': 'Unit status updated to inactive successfully',
            };
            notifications.show({
                title: 'Success',
                message: statusMessages[variables.status] || data?.message || 'Unit status updated successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            queryClient.invalidateQueries({ queryKey: ['property'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update unit status',
                color: 'red',
            });
        }
    });
};

export const useDeleteSuperAdminUnit = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (unitId) => {
            const response = await API.deleteSuperAdminUnit(unitId);
            // DELETE requests can return 200 (OK) or 204 (No Content)
            if (!response || (response.status !== 200 && response.status !== 204)) {
                throw new Error("Failed to delete unit");
            }
            return response.data;
        },
        onSuccess: () => {
            notifications.show({
                title: 'Success',
                message: 'Unit deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete unit',
                color: 'red',
            });
        }
    });
};

export const useGetAllProperties = (params, options = {}) => {
    // Check if this is a drafts query - if so, don't use stale cache
    // Handle both "True" and "true" (case-insensitive)
    const isDraftParam = params?.isDraft;
    const isDraftsQuery = isDraftParam === 'True' ||
        isDraftParam === 'true' ||
        isDraftParam === 'TRUE' ||
        isDraftParam === true;

    // Check if this is a project view query (presentAs=unit or presentAs=whole)
    // These need fresh data when switching between views
    const isProjectViewQuery = params?.presentAs === 'unit' || params?.presentAs === 'whole';

    // Check if this is a count query (limit=1 and no page or page=1)
    const isCountQuery = params?.limit === 1 && (!params?.page || params?.page === 1);

    return useQuery({
        queryKey: ['properties', 'all', params],
        queryFn: async () => {
            const response = await API.getAllProperties(params);
            return response.data;
        },
        // For drafts and project view queries, ensure fresh data and don't use stale cache
        // For count queries, use longer staleTime to prevent unnecessary refetches
        // For regular queries, use 5 minutes staleTime to cache data during tab switches
        staleTime: (isDraftsQuery || isProjectViewQuery) ? 0 : (isCountQuery ? 10 * 60 * 1000 : (options.staleTime !== undefined ? options.staleTime : 5 * 60 * 1000)),
        gcTime: (isDraftsQuery || isProjectViewQuery) ? 0 : (isCountQuery ? 30 * 60 * 1000 : undefined), // Keep count queries in cache longer
        refetchOnMount: (isDraftsQuery || isProjectViewQuery) ? true : (options.refetchOnMount !== undefined ? options.refetchOnMount : false), // Refetch on mount for draft/project view queries
        refetchOnWindowFocus: false, // Don't refetch on window focus
        refetchOnReconnect: false, // Don't refetch on reconnect
        structuralSharing: false, // Disable structural sharing for project view queries to ensure fresh data
        ...options, // Merge any additional options (options can override defaults)
    });
};

export const useGetSuperAdminProperties = (params, options = {}) => {
    // Check if this is a drafts query - if so, don't use stale cache
    // Handle both "True" and "true" (case-insensitive)
    const isDraftParam = params?.isDraft;
    const isDraftsQuery = isDraftParam === 'True' ||
        isDraftParam === 'true' ||
        isDraftParam === 'TRUE' ||
        isDraftParam === true;

    // Check if this is a unit query (presentAs=unit) or whole query (presentAs=whole)
    // Both need fresh data when switching between views
    const isUnitQuery = params?.presentAs === 'unit';
    const isWholeQuery = params?.presentAs === 'whole';
    const isProjectViewQuery = isUnitQuery || isWholeQuery;

    // Check if this is a count query (limit=1 and no page or page=1)
    const isCountQuery = params?.limit === 1 && (!params?.page || params?.page === 1);

    return useQuery({
        queryKey: ['properties', 'superadmin', params],
        queryFn: async () => {
            const response = await API.getSuperAdminProperties(params);
            return response.data;
        },
        // For drafts and project view queries (unit/whole), ensure fresh data and don't use stale cache
        // For count queries, use longer staleTime to prevent unnecessary refetches
        // For regular queries, use 5 minutes staleTime to cache data during tab switches
        staleTime: (isDraftsQuery || isProjectViewQuery) ? 0 : (isCountQuery ? 10 * 60 * 1000 : (options.staleTime !== undefined ? options.staleTime : 5 * 60 * 1000)),
        gcTime: (isDraftsQuery || isProjectViewQuery) ? 0 : (isCountQuery ? 30 * 60 * 1000 : undefined), // Keep count queries in cache longer
        refetchOnMount: (isDraftsQuery || isProjectViewQuery) ? true : (options.refetchOnMount !== undefined ? options.refetchOnMount : false), // Refetch on mount for draft/project view queries
        refetchOnWindowFocus: false, // Don't refetch on window focus
        refetchOnReconnect: false, // Don't refetch on reconnect
        structuralSharing: true, // Use structural sharing to prevent unnecessary re-renders
        ...options, // Merge any additional options (options can override defaults)
    });
};

export const useGetUserProperties = (params) => {
    return useQuery({
        queryKey: ['properties', 'user', params],
        queryFn: async () => {
            const response = await API.getUserProperties(params);
            return response.data;
        },
    });
};

export const useGetPublishedProperties = (params) => {
    return useQuery({
        queryKey: ['properties', 'published', params],
        queryFn: async () => {
            const response = await API.getPublishedProperties(params);
            return response.data;
        },
    });
};

export const useUpdatePropertyApprovalStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.updatePropertyApprovalStatus(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update approval status");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Approval status updated successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['property', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update approval status',
                color: 'red',
            });
        }
    });
};

// ============= Media Hooks =============
export const useGetPropertyMedia = (propertyId) => {
    return useQuery({
        queryKey: ['propertyMedia', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyMedia(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
    });
};

export const useUploadPropertyMedia = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, imageUrl }) => {
            const response = await API.addPropertyMedia(propertyId, imageUrl);
            if (!response || response.status !== 201) {
                throw new Error("Failed to upload media");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // Optional notifications
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to upload media',
                color: 'red',
            });
        }
    });
};

export const useDeletePropertyMedia = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, mediaId }) => {
            const response = await API.removePropertyMedia(propertyId, mediaId);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete media");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Media item deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyMedia', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete media',
                color: 'red',
            });
        }
    });
};

// ============= Views Hooks =============
export const useGetPropertyViews = (propertyId) => {
    return useQuery({
        queryKey: ['propertyViews', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyViews(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });
};

export const useCreatePropertyViews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, views, isDraft = false }) => {
            const response = await API.createPropertyViews(propertyId, views, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create views");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyViews', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create views',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyViews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, views, isDraft = false }) => {
            const response = await API.updatePropertyViews(propertyId, views, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update views");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyViews', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update views',
                color: 'red',
            });
        }
    });
};

// ============= Documents Hooks =============
export const useGetPropertyDocuments = (propertyId) => {
    return useQuery({
        queryKey: ['propertyDocuments', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyDocuments(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });
};

export const useCreatePropertyDocuments = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, documents, isDraft = false }) => {
            const response = await API.createPropertyDocuments(propertyId, documents, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create documents");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyDocuments', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create documents',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, documentId, documentData }) => {
            const response = await API.updatePropertyDocument(propertyId, documentId, documentData);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update document");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Document updated successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyDocuments', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update document',
                color: 'red',
            });
        }
    });
};

export const useDeletePropertyDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, documentId }) => {
            const response = await API.deletePropertyDocument(propertyId, documentId);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete document");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Document deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyDocuments', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete document',
                color: 'red',
            });
        }
    });
};

// ============= Buildings Hooks =============
export const useGetPropertyBuildings = (propertyId) => {
    return useQuery({
        queryKey: ['propertyBuildings', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyBuildings(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });
};

export const useCreatePropertyBuildings = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingsData, isDraft = false }) => {
            const response = await API.createPropertyBuildings(propertyId, buildingsData, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create buildings");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyBuildings', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create buildings',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyBuilding = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingId, data, isDraft = false }) => {
            const response = await API.updatePropertyBuilding(propertyId, buildingId, data, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update building");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyBuildings', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update building',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyBuildingData = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingData, isDraft = false }) => {
            const response = await API.updatePropertyBuildingData(propertyId, buildingData, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update building data");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyBuildings', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update building data',
                color: 'red',
            });
        }
    });
};

export const useDeletePropertyBuilding = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingId }) => {
            const response = await API.deletePropertyBuilding(propertyId, buildingId);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete building");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Building deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyBuildings', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete building',
                color: 'red',
            });
        }
    });
};

// ============= Rooms Hooks (Listing-specific) =============
export const useGetPropertyRooms = (propertyId) => {
    return useQuery({
        queryKey: ['propertyRooms', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyRooms(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
    });
};

export const useCreatePropertyRooms = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, rooms, isDraft = false }) => {
            const response = await API.createPropertyRooms(propertyId, rooms, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create rooms");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyRooms', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create rooms',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyRooms = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, rooms, isDraft = false }) => {
            const response = await API.updatePropertyRooms(propertyId, rooms, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update rooms");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyRooms', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update rooms',
                color: 'red',
            });
        }
    });
};

export const useDeletePropertyRoom = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ propertyId, roomId }) => API.deletePropertyRoom(propertyId, roomId),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries(['propertyRooms', variables.propertyId]);
        },
        onError: (error) => {
            console.error('Delete room error:', error);
        }
    });
};

// ============= Stay Types Hooks (Listing-specific) =============
export const useGetPropertyStayTypes = (propertyId) => {
    return useQuery({
        queryKey: ['propertyStayTypes', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyStayTypes(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
    });
};

export const useCreatePropertyStayTypes = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, stayTypeData, isDraft = false }) => {
            const response = await API.createPropertyStayTypes(propertyId, stayTypeData, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create stay types");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyStayTypes', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create stay types',
                color: 'red',
            });
        }
    });
};

export const useAddSinglePropertyStayType = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, stayTypeData }) => {
            const response = await API.addSinglePropertyStayType(propertyId, stayTypeData);
            if (!response || response.status !== 201) {
                throw new Error("Failed to add stay type");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyStayTypes', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            // Silent error handling or custom error
        }
    });
};

export const useUpdatePropertyStayType = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, stayTypeId, stayTypeData, isDraft = false }) => {
            const response = await API.updatePropertyStayType(propertyId, stayTypeId, stayTypeData, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update stay type");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyStayTypes', variables.propertyId] });
        },
        onError: (error) => {
            // Silent error handling
        }
    });
};

export const useDeletePropertyStayType = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, stayTypeId }) => {
            const response = await API.deletePropertyStayType(propertyId, stayTypeId);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete stay type");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Stay type deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyStayTypes', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete stay type',
                color: 'red',
            });
        }
    });
};

// ============= Units Hooks (Project-specific) =============
export const useGetPropertyUnits = (propertyId, params) => {
    return useQuery({
        queryKey: ['propertyUnits', propertyId, params],
        queryFn: async () => {
            const response = await API.getPropertyUnits(propertyId, params);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
    });
};

export const useCreatePropertyUnits = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingId, units }) => {
            const response = await API.createPropertyUnits(propertyId, buildingId, units);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create units");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyUnits', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create units',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyUnit = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingId, units }) => {
            const response = await API.updatePropertyUnit(propertyId, buildingId, units);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update unit");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Unit updated successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyUnits', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update unit',
                color: 'red',
            });
        }
    });
};

export const useDeletePropertyUnits = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, buildingId, unitIds }) => {
            const response = await API.deletePropertyUnits(propertyId, buildingId, unitIds);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete units");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Unit deleted successfully',
                color: 'green',
            });
            // Invalidate both property units and properties queries to refresh the list
            queryClient.invalidateQueries({ queryKey: ['propertyUnits', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete units',
                color: 'red',
            });
        }
    });
};

// ============= Timeline Hooks (Project-specific) =============
export const useGetPropertyTimeline = (propertyId) => {
    return useQuery({
        queryKey: ['propertyTimeline', propertyId],
        queryFn: async () => {
            const response = await API.getPropertyTimeline(propertyId);
            return response.data?.data || [];
        },
        enabled: !!propertyId,
    });
};

export const useCreatePropertyTimeline = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, milestones, isDraft = false }) => {
            const response = await API.createPropertyTimeline(propertyId, milestones, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create timeline");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyTimeline', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create timeline',
                color: 'red',
            });
        }
    });
};

export const useUpdatePropertyMilestone = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, milestoneId, data, isDraft = false }) => {
            const response = await API.updatePropertyMilestone(propertyId, milestoneId, data, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update milestone");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['propertyTimeline', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['property', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update milestone',
                color: 'red',
            });
        }
    });
};

export const useDeletePropertyMilestone = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ propertyId, milestoneId }) => {
            const response = await API.deletePropertyMilestone(propertyId, milestoneId);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete milestone");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Milestone deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['propertyTimeline', variables.propertyId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete milestone',
                color: 'red',
            });
        }
    });
};