import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import * as API from "../API";

// ============= Listing Base Hooks =============
export const useCreateListing = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data, isDraft = false) => {
            const response = await API.createListing(data, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create listing");
            }
            return response.data;
        },
        onSuccess: (data) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Listing created successfully',
            //     color: 'green',
            // });
            // queryClient.invalidateQueries({ queryKey: ['listings'] });
            return data;
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create listing',
                color: 'red',
            });
        }
    });
};

export const useGetListing = (id) => {
    return useQuery({
        queryKey: ['listing', id],
        queryFn: async () => {
            const response = await API.getListingById(id);
            return response.data;
        },
        enabled: !!id,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

export const useUpdateListing = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data, isDraft }) => {
            const response = await API.updateListing(id, data, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update listing");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Listing updated successfully',
            //     color: 'green',
            // });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.id] });
            // queryClient.invalidateQueries({ queryKey: ['listings'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update listing',
                color: 'red',
            });
        }
    });
};

export const usePublishListing = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.publishListing(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to publish listing");
            }
            return response.data;
        },
    });
};

export const useDeleteListing = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await API.deleteListing(id);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete listing");
            }
            return response.data;
        },
        onSuccess: () => {
            notifications.show({
                title: 'Success',
                message: 'Listing deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['listings'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete listing',
                color: 'red',
            });
        }
    });
};

// ============= Media Hooks =============
export const useGetMedia = (listingId) => {
    return useQuery({
        queryKey: ['media', listingId],
        queryFn: async () => {
            const response = await API.getListingMedia(listingId);
            return response.data?.data || [];
        },
        enabled: !!listingId,
    });
};

export const useUploadMedia = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, imageUrl }) => {
            const response = await API.addMedia(listingId, imageUrl);
            if (!response || response.status !== 201) {
                throw new Error("Failed to upload media");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Image uploaded successfully',
            //     color: 'green',
            // });
            // queryClient.invalidateQueries({ queryKey: ['media', variables.listingId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to upload image',
                color: 'red',
            });
        }
    });
};

export const useDeleteMedia = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, mediaId }) => {
            const response = await API.removeMedia(listingId, mediaId);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete media");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Image deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['media', variables.listingId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete image',
                color: 'red',
            });
        }
    });
};

// ============= Overview Hooks =============
export const useGetOverview = (listingId) => {
    return useQuery({
        queryKey: ['overview', listingId],
        queryFn: async () => {
            const response = await API.getOverview(listingId);
            return response.data?.data;
        },
        enabled: !!listingId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

export const useCreateOverview = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, stepData }) => {
            const response = await API.createOverview(listingId, stepData);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create overview");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Overview created successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['overview', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create overview',
                color: 'red',
            });
        }
    });
};

export const useUpdateOverview = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, stepData }) => {
            const response = await API.updateOverview(listingId, stepData);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update overview");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Overview updated successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['overview', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update overview',
                color: 'red',
            });
        }
    });
};

// ============= Views Hooks =============
export const useGetViews = (listingId) => {
    return useQuery({
        queryKey: ['views', listingId],
        queryFn: async () => {
            const response = await API.getListingViews(listingId);
            return response.data?.data || [];
        },
        enabled: !!listingId,
    });
};

export const useCreateViews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, views, isDraft = false }) => {
            const response = await API.createViews(listingId, views, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create views");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['views', variables.listingId] });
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

export const useUpdateViews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, views, isDraft = false }) => {
            const response = await API.updateViews(listingId, views, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update views");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['views', variables.listingId] });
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

// Similar updates for rooms, building, stayTypes, and documents hooks

// ============= Rooms Hooks =============
export const useGetRooms = (listingId) => {
    return useQuery({
        queryKey: ['rooms', listingId],
        queryFn: async () => {
            const response = await API.getListingRooms(listingId);
            return response.data?.data || [];
        },
        enabled: !!listingId,
    });
};

export const useCreateRooms = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, rooms, isDraft = false }) => {
            const response = await API.createRooms(listingId, rooms, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create rooms");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Rooms created successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['rooms', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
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

export const useUpdateRooms = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, rooms, isDraft = false }) => {
            const response = await API.updateRooms(listingId, rooms, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update rooms");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Rooms updated successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['rooms', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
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

export const useDeleteRoom = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ listingId, roomId }) => API.deleteRoom(listingId, roomId),
        onSuccess: (data, variables) => {
            // Invalidate rooms query to refresh the list
            queryClient.invalidateQueries(['rooms', variables.listingId]);
        },
        onError: (error) => {
            console.error('Delete room error:', error);
        }
    });
};

// ============= Building Hooks =============
export const useGetBuilding = (listingId) => {
    return useQuery({
        queryKey: ['building', listingId],
        queryFn: async () => {
            const response = await API.getBuildingData(listingId);
            return response.data?.data;
        },
        enabled: !!listingId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

export const useCreateBuilding = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, buildingData, isDraft = false }) => {
            const response = await API.createBuildingData(listingId, buildingData, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create building data");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Building data created successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['building', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create building data',
                color: 'red',
            });
        }
    });
};

export const useUpdateBuilding = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, buildingData, isDraft = false }) => {
            const response = await API.updateBuildingData(listingId, buildingData, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update building data");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Building data updated successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['building', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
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

// ============= Stay Types Hooks =============
export const useGetStayTypes = (listingId) => {
    return useQuery({
        queryKey: ['stayTypes', listingId],
        queryFn: async () => {
            const response = await API.getStayTypeData(listingId);
            return response.data?.data || [];
        },
        enabled: !!listingId,
    });
};

export const useCreateStayTypes = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, stayTypeData, isDraft = false }) => {
            const response = await API.createStayTypeData(listingId, stayTypeData, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create stay type data");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Stay type data created successfully',
            //     color: 'green',
            // });
            // queryClient.invalidateQueries({ queryKey: ['stayTypes', variables.listingId] });
            queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create stay type data',
                color: 'red',
            });
        }
    });
};

export const useAddSingleStayType = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, stayTypeData, isDraft = false }) => {
            const response = await API.addSingleStayType(listingId, stayTypeData, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to add stay type");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Stay type added successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['stayTypes', variables.listingId] });
            queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
        },
        onError: (error) => {
            // notifications.show({
            //     title: 'Error',
            //     message: error.response?.data?.message || 'Failed to add stay type',
            //     color: 'red',
            // });
        }
    });
};

export const useUpdateStayType = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, stayTypeId, stayTypeData, isDraft = false }) => {
            const response = await API.updateStayTypeData(listingId, stayTypeId, stayTypeData, isDraft = false);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update stay type");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Stay type updated successfully',
            //     color: 'green',
            // });
            queryClient.invalidateQueries({ queryKey: ['stayTypes', variables.listingId] });
            // queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
        },
        onError: (error) => {
            // notifications.show({
            //     title: 'Error',
            //     message: error.response?.data?.message || 'Failed to update stay type',
            //     color: 'red',
            // });
        }
    });
};

export const useDeleteStayType = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, stayTypeId }) => {
            const response = await API.deleteStayType(listingId, stayTypeId);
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
            queryClient.invalidateQueries({ queryKey: ['stayTypes', variables.listingId] });
            queryClient.invalidateQueries({ queryKey: ['listing', variables.listingId] });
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

// ============= Listing Management Hooks =============
export const useGetAllListings = (params) => {
    return useQuery({
        queryKey: ['listings', 'all', params],
        queryFn: async () => {
            const response = await API.getAllListings(params);
            return response.data;
        },
    });
};

export const useGetUserListings = (params) => {
    return useQuery({
        queryKey: ['listings', 'user', params],
        queryFn: async () => {
            const response = await API.getUserListings(params);
            return response.data;
        },
    });
};

export const useGetPublishedListings = (params) => {
    return useQuery({
        queryKey: ['listings', 'published', params],
        queryFn: async () => {
            const response = await API.getPublishedListings(params);
            return response.data;
        },
    });
};

export const useUpdateApprovalStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, approvalStatus }) => {
            const response = await API.updateApprovalStatus(id, { approvalStatus });
            if (!response || response.status !== 200) {
                throw new Error("Failed to update approval status");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: `Listing ${variables.approvalStatus} successfully`,
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['listing', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['listings'] });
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

// ============= Document Hooks =============
export const useGetDocuments = (listingId) => {
    return useQuery({
        queryKey: ['documents', listingId],
        queryFn: async () => {
            const response = await API.getListingDocuments(listingId);
            return response.data?.data || [];
        },
        enabled: !!listingId,
    });
};

export const useCreateDocuments = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, documents, isDraft = false }) => {
            const response = await API.createDocuments(listingId, documents, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create documents");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['documents', variables.listingId] });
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

export const useUpdateDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, documentId, documentData }) => {
            const response = await API.updateDocument(listingId, documentId, documentData);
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
            queryClient.invalidateQueries({ queryKey: ['documents', variables.listingId] });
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

export const useDeleteDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ listingId, documentId }) => {
            const response = await API.deleteDocument(listingId, documentId);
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
            queryClient.invalidateQueries({ queryKey: ['documents', variables.listingId] });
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