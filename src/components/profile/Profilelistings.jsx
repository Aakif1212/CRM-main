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

const ProfileListings = ({ user, userId, isAdminView = false }) => {
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const isSuperAdmin = currentUser?.role === 'superadmin';
    const [query, setQuery] = useQueryParams({
        status: StringParam,
        stayType: StringParam,
    });

    // State for delete modal
    const [deleteModalOpened, setDeleteModalOpened] = useState(false);
    const [currentListingForModal, setCurrentListingForModal] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // State for selected listings
    const [selectedListings, setSelectedListings] = useState(new Set());

    // Delete hooks
    const deleteProperty = isSuperAdmin ? useDeleteSuperAdminProperty() : useDeleteProperty();

    const statusFilter = query.status || 'all';
    const stayTypeFilter = query.stayType || 'all';

    const statusOptions = [
        { value: 'all', label: 'All Status' },
        { value: 'published', label: 'Published' },
        { value: 'in_review', label: 'In Review' },
        { value: 'draft', label: 'Draft' },
    ];

    const stayTypeOptions = [
        { value: 'all', label: 'All Stay Types' },
        { value: 'rent', label: 'For Rent' },
        { value: 'sale', label: 'For Sale' },
        { value: 'short-term', label: 'Short Term' },
    ];

    const handleFilterChange = (key, value) => {
        setQuery({
            [key]: value !== 'all' ? value : undefined,
        });
    };

    // Build API params for stats - always fetch all listings (no filters)
    const statsApiParams = useMemo(() => {
        const params = {
        propertyCategory: 'listing',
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

    // Build API params for filtered list - includes stayType and status filters
    const apiParams = useMemo(() => {
        const params = {
            propertyCategory: 'listing',
            page: 1,
            limit: 100,
        };

        // Add stayType filter to API params if not 'all'
        if (stayTypeFilter !== 'all') {
            params.stayType = stayTypeFilter;
        }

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

        // Return a stable object with sorted keys for consistent serialization
        const sortedKeys = Object.keys(params).sort();
        const stableParams = {};
        sortedKeys.forEach(key => {
            stableParams[key] = params[key];
        });
        
        return stableParams;
    }, [stayTypeFilter, statusFilter, isSuperAdmin, isAdminView, userId]);

    // Use superadmin API for superadmin, regular API for others
    const usePropertiesHook = isSuperAdmin ? useGetSuperAdminProperties : useGetAllProperties;
    
    // Fetch all listings for stats (no filters)
    const { data: statsApiData, isLoading: statsLoading, refetch: refetchStats } = usePropertiesHook(statsApiParams, {
        staleTime: 5 * 60 * 1000,
        refetchOnMount: 'always',
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        gcTime: 10 * 60 * 1000,
    });

    // Fetch filtered listings for list (with stayType and status filters)
    const { data: apiData, isLoading, isFetching, error, refetch } = usePropertiesHook(apiParams);

    // Transform stats API data (all listings)
    const allTransformedListings = statsApiData?.data?.properties 
        ? statsApiData.data.properties.map(transformPropertyData)
        : [];

    // Transform filtered API data (for list)
    const transformedListings = apiData?.data?.properties 
        ? apiData.data.properties.map(transformPropertyData)
        : [];

    // Client-side filtering as fallback
    const filteredListings = transformedListings.filter(listing => {
        // Status filter - ensure correct filtering
        if (statusFilter !== 'all') {
            if (statusFilter === 'draft') {
                const isDraft = listing.isDraft === true || 
                               listing.isDraft === 'true' || 
                               listing.isDraft === 'True' ||
                               listing.isDraft === 'TRUE';
                if (!isDraft) {
                    return false;
                }
            } else {
                const listingStatus = listing.status?.toLowerCase() || '';
                const expectedStatus = statusFilter.toLowerCase();
                
                if (expectedStatus === 'published') {
                    if (listingStatus === 'in_review' || listingStatus === 'in review') {
                        return false;
                    }
                    if (listingStatus !== 'published') {
                        if (!(listing.isPublished === true || listing.isPublished === 'true')) {
                            return false;
                        }
                        if (listingStatus && listingStatus !== 'published') {
                            return false;
            }
                    }
                } else if (expectedStatus === 'in_review') {
                    if (listingStatus !== 'in_review' && listingStatus !== 'in review') {
                        return false;
                    }
                } else {
                    if (listingStatus !== expectedStatus) {
                return false;
                    }
                }
            }
        }

        // Stay type filter - ensure correct filtering
        if (stayTypeFilter !== 'all') {
            const hasStayType = listing.stayTypes?.some(st => {
                const stayTypeStr = typeof st === 'string' ? st : (st?.stayType || st?.type || '');
                const stayTypeValue = stayTypeStr.toLowerCase().replace(/\s+/g, '-');
                return stayTypeValue === stayTypeFilter || 
                       stayTypeValue === stayTypeFilter.replace('-', '_') ||
                       stayTypeValue === stayTypeFilter.replace('_', '-');
            });
            if (!hasStayType) {
                return false;
            }
        }

        return true;
    });

    // Calculate stats from all listings (unfiltered)
    const stats = {
        total: allTransformedListings.length,
        active: allTransformedListings.filter(l => l.status?.toLowerCase() === 'published' || l.isPublished).length,
        boosted: allTransformedListings.filter(l => (l.metrics?.boostSpend || 0) > 0).length,
        totalViews: allTransformedListings.reduce((sum, l) => sum + (l.metrics?.views || 0), 0),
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

    // Handle select listing
    const handleSelectListing = (listingId) => {
        setSelectedListings(prev => {
            const newSet = new Set(prev);
            if (newSet.has(listingId)) {
                newSet.delete(listingId);
            } else {
                newSet.add(listingId);
            }
            return newSet;
        });
    };

    // Handle share listing - copy link to clipboard
    const handleShareListing = async (listing) => {
        try {
            const listingId = listing.id;
            const shareUrl = `${window.location.origin}/listing/${listingId}`;
            await navigator.clipboard.writeText(shareUrl);
            // You can add a toast notification here if you have one
            console.log('Listing link copied to clipboard:', shareUrl);
        } catch (error) {
            console.error('Failed to copy link to clipboard:', error);
        }
    };

    // Handle select all
    const handleSelectAll = () => {
        const allIds = filteredListings.map(listing => listing.id).filter(Boolean);

        if (selectedListings.size === allIds.length && allIds.every(id => selectedListings.has(id))) {
            setSelectedListings(new Set());
        } else {
            setSelectedListings(new Set(allIds));
        }
    };

    // Handle bulk share
    const handleBulkShare = async () => {
        try {
            const selectedItems = filteredListings.filter(l => selectedListings.has(l.id));
            const shareUrls = selectedItems.map(listing => 
                `${window.location.origin}/listing/${listing.id}`
            ).join('\n');
            await navigator.clipboard.writeText(shareUrls);
            console.log('Bulk share listings:', Array.from(selectedListings));
        } catch (error) {
            console.error('Failed to copy links to clipboard:', error);
        }
    };

    // Handle bulk send email
    const handleBulkSendEmail = () => {
        try {
            // Get selected listings
            const selectedItems = filteredListings.filter(l => selectedListings.has(l.id));
            
            // Extract unique user IDs from selected listings
            const userIds = new Set();
            selectedItems.forEach(listing => {
                // Try multiple ways to get user ID
                const userId = listing?.userId || listing?.owner?.id || listing?.creator?.id;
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
                handleSelectListing(propertyId);
            }
        } else if (action === 'share') {
            if (propertyId) {
                handleSelectListing(propertyId);
                handleShareListing(listing);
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
                console.log('Deleting listing:', { propertyId, role: user?.role });
                await deleteProperty.mutateAsync(propertyId);
                setCurrentListingForModal(null);
                // Remove from selected listings if it was selected
                setSelectedListings(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(propertyId);
                    return newSet;
                });
            } else {
                // Handle bulk delete
                const deletePromises = Array.from(selectedListings).map(id => {
                    if (!id) {
                        console.warn('Skipping delete: Invalid ID', id);
                        return Promise.resolve();
                    }
                    console.log('Bulk deleting listing:', { id, role: user?.role });
                    return deleteProperty.mutateAsync(id);
                });
                await Promise.all(deletePromises);
                setSelectedListings(new Set());
            }
            // Refetch data after deletion
            refetch();
            refetchStats();
            setDeleteModalOpened(false);
        } catch (error) {
            console.error('Error deleting listing:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className={`space-y-3 w-full overflow-x-hidden ${selectedListings.size > 0 ? 'pb-20' : ''}`}>
            {/* Stats Cards - always show totals from all listings */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Total Properties</div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{stats.total}</div>
                    </div>
                    <div className="w-11 h-11 bg-[#EBFEFF] rounded-md flex items-center justify-center">
                        <GoHome className=' text-[#10D1FC] size-5' />
                    </div>
                </div>

                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Active Listings</div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{stats.active}</div>
                    </div>
                    <div className="w-11 h-11 bg-[#1CCA5B1A] rounded-md flex items-center justify-center">
                        <FiDollarSign className=' text-[#1CCA5B] size-5' />
                    </div>
                </div>

                <div className="bg-white rounded-xl flex items-center justify-between p-4 border border-[#DAE0E7]">
                    <div className="flex flex-col  justify-between gap-2">
                        <div className="text-[14px] font-[400] text-[#65758B]">Boasted Listings</div>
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

            {/* My Listings Header with Filters */}
            <div className="">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#1E293B]">My listings</h3>

                    <div className="flex items-center gap-3">
                        <Select
                        
                            data={stayTypeOptions}
                            value={stayTypeFilter}
                            onChange={(value) => handleFilterChange('stayType', value)}
                            classNames={classes}
                            placeholder="Stay type: All"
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

            {/* Listings Grid */}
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
                            <span className="text-sm text-[#475569] font-medium">Loading listings...</span>
                        </div>
                    </div>
                ) : error ? (
                    <NotFound 
                        message="Error loading listings" 
                        description={error?.message || "An error occurred while fetching listings."}
                    />
                ) : filteredListings.length > 0 ? (
                    filteredListings.map((listing) => (
                        <PropertiesCard 
                            key={listing.id} 
                            listing={listing} 
                            role={user?.role || "owner"}
                            onMoreOptions={handleMoreOptions}
                            isSelected={selectedListings.has(listing.id)}
                            showCheckboxes={selectedListings.size > 0}
                            onSelect={() => handleSelectListing(listing.id)}
                        />
                    ))
                ) : (
                    <NotFound 
                        message="No listings found" 
                        description="Try adjusting your filters to find what you're looking for."
                    />
                )}
            </div>

            {/* Bulk Actions Bar */}
            <BulkActionsBar
                selectedCount={selectedListings.size}
                totalCount={filteredListings.length}
                itemType="Listing"
                onClearSelection={() => {
                    setSelectedListings(new Set());
                    setCurrentListingForModal(null);
                }}
                onSelectAll={handleSelectAll}
                onShare={handleBulkShare}
                onDelete={handleBulkDelete}
                isAllSelected={selectedListings.size === filteredListings.length && filteredListings.length > 0}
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
                listingsCount={currentListingForModal ? 1 : selectedListings.size}
                isLoading={isDeleting}
                listingType="listing"
            />
        </div>
    );
};

export default ProfileListings;