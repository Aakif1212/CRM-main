import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import * as API from "../API";

// ============= Project Base Hooks =============
export const useCreateProject = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await API.createProject(data);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create project");
            }
            return response.data;
        },
        onSuccess: (data) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Project created successfully',
            //     color: 'green',
            // });
            // queryClient.invalidateQueries({ queryKey: ['projects'] });
            return data;
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create project',
                color: 'red',
            });
        }
    });
};

export const useGetProject = (id) => {
    return useQuery({
        queryKey: ['project', id],
        queryFn: async () => {
            const response = await API.getProjectById(id);
            return response.data;
        },
        enabled: !!id,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

export const useUpdateProject = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.updateProject(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update project");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            // notifications.show({
            //     title: 'Success',
            //     message: 'Project updated successfully',
            //     color: 'green',
            // });
            // queryClient.invalidateQueries({ queryKey: ['project', variables.id] });
            // queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to update project',
                color: 'red',
            });
        }
    });
};

export const usePublishProject = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.publishProject(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to publish project");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Project published successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['project', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to publish project',
                color: 'red',
            });
        }
    });
};

export const useDeleteProject = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await API.deleteProject(id);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete project");
            }
            return response.data;
        },
        onSuccess: () => {
            notifications.show({
                title: 'Success',
                message: 'Project deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to delete project',
                color: 'red',
            });
        }
    });
};

// ============= Media Hooks for Projects =============
export const useGetProjectMedia = (projectId) => {
    return useQuery({
        queryKey: ['projectMedia', projectId],
        queryFn: async () => {
            const response = await API.getProjectMedia(projectId);
            return response.data?.data || [];
        },
        enabled: !!projectId,
    });
};

export const useUploadProjectMedia = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, imageUrl }) => {
            const response = await API.addProjectMedia(projectId, imageUrl);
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
            // queryClient.invalidateQueries({ queryKey: ['projectMedia', variables.projectId] });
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

export const useDeleteProjectMedia = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, mediaId }) => {
            const response = await API.removeProjectMedia(projectId, mediaId);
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
            queryClient.invalidateQueries({ queryKey: ['projectMedia', variables.projectId] });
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

// ============= Overview Hooks for Projects =============
export const useGetProjectOverview = (projectId) => {
    return useQuery({
        queryKey: ['projectOverview', projectId],
        queryFn: async () => {
            const response = await API.getProjectOverview(projectId);
            return response.data?.data;
        },
        enabled: !!projectId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};

export const useCreateProjectOverview = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, stepData }) => {
            const response = await API.createProjectOverview(projectId, stepData);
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
            // queryClient.invalidateQueries({ queryKey: ['projectOverview', variables.projectId] });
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

export const useUpdateProjectOverview = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, stepData }) => {
            const response = await API.updateProjectOverview(projectId, stepData);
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
            // queryClient.invalidateQueries({ queryKey: ['projectOverview', variables.projectId] });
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

// ============= Buildings Hooks for Projects =============
export const useGetProjectBuildings = (projectId) => {
    return useQuery({
        queryKey: ['projectBuildings', projectId],
        queryFn: async () => {
            const response = await API.getProjectBuildings(projectId);
            return response.data?.data || [];
        },
        enabled: !!projectId,
    });
};

export const useCreateProjectBuildings = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, buildings, isDraft }) => {
            const response = await API.createProjectBuildings(projectId, buildings, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create buildings");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectBuildings', variables.projectId] });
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

export const useUpdateProjectBuilding = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, buildingId, data, isDraft }) => {
            const response = await API.updateProjectBuilding(projectId, buildingId, data, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update building");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectBuildings', variables.projectId] });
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

export const useDeleteProjectBuilding = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, buildingId }) => {
            const response = await API.deleteProjectBuilding(projectId, buildingId);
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
            queryClient.invalidateQueries({ queryKey: ['projectBuildings', variables.projectId] });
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

// ============= Views Hooks for Projects =============
export const useGetProjectViews = (projectId) => {
    return useQuery({
        queryKey: ['projectViews', projectId],
        queryFn: async () => {
            const response = await API.getProjectViews(projectId);
            return response.data?.data || [];
        },
        enabled: !!projectId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });
};

export const useCreateProjectViews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, views, isDraft = false }) => {
            const response = await API.createProjectViews(projectId, views, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create views");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectViews', variables.projectId] });
        },
        onError: (error) => {
            notifications.show({
                title: 'Error',
                message: error.response?.data?.message || 'Failed to create views',
                color: 'red',
            });
        },
    });
};

export const useUpdateProjectViews = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, views, isDraft = false }) => {
            const response = await API.updateProjectViews(projectId, views, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update views");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectViews', variables.projectId] });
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

// ============= Units Hooks for Projects =============
export const useGetProjectUnits = (projectId, params) => {
    return useQuery({
        queryKey: ['projectUnits', projectId, params],
        queryFn: async () => {
            const response = await API.getProjectUnits(projectId, params);
            return response.data?.data || [];
        },
        enabled: !!projectId,
    });
};

export const useCreateProjectUnits = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, buildingId, units }) => {
            const response = await API.createProjectUnits(projectId, buildingId, units);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create units");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectUnits', variables.projectId] });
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

export const useUpdateProjectUnit = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, buildingId, units }) => {
            const response = await API.updateProjectUnit(projectId, buildingId, units);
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
            queryClient.invalidateQueries({ queryKey: ['projectUnits', variables.projectId] });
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

export const useDeleteProjectUnit = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, buildingId, unitIds }) => {
            const response = await API.deleteProjectUnit(projectId, buildingId, unitIds);
            if (!response || response.status !== 200) {
                throw new Error("Failed to delete unit");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: 'Unit deleted successfully',
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['projectUnits', variables.projectId] });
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

// ============= Timeline Hooks for Projects =============
export const useGetProjectTimeline = (projectId) => {
    return useQuery({
        queryKey: ['projectTimeline', projectId],
        queryFn: async () => {
            const response = await API.getProjectTimeline(projectId);
            return response.data?.data || [];
        },
        enabled: !!projectId,
    });
};

export const useCreateProjectTimeline = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, milestones, isDraft = false }) => {
            const response = await API.createProjectTimeline(projectId, milestones, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create timeline");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectTimeline', variables.projectId] });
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

export const useUpdateProjectMilestone = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, milestoneId, data, isDraft = false }) => {
            const response = await API.updateProjectMilestone(projectId, milestoneId, data, isDraft);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update milestone");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectTimeline', variables.projectId] });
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


export const useDeleteProjectMilestone = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, milestoneId }) => {
            const response = await API.deleteProjectMilestone(projectId, milestoneId);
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
            queryClient.invalidateQueries({ queryKey: ['projectTimeline', variables.projectId] });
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

// ============= Documents Hooks for Projects =============
export const useGetProjectDocuments = (projectId) => {
    return useQuery({
        queryKey: ['projectDocuments', projectId],
        queryFn: async () => {
            const response = await API.getProjectDocuments(projectId);
            return response.data?.data || [];
        },
        enabled: !!projectId,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });
};

export const useCreateProjectDocuments = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, documents, isDraft = false }) => {
            const response = await API.createProjectDocuments(projectId, documents, isDraft);
            if (!response || response.status !== 201) {
                throw new Error("Failed to create documents");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['projectDocuments', variables.projectId] });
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

export const useUpdateProjectDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, documentId, data }) => {
            const response = await API.updateProjectDocument(projectId, documentId, data);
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
            queryClient.invalidateQueries({ queryKey: ['projectDocuments', variables.projectId] });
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

export const useDeleteProjectDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, documentId }) => {
            const response = await API.deleteProjectDocument(projectId, documentId);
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
            queryClient.invalidateQueries({ queryKey: ['projectDocuments', variables.projectId] });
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

// ============= Project Management Hooks =============
export const useGetAllProjects = (params) => {
    return useQuery({
        queryKey: ['projects', 'all', params],
        queryFn: async () => {
            const response = await API.getAllProjects(params);
            return response.data;
        },
    });
};

export const useGetUserProjects = (params) => {
    return useQuery({
        queryKey: ['projects', 'user', params],
        queryFn: async () => {
            const response = await API.getUserProjects(params);
            return response.data;
        },
    });
};

export const useGetPublishedProjects = (params) => {
    return useQuery({
        queryKey: ['projects', 'published', params],
        queryFn: async () => {
            const response = await API.getPublishedProjects(params);
            return response.data;
        },
    });
};

export const useUpdateProjectApprovalStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await API.updateProjectApprovalStatus(id, data);
            if (!response || response.status !== 200) {
                throw new Error("Failed to update approval status");
            }
            return response.data;
        },
        onSuccess: (data, variables) => {
            notifications.show({
                title: 'Success',
                message: `Project approval status updated successfully`,
                color: 'green',
            });
            queryClient.invalidateQueries({ queryKey: ['project', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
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