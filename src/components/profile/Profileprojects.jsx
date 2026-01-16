import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryParams, StringParam } from 'use-query-params';
import { Select } from '@mantine/core';
import { IoChevronDown } from 'react-icons/io5';
import PropertiesCard from '../properties/PropertiesCard';
import classes from '../../styles/Demo.module.css';
import { GoHome } from "react-icons/go";
import { FiDollarSign } from "react-icons/fi";
import { SlEnergy } from "react-icons/sl";
import { IoEyeOutline } from "react-icons/io5";
import { useGetAllProperties, useGetSuperAdminProperties, useDeleteProperty, useDeleteSuperAdminProperty } from '../../hooks/useProperties';
import { transformPropertyData } from '../../utils/transformPropertyData';
import NotFound from '../shared/NotFound';
import { useAuth } from '../../providers/AuthProvider';
import DeleteListingsModal from "../modal/DeleteListingsModal";
import BulkActionsBar from '../shared/BulkActionsBar';

const ProfileProjects = ({ user, userId, isAdminView = false }) => {
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const isSuperAdmin = currentUser?.role === 'superadmin';
    const [query, setQuery] = useQueryParams({
        status: StringParam,
    });

    // State for delete modal
    const [deleteModalOpened, setDeleteModalOpened] = useState(false);
    const [currentListingForModal, setCurrentListingForModal] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // State for selected projects
    const [selectedProjects, setSelectedProjects] = useState(new Set());

    // Delete hooks
    const deleteProperty = isSuperAdmin ? useDeleteSuperAdminProperty() : useDeleteProperty();

    const statusFilter = query.status || 'all';

    const statusOptions = [
        { value: 'all', label: 'All Status' },
        { value: 'published', label: 'Published' },
        { value: 'in_review', label: 'In Review' },
        { value: 'draft', label: 'Draft' },
    ];

    const handleFilterChange = (key, value) => {
        setQuery({
            [key]: value !== 'all' ? value : undefined,
        });
    };

    // Build API params for stats - always fetch all projects (no status filter)
    const statsApiParams = useMemo(() => {
        const params = {
        propertyCategory: 'project',
        page: 1,
            limit: 100,
    };

        // For super admin: add userId if viewing another user's profile
    if (isSuperAdmin) {
        if (isAdminView && userId) {
                params.userId = userId;
        }
        } else if (isAdminView && userId) {
            params.userId = userId;
        }

        return params;
    }, [isSuperAdmin, isAdminView, userId]);

    // Build API params for filtered list - includes status filter
    const apiParams = useMemo(() => {
        const params = {
            propertyCategory: 'project',
            page: 1,
            limit: 100,
        };

        // Add status filter to API params if not 'all'
        if (statusFilter !== 'all') {
            if (statusFilter === 'draft') {
                params.isDraft = 'true';
            } else {
                params.status = statusFilter;
            }
        }

        // For super admin: add userId if viewing another user's profile
        if (isSuperAdmin) {
            if (isAdminView && userId) {
                params.userId = userId;
            }
    } else if (isAdminView && userId) {
            params.userId = userId;
    }

        return params;
    }, [statusFilter, isSuperAdmin, isAdminView, userId]);

    // Use superadmin API for superadmin, regular API for others
    const usePropertiesHook = isSuperAdmin ? useGetSuperAdminProperties : useGetAllProperties;
    
    // Fetch all projects for stats (no status filter)
    const { data: statsApiData, isLoading: statsLoading, refetch: refetchStats } = usePropertiesHook(statsApiParams, {
        staleTime: 5 * 60 * 1000,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        gcTime: 10 * 60 * 1000,
    });

    // Fetch filtered projects for list (with status filter)
    const { data: apiData, isLoading, isFetching, error, refetch } = usePropertiesHook(apiParams, {
        staleTime: 5 * 60 * 1000,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        gcTime: 10 * 60 * 1000,
    });

    // Transform stats API data (all projects)
    const allTransformedProjects = statsApiData?.data?.properties 
        ? statsApiData.data.properties.map(transformPropertyData)
        : [];

    // Transform filtered API data (for list)
    const transformedProjects = apiData?.data?.properties 
        ? apiData.data.properties.map(transformPropertyData)
        : [];

    // Client-side filtering as fallback
    const filteredProjects = transformedProjects.filter(project => {
        // Status filter - ensure correct filtering
        if (statusFilter !== 'all') {
            if (statusFilter === 'draft') {
                const isDraft = project.isDraft === true || 
                               project.isDraft === 'true' || 
                               project.isDraft === 'True' ||
                               project.isDraft === 'TRUE';
                if (!isDraft) {
                    return false;
                }
            } else {
                const projectStatus = project.status?.toLowerCase() || '';
                const expectedStatus = statusFilter.toLowerCase();
                
                if (expectedStatus === 'published') {
                    if (projectStatus === 'in_review' || projectStatus === 'in review') {
                        return false;
                    }
                    if (projectStatus !== 'published') {
                        if (!(project.isPublished === true || project.isPublished === 'true')) {
                            return false;
            }
                        if (projectStatus && projectStatus !== 'published') {
                return false;
            }
        }
                } else if (expectedStatus === 'in_review') {
                    if (projectStatus !== 'in_review' && projectStatus !== 'in review') {
                        return false;
                    }
                } else {
                    if (projectStatus !== expectedStatus) {
                return false;
                    }
                }
            }
        }

        return true;
    });

    // Calculate stats from all projects (unfiltered)
    const stats = {
        total: allTransformedProjects.length,
        active: allTransformedProjects.filter(p => p.status?.toLowerCase() === 'published' || p.isPublished).length,
        boosted: allTransformedProjects.filter(p => (p.metrics?.boostSpend || 0) > 0).length,
        totalViews: allTransformedProjects.reduce((sum, p) => sum + (p.metrics?.views || 0), 0),
    };

    // Format views for display
    const formatViews = (views) => {
        if (views >= 1000) {
            return `${(views / 1000).toFixed(1)}k`;
        }
        return views.toString();
    };

    // Show loading state when fetching filtered data (initial load or filter change)
    const showListLoading = isLoading || (isFetching && !apiData);

    // Handle select project
    const handleSelectProject = (projectId) => {
        setSelectedProjects(prev => {
            const newSet = new Set(prev);
            if (newSet.has(projectId)) {
                newSet.delete(projectId);
            } else {
                newSet.add(projectId);
            }
            return newSet;
        });
    };

    // Handle share project - copy link to clipboard
    const handleShareProject = async (project) => {
        try {
            const projectId = project.id;
            const shareUrl = `${window.location.origin}/project/${projectId}`;
            await navigator.clipboard.writeText(shareUrl);
            // You can add a toast notification here if you have one
            console.log('Project link copied to clipboard:', shareUrl);
        } catch (error) {
            console.error('Failed to copy link to clipboard:', error);
        }
    };

    // Handle select all
    const handleSelectAll = () => {
        const allIds = filteredProjects.map(project => project.id).filter(Boolean);

        if (selectedProjects.size === allIds.length && allIds.every(id => selectedProjects.has(id))) {
            setSelectedProjects(new Set());
        } else {
            setSelectedProjects(new Set(allIds));
        }
    };

    // Handle bulk share
    const handleBulkShare = async () => {
        try {
            const selectedItems = filteredProjects.filter(p => selectedProjects.has(p.id));
            const shareUrls = selectedItems.map(project => 
                `${window.location.origin}/project/${project.id}`
            ).join('\n');
            await navigator.clipboard.writeText(shareUrls);
            console.log('Bulk share projects:', Array.from(selectedProjects));
        } catch (error) {
            console.error('Failed to copy links to clipboard:', error);
        }
    };

    // Handle bulk send email
    const handleBulkSendEmail = () => {
        try {
            // Get selected projects
            const selectedItems = filteredProjects.filter(p => selectedProjects.has(p.id));
            
            // Extract unique user IDs from selected projects
            const userIds = new Set();
            selectedItems.forEach(project => {
                // Try multiple ways to get user ID
                const userId = project?.userId || project?.owner?.id || project?.creator?.id;
                if (userId) {
                    userIds.add(userId);
                }
            });
            
            // Navigate to email page with selected user IDs
            if (userIds.size > 0) {
                const userIdsParam = Array.from(userIds).join(',');
                navigate(`/superadmin/email-users?tab=compose&userId=${userIdsParam}`);
            }
        } catch (error) {
            console.error('Error navigating to email page:', error);
        }
    };

    // Handle bulk delete
    const handleBulkDelete = () => {
        setDeleteModalOpened(true);
        setCurrentListingForModal(null);
    };

    // Handle more options actions
    const handleMoreOptions = (action, listing, isUnit = false, unit = null, projectId = null) => {
        if (!listing) return;

        const propertyId = listing.id || listing.projectId || null;

        if (action === 'select') {
            if (propertyId) {
                handleSelectProject(propertyId);
            }
        } else if (action === 'share') {
            if (propertyId) {
                handleSelectProject(propertyId);
                handleShareProject(listing);
            }
        } else if (action === 'delete') {
            if (propertyId) {
                const listingWithId = { ...listing, id: propertyId, isUnit: false };
                setCurrentListingForModal(listingWithId);
                setDeleteModalOpened(true);
            }
        }
    };

    // Handle delete confirmation
    const handleDeleteConfirm = async () => {
        setIsDeleting(true);
        try {
            if (currentListingForModal) {
                // Handle single delete
                const propertyId = currentListingForModal.id;
                if (!propertyId) {
                    console.error('Cannot delete: No valid property ID found', currentListingForModal);
                    setIsDeleting(false);
                    return;
                }
                console.log('Deleting project:', { propertyId, role: user?.role });
                await deleteProperty.mutateAsync(propertyId);
                setCurrentListingForModal(null);
                // Remove from selected projects if it was selected
                setSelectedProjects(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(propertyId);
                    return newSet;
                });
            } else {
                // Handle bulk delete
                const deletePromises = Array.from(selectedProjects).map(id => {
                    if (!id) {
                        console.warn('Skipping delete: Invalid ID', id);
                        return Promise.resolve();
                    }
                    console.log('Bulk deleting project:', { id, role: user?.role });
                    return deleteProperty.mutateAsync(id);
                });
                await Promise.all(deletePromises);
                setSelectedProjects(new Set());
            }
            // Refetch data after deletion
            refetch();
            refetchStats();
            setDeleteModalOpened(false);
        } catch (error) {
            console.error('Error deleting project:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className={`space-y-3 w-full overflow-x-hidden ${selectedProjects.size > 0 ? 'pb-20' : ''}`}>
            {/* Stats Cards - always show totals from all projects */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Total Projects</div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{stats.total}</div>
                    </div>
                    <div className="w-11 h-11 bg-[#EBFEFF] rounded-md flex items-center justify-center">
                        <GoHome className=' text-[#10D1FC] size-5' />
                    </div>
                </div>

                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Active Projects</div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{stats.active}</div>
                    </div>
                    <div className="w-11 h-11 bg-[#1CCA5B1A] rounded-md flex items-center justify-center">
                        <FiDollarSign className=' text-[#1CCA5B] size-5' />
                    </div>
                </div>

                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Boasted Projects</div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{stats.boosted}</div>
                    </div>
                    <div className="w-11 h-11 bg-[#F9941F1A] rounded-md flex items-center justify-center">
                        <SlEnergy className=' text-[#FF8D28] size-5' />
                    </div>
                </div>

                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Total Views</div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{formatViews(stats.totalViews)}</div>
                    </div>
                    <div className="w-11 h-11 bg-[#FEFEE8] rounded-md flex items-center justify-center">
                        <IoEyeOutline className=' text-[#ECC506] size-5' />
                    </div>
                </div>
            </div>

            {/* My Projects Header with Filters */}
            <div className="">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#1E293B]">My projects</h3>

                    <div className="flex items-center gap-3">
                        <Select
                            data={statusOptions}
                            value={statusFilter}
                            onChange={(value) => handleFilterChange('status', value)}
                            classNames={classes}
                            placeholder="Status: Any"
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            styles={{
                                input: {
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '123px',
                                    padding: '8px 12px',
                                    fontSize: '12px',
                                    color: '#334155',
                                    backgroundColor: 'white',
                                    fontWeight: 700,
                                    width: '120px',
                                    '&:hover': {
                                        borderColor: '#94A3B8'
                                    },
                                    '&:focus': {
                                        borderColor: '#10D1FC',
                                        boxShadow: '0 0 0 1px #10D1FC'
                                    }
                                },
                                dropdown: {
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                },
                                item: {
                                    fontSize: '14px',
                                    padding: '8px 12px',
                                    '&[data-selected]': {
                                        backgroundColor: '#EFF6FF',
                                        color: '#1D4ED8'
                                    },
                                    '&[data-hovered]': {
                                        backgroundColor: '#F8FAFC'
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Projects Grid */}
            <div className="space-y-4 relative">
                {/* Loading overlay when fetching */}
                {isFetching && apiData && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm text-[#475569] font-medium">Loading...</span>
                        </div>
                    </div>
                )}
                
                {showListLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm text-[#475569] font-medium">Loading projects...</span>
                        </div>
                    </div>
                ) : error ? (
                    <NotFound 
                        message="Error loading projects" 
                        description={error?.message || "An error occurred while fetching projects."}
                    />
                ) : filteredProjects.length > 0 ? (
                    filteredProjects.map((project) => (
                        <PropertiesCard 
                            key={project.id} 
                            listing={project} 
                            role={user?.role || "developer"}
                            onMoreOptions={handleMoreOptions}
                            isSelected={selectedProjects.has(project.id)}
                            showCheckboxes={selectedProjects.size > 0}
                            onSelect={() => handleSelectProject(project.id)}
                            isProfileProject={true}
                        />
                    ))
                ) : (
                    <NotFound 
                        message="No projects found" 
                        description="Try adjusting your filters to find what you're looking for."
                    />
                )}
            </div>

            {/* Bulk Actions Bar */}
            <BulkActionsBar
                selectedCount={selectedProjects.size}
                totalCount={filteredProjects.length}
                itemType="Project"
                onClearSelection={() => {
                    setSelectedProjects(new Set());
                    setCurrentListingForModal(null);
                }}
                onSelectAll={handleSelectAll}
                onShare={handleBulkShare}
                onDelete={handleBulkDelete}
                isAllSelected={selectedProjects.size === filteredProjects.length && filteredProjects.length > 0}
                onSendEmail={isSuperAdmin ? handleBulkSendEmail : null}
                role={currentUser?.role || 'superadmin'}
                leftOffset="95px"
            />

            {/* Delete Confirmation Modal */}
            <DeleteListingsModal
                opened={deleteModalOpened}
                onClose={() => {
                    setDeleteModalOpened(false);
                    setCurrentListingForModal(null);
                }}
                onConfirm={handleDeleteConfirm}
                listingsCount={currentListingForModal ? 1 : selectedProjects.size}
                isLoading={isDeleting}
                listingType="project"
            />
        </div>
    );
};

export default ProfileProjects;


