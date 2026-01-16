import React, { useState, useEffect, useRef, useMemo } from "react";
import { Select } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { useQueryClient } from "@tanstack/react-query";
import PropertiesHeader from "./PropertiesHeader";
import PropertiesFilterBar from "./PropertiesFilterBar";
import PropertiesCard from "./PropertiesCard";
import PropertiesMapView from "./PropertiesMapView";
import PropertiesSplitView from "./PropertiesSplitView";
import PropertiesPagination from "./PropertiesPagination";
import MoreOptionsModal from "../modal/MoreOptionsModal";
import DeleteListingsModal from "../modal/DeleteListingsModal";
import ChangeStatusModal from "../modal/ChangeStatusModal";
import DiscardConfirmationModal from "../modal/DiscardConfirmationModal";
import {
  useGetAllProperties,
  useGetSuperAdminProperties,
  useDeleteProperty,
  useUpdateSuperAdminPropertyStatus,
  useDeleteSuperAdminProperty,
  useDeletePropertyUnits,
  useUpdateSuperAdminUnitStatus,
  useDeleteSuperAdminUnit,
} from "../../hooks/useProperties";
import { transformPropertyData } from "../../utils/transformPropertyData";
import NotFound from "../shared/NotFound";
import { IoChevronDown } from "react-icons/io5";
import BulkActionsBar from "../shared/BulkActionsBar";
const Properties = ({
  role = "superadmin",
  // Query values passed from parent
  searchValue = "",
  sortBy = "newest",
  statusFilter = "all",
  propertyFilter = "all",
  unitTypeFilter = "all",
  stayTypeFilter = "all",
  currentView = "list",
  activeTab = "all",
  currentPage = 1,
  priceRangeFilter = null,
  amenitiesFilter = "all",
  projectPresentation = "whole",
  airDirectionFilter = "any",
  roleFilter = "all",
  // Query setter function
  onFilterChange,
  onPageChange,
}) => {
  // Get current user for filtering
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const itemsPerPage = 10;

  // Helper function to check if an item is a draft (handles both "true" and "True" case-insensitively)
  const checkIsDraft = (listing) => {
    if (!listing) return false;
    const isDraftValue = listing.isDraft;
    // Check for boolean true
    if (isDraftValue === true) return true;
    // Check for string "true", "True", "TRUE" (case-insensitive)
    if (
      typeof isDraftValue === "string" &&
      isDraftValue.toLowerCase() === "true"
    )
      return true;
    // Also check isPublished: false means it's a draft
    if (listing.isPublished === false || listing.isPublished === "false")
      return true;
    // Check status
    if (listing.status === "Draft") return true;
    return false;
  };

  // Build API query parameters based on active tab
  // IMPORTANT: For drafts tab, ONLY include isDraft=True, exclude ALL other filters
  // Create a new params object each time to ensure React Query detects changes
  const params = useMemo(() => {
    const baseParams = {
      page: currentPage,
      limit: itemsPerPage,
    };

    // For drafts tab: ONLY isDraft=true, NO other parameters (no presentAs, no propertyCategory)
    // Use 'true' (lowercase) for the API parameter
    if (activeTab === "drafts") {
      return {
        ...baseParams,
        isDraft: "true",
      };
    }

    // For non-draft tabs, add propertyCategory if needed
    const tabParams = { ...baseParams };
    if (activeTab === "listings") {
      tabParams.propertyCategory = "listing";
    } else if (activeTab === "projects") {
      tabParams.propertyCategory = "project";
    }
    // For "all" tab, don't add propertyCategory (excludes drafts by default)

    // Project presentation (unit vs whole) - only for projects tab and all tab
    // NEVER add presentAs for drafts or listings tabs
    // For listings tab: NO presentAs parameter is sent (listings don't have project presentation)
    if (activeTab === "projects") {
      if (projectPresentation === "individual") {
        tabParams.presentAs = "unit";
      } else if (projectPresentation === "whole") {
        tabParams.presentAs = "whole";
      }
    } else if (activeTab === "all") {
      // For "all" tab, set presentAs based on projectPresentation
      if (projectPresentation === "individual") {
        tabParams.presentAs = "unit";
      } else if (projectPresentation === "whole") {
        tabParams.presentAs = "whole";
      }
    }
    // For listings tab: presentAs is NOT set (listings are always shown as properties, not units)

    // Add status filter (convert UI format to API format)
    if (statusFilter && statusFilter !== "all") {
      // Map UI status to API format: 'Published' -> 'published', 'In Review' -> 'in_review'
      const statusMap = {
        Published: "published",
        "In Review": "in_review",
        Draft: "draft",
        Inactive: "inactive",
      };
      tabParams.status =
        statusMap[statusFilter] ||
        statusFilter.toLowerCase().replace(/\s+/g, "_");
    }

    // Add unit type filter (only when presentAs=unit)
    // This filters units by their type (Residential, Commercial, Office, Retail)
    // INDEPENDENT: This filter works completely independently - selecting property type does NOT clear this filter
    // Can be applied together with property type filter on "all" tab
    // Both filters are sent to API simultaneously when both are active
    // NEVER send on listings tab (listings don't have unit types)
    if (unitTypeFilter && unitTypeFilter !== "all" && tabParams.presentAs === "unit" && activeTab !== "listings") {
      // Unit type filter - use unitType parameter when presentAs=unit
      // This is sent independently, even if property type filter is also active
      // Excluded from listings tab - listings use property type, not unit type
      tabParams.unitType = unitTypeFilter;
    }

    // Add property type filter (for listings/properties)
    // This filters listings by property type (Apartment, House, Room, Studio, Villa, Townhouse, Penthouse, Building)
    // For listings tab: ONLY property type filter is sent (no unitType, no presentAs)
    // For all tab: Can be applied together with unit type filter when presentAs=unit
    // NEVER send on projects tab (projects don't have property types)
    if (propertyFilter && propertyFilter !== "all") {
      // Property type filter - capitalize first letter to match API format
      // API expects: Apartment, House, Room, Studio, Villa, Townhouse, Penthouse, Building
      // For listings tab: This is the ONLY type filter sent
      // For all tab: Can work together with unitType filter
      // Never apply on projects tab (projects don't have property types)
      if (activeTab === "listings" || activeTab === "all") {
        const capitalizedType =
          propertyFilter.charAt(0).toUpperCase() +
          propertyFilter.slice(1).toLowerCase();
        tabParams.type = capitalizedType;
      }
    }

    // Add stayType filter (convert UI format to API format)
    if (stayTypeFilter && stayTypeFilter !== "all") {
      // Map UI stayType to API format: 'for-sale' -> 'sale', 'for-rent' -> 'rent', 'short_term' -> 'short-term'
      const stayTypeMap = {
        "for-sale": "sale",
        "for-rent": "rent",
        short_term: "short-term",
      };
      tabParams.stayType =
        stayTypeMap[stayTypeFilter] ||
        stayTypeFilter.toLowerCase().replace(/_/g, "-");
    }

    // Add role filter (only for superadmin)
    if (role === "superadmin" && roleFilter && roleFilter !== "all") {
      tabParams.role = roleFilter;
    }

    // Add price range filter
    // Apply filter if at least one value is not at default (min != 1 or max != 100000000)
    if (
      priceRangeFilter &&
      Array.isArray(priceRangeFilter) &&
      priceRangeFilter.length === 2
    ) {
      // Ensure values are numbers for proper comparison
      const minPrice = Number(priceRangeFilter[0]);
      const maxPrice = Number(priceRangeFilter[1]);
      
      // Apply filter if at least one value is not at default
      // This ensures the filter triggers when only min OR only max is changed
      if (!isNaN(minPrice) && !isNaN(maxPrice) && (minPrice !== 1 || maxPrice !== 100000000)) {
        // Always send both min and max to API with their actual values
        // Min defaults to 1, so it will always trigger when max changes
        tabParams.priceMin = minPrice;
        tabParams.priceMax = maxPrice;
      }
    }

    // Add amenities filter
    if (amenitiesFilter && amenitiesFilter !== "all") {
      // Pass amenities as array so paramsSerializer creates multiple query params
      // e.g., amenities=Sports Court&amenities=Guest Parking
      if (Array.isArray(amenitiesFilter) && amenitiesFilter.length > 0) {
        tabParams.amenities = amenitiesFilter;
      } else if (typeof amenitiesFilter === "string" && amenitiesFilter) {
        // If it's a comma-separated string, split it into an array
        tabParams.amenities = amenitiesFilter
          .split(",")
          .map((a) => a.trim())
          .filter((a) => a);
      }
    }

    // Add air direction filter
    if (
      airDirectionFilter &&
      airDirectionFilter !== "any"
    ) {
      tabParams.airDirection = airDirectionFilter;
    }

    // Add sort filter (convert UI format to API format)
    if (sortBy && sortBy !== "newest") {
      // Map UI sort values to API format
      const sortMap = {
        oldest: "oldest",
        price_high: "price_high",
        price_low: "price_low",
        "name_a-z": "name_a-z",
        "name_z-a": "name_z-a",
      };
      tabParams.sort = sortMap[sortBy] || sortBy;
    }

    // Add search filter
    if (searchValue && searchValue.trim()) {
      tabParams.search = searchValue.trim();
    }

    return tabParams;
  }, [
    currentPage,
    itemsPerPage,
    activeTab,
    projectPresentation,
    statusFilter,
    propertyFilter,
    unitTypeFilter,
    stayTypeFilter,
    roleFilter,
    role,
    priceRangeFilter,
    amenitiesFilter,
    airDirectionFilter,
    sortBy,
    searchValue,
  ]);

  const apiParams = params;

  // Fetch counts separately with a stable query that doesn't change with tabs
  // Counts are the same for all tabs, so we only need to fetch once
  const usePropertiesHook =
    role === "superadmin" ? useGetSuperAdminProperties : useGetAllProperties;
  const { data: countsData } = usePropertiesHook(
    { limit: 1 },
    {
      refetchOnMount: "always",
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      staleTime: 5 * 60 * 1000, // Cache counts for 5 minutes
    }
  );

  // Fetch data from API with filters
  // The useMemo for params ensures React Query treats different presentAs values as different queries
  // This works the same way as other filter changes (tabs, search, etc.)
  // For project view queries (presentAs=unit or presentAs=whole), ensure fresh data
  // For draft tab, always refetch to get latest progress updates
  const isProjectViewQuery =
    apiParams?.presentAs === "unit" || apiParams?.presentAs === "whole";
  const isDraftTabQuery = activeTab === "drafts";
  const {
    data: apiData,
    isLoading,
    error,
    refetch,
  } = usePropertiesHook(apiParams, {
    refetchOnMount: isProjectViewQuery || isDraftTabQuery ? "always" : false, // Always refetch for project view queries and draft tab
    refetchOnWindowFocus: isDraftTabQuery, // Refetch on window focus for draft tab
    refetchOnReconnect: isDraftTabQuery, // Refetch on reconnect for draft tab
    // Set staleTime to 0 for agent role to ensure filters trigger immediate refetch
    staleTime: isProjectViewQuery || isDraftTabQuery ? 0 : (role === "agent" ? 0 : undefined),
    gcTime: isProjectViewQuery || isDraftTabQuery ? 0 : undefined, // Don't keep in cache for project view queries and draft tab
    structuralSharing: false, // Disable structural sharing to ensure fresh data
  });

  // Track previous projectPresentation to detect changes
  const prevProjectPresentation = useRef(projectPresentation);

  // Force refetch when projectPresentation changes to ensure fresh data
  useEffect(() => {
    if (
      prevProjectPresentation.current !== projectPresentation &&
      (activeTab === "projects" || activeTab === "all")
    ) {
      // Invalidate and refetch when switching between unit/whole views
      queryClient.invalidateQueries({
        queryKey: ["properties"],
        exact: false,
      });
      refetch();
    }
    prevProjectPresentation.current = projectPresentation;
  }, [projectPresentation, activeTab, queryClient, refetch]);

  // Determine view mode early to use in data transformation
  const isShowingWhole =
    projectPresentation === "whole" &&
    (activeTab === "projects" || activeTab === "all");

  // Transform API data to match card structure
  // CRITICAL: Filter out units when showing "as whole" - defensive check
  const rawDataSource = !apiData?.data?.properties
    ? []
    : apiData.data.properties.map(transformPropertyData).filter((listing) => {
        // When showing "as whole", filter out any units that might be in the API response
        // This is a defensive check - API should only return whole projects with presentAs=whole
        if (isShowingWhole) {
          const isUnit =
            listing.type === "unit" ||
            listing.propertyCategory === "unit" ||
            listing.unitId ||
            listing.unitNumber;
          return !isUnit;
        }
        return true;
      });

  // Use counts from the dedicated counts query (stable, doesn't change with tabs)
  // Fallback to counts from current API response if counts query hasn't loaded yet
  const counts = countsData?.data?.counts || apiData?.data?.counts || {};

  // Extract counts directly from API response
  const allCount = counts.total ?? 0;
  const listingsCount = counts.listing ?? 0;
  const projectsCount = counts.project ?? 0;
  const draftsCount = counts.draft ?? 0;

  // Filter data by ownership for non-admin roles
  // For now, using dummy data - when API is connected, this will filter by actual ownership
  let dataSource;
  if (role === "superadmin") {
    dataSource = rawDataSource; // Admin sees everything
  } else if (role === "developer" || role === "marketer") {
    // Developer sees projects (items with developer field or listingType === 'project')
    dataSource = rawDataSource.filter(
      (listing) => listing.developer || listing.listingType === "project"
    );
  } else if (role === "owner") {
    // Owner sees listings (items without developer field and listingType !== 'project')
    dataSource = rawDataSource.filter(
      (listing) => !listing.developer && listing.listingType !== "project"
    );
  } else if (role === "agent") {
    // Agent sees both listings and projects
    dataSource = rawDataSource;
  } else {
    dataSource = [];
  }

  // Scroll behavior state
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isFilterBarSticky, setIsFilterBarSticky] = useState(false);
  const contentRef = useRef(null);
  const lastScrollY = useRef(0);

  // Selection state
  const [selectedListings, setSelectedListings] = useState(new Set());
  const [moreOptionsModalOpened, setMoreOptionsModalOpened] = useState(false);
  const [deleteModalOpened, setDeleteModalOpened] = useState(false);
  const [changeStatusModalOpened, setChangeStatusModalOpened] = useState(false);
  const [discardModalOpened, setDiscardModalOpened] = useState(false);
  const [currentListingForModal, setCurrentListingForModal] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);

  // Delete property mutation - use superadmin endpoint for superadmin, regular for others
  const deleteProperty =
    role === "superadmin" ? useDeleteSuperAdminProperty() : useDeleteProperty();
  // Delete unit mutation - for deleting individual units
  const deletePropertyUnits = useDeletePropertyUnits();
  // Superadmin unit-specific mutations
  const updateUnitStatus =
    role === "superadmin" ? useUpdateSuperAdminUnitStatus() : null;
  const deleteUnit = role === "superadmin" ? useDeleteSuperAdminUnit() : null;

  // Status change mutation - use superadmin endpoint for superadmin
  const updatePropertyStatus =
    role === "superadmin" ? useUpdateSuperAdminPropertyStatus() : null;
  const [statusChangeData, setStatusChangeData] = useState({
    listingId: null,
    currentStatus: null,
    newStatus: null,
    listingType: null,
    isUnit: false,
    unitId: null,
  });
  const [discardListingData, setDiscardListingData] = useState({
    listingId: null,
    listingType: null,
    isUnit: false,
    unitId: null,
  });

  // Calculate tab counts - simple approach based on role
  let tabCounts;
  if (role === "superadmin") {
    tabCounts = {
      all: allCount,
      listings: listingsCount,
      projects: projectsCount,
      inReview: 0, // Will be calculated from filtered data if needed
      drafts: draftsCount,
    };
  } else if (role === "developer" || role === "marketer") {
    // Developer: only projects
    tabCounts = {
      all: projectsCount, // All projects (excluding drafts)
      listings: 0,
      projects: projectsCount,
      drafts: draftsCount,
    };
  } else if (role === "owner") {
    // Owner: only listings
    tabCounts = {
      all: listingsCount, // All listings (excluding drafts)
      listings: listingsCount,
      projects: 0,
      drafts: draftsCount,
    };
  } else {
    // Agent: both listings and projects
    tabCounts = {
      all: allCount, // All (listings + projects, excluding drafts)
      listings: listingsCount,
      projects: projectsCount,
      drafts: draftsCount,
    };
  }

  // Create a query object with current filter values
  const currentQuery = {
    search: searchValue,
    sort: sortBy,
    status: statusFilter,
    property: propertyFilter,
    unitType: unitTypeFilter, // Include unitType to preserve it independently
    stayType: stayTypeFilter,
    view: currentView,
    tab: activeTab,
    priceRange: priceRangeFilter,
    amenities: amenitiesFilter,
    airDirection: airDirectionFilter,
    projectPresentation: projectPresentation,
    roleFilter: roleFilter, // Internal prop name, mapped to 'role' in URL for superadmin
  };

  const handleFilterChange = (filters) => {
    // If switching to drafts tab, force list view
    if (filters.tab === "drafts" && filters.view !== "list") {
      filters.view = "list";
    }
    // If on drafts tab and trying to change view, force list view
    if (activeTab === "drafts" && filters.view && filters.view !== "list") {
      filters.view = "list";
    }
    // If switching to drafts tab from another tab, ensure view is list
    if (
      filters.tab === "drafts" &&
      (!filters.view || filters.view !== "list")
    ) {
      filters.view = "list";
    }
    // If switching to projects tab, clear property type filter (unit type filter is separate)
    if (filters.tab === "projects" && filters.property && filters.property !== "all") {
      filters.property = "all";
    }
    if (onFilterChange) {
      onFilterChange(filters);
    }
  };

  // Track previous activeTab to detect tab changes
  const prevActiveTabRef = useRef(activeTab);

  // Force list view when draft tab becomes active and refetch data
  // Also clear property type filter when switching to projects tab
  useEffect(() => {
    if (activeTab === "drafts" && currentView !== "list") {
      if (onFilterChange) {
        onFilterChange({ ...currentQuery, view: "list" });
      }
    }

    // Clear property type filter when switching to projects tab (unit type filter is separate)
    if (activeTab === "projects" && prevActiveTabRef.current !== "projects") {
      if (propertyFilter && propertyFilter !== "all") {
        if (onFilterChange) {
          onFilterChange({ ...currentQuery, property: "all" });
        }
      }
    }

    // Refetch when switching to draft tab to get latest data
    if (activeTab === "drafts" && prevActiveTabRef.current !== "drafts") {
      // Invalidate and refetch when switching to draft tab
      queryClient.invalidateQueries({
        queryKey: ["properties"],
        exact: false,
      });
      refetch();
    }

    prevActiveTabRef.current = activeTab;
  }, [
    activeTab,
    currentView,
    queryClient,
    refetch,
    currentQuery,
    onFilterChange,
    propertyFilter,
  ]);

  // Poll for updates when on draft tab (check every 10 seconds)
  useEffect(() => {
    if (activeTab === "drafts") {
      const intervalId = setInterval(() => {
        // Refetch draft data periodically to check for progress updates
        queryClient.invalidateQueries({
          queryKey: ["properties"],
          exact: false,
        });
        refetch();
      }, 10000); // Check every 10 seconds

      return () => clearInterval(intervalId);
    }
  }, [activeTab, queryClient, refetch]);

  // Define filter options for toast labels
  const unitTypeOptions = [
    { value: "all", label: "All Unit Types" },
    { value: "Residential", label: "Residential" },
    { value: "Commercial", label: "Commercial" },
    { value: "Office", label: "Office" },
    { value: "Retail", label: "Retail" },
  ];

  const propertyOptions = [
    { value: "all", label: "All Properties" },
    { value: "apartment", label: "Apartment" },
    { value: "house", label: "House" },
    { value: "room", label: "Room" },
    { value: "studio", label: "Studio" },
    { value: "villa", label: "Villa" },
    { value: "townhouse", label: "Townhouse" },
    { value: "penthouse", label: "Penthouse" },
    { value: "building", label: "Building" },
  ];

  // Track previous filter values for toast notifications
  const prevUnitTypeFilterRef = useRef(unitTypeFilter);
  const prevPropertyFilterRef = useRef(propertyFilter);

  // Show toast notifications when filters are applied
  useEffect(() => {
    // Show toast for unit type filter
    if (unitTypeFilter !== prevUnitTypeFilterRef.current) {
      if (unitTypeFilter && unitTypeFilter !== "all" && projectPresentation === "individual") {
        const unitTypeLabel = unitTypeOptions.find(opt => opt.value === unitTypeFilter)?.label || unitTypeFilter;
        const hasPropertyFilter = propertyFilter && propertyFilter !== "all" && activeTab !== "projects";
        const propertyTypeLabel = hasPropertyFilter 
          ? propertyOptions.find(opt => opt.value === propertyFilter)?.label || propertyFilter
          : null;
        
        notifications.show({
          title: "Unit Type Filter Applied",
          message: hasPropertyFilter 
            ? `Filtering units by type: ${unitTypeLabel} and properties by type: ${propertyTypeLabel}`
            : `Filtering units by type: ${unitTypeLabel}`,
          color: "blue",
          autoClose: 3000,
        });
      } else if (unitTypeFilter === "all" && prevUnitTypeFilterRef.current !== "all") {
        notifications.show({
          title: "Unit Type Filter Removed",
          message: "Showing all unit types",
          color: "gray",
          autoClose: 2000,
        });
      }
      prevUnitTypeFilterRef.current = unitTypeFilter;
    }

    // Show toast for property type filter
    if (propertyFilter !== prevPropertyFilterRef.current) {
      if (propertyFilter && propertyFilter !== "all" && activeTab !== "projects") {
        const propertyTypeLabel = propertyOptions.find(opt => opt.value === propertyFilter)?.label || propertyFilter;
        const hasUnitFilter = unitTypeFilter && unitTypeFilter !== "all" && projectPresentation === "individual";
        const unitTypeLabel = hasUnitFilter
          ? unitTypeOptions.find(opt => opt.value === unitTypeFilter)?.label || unitTypeFilter
          : null;
        
        notifications.show({
          title: "Property Type Filter Applied",
          message: hasUnitFilter
            ? `Filtering properties by type: ${propertyTypeLabel} and units by type: ${unitTypeLabel}`
            : `Filtering listings by type: ${propertyTypeLabel}`,
          color: "blue",
          autoClose: 3000,
        });
      } else if (propertyFilter === "all" && prevPropertyFilterRef.current !== "all") {
        notifications.show({
          title: "Property Type Filter Removed",
          message: "Showing all property types",
          color: "gray",
          autoClose: 2000,
        });
      }
      prevPropertyFilterRef.current = propertyFilter;
    }
  }, [unitTypeFilter, propertyFilter, projectPresentation, activeTab, unitTypeOptions, propertyOptions]);

  const handlePageChangeWrapper = (newPage) => {
    if (onPageChange) {
      onPageChange(newPage);
    }
  };

  // Selection handlers
  const handleSelectListing = (listingId) => {
    setSelectedListings((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(listingId)) {
        newSet.delete(listingId);
      } else {
        newSet.add(listingId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    const allIds = sortedListings
      .map((item) => {
        if (item.unit) {
          // For units, use unit ID to select individually
          return (
            item.unit?.id ||
            item.unit?.unitId ||
            `unit-${item.project?.id}-${item.unit?.unitNumber}`
          );
        } else {
          return item.listing?.id;
        }
      })
      .filter(Boolean);

    if (
      selectedListings.size === allIds.length &&
      allIds.every((id) => selectedListings.has(id))
    ) {
      setSelectedListings(new Set());
    } else {
      setSelectedListings(new Set(allIds));
    }
  };

  const handleMoreOptions = (
    action,
    listing,
    isUnit = false,
    unit = null,
    projectId = null
  ) => {
    if (!listing) return;

    // For units, use the project's ID (parent property ID)
    // Try multiple ways to get the ID in case the structure varies
    // Priority: passed projectId > listing.id > listing.projectId > unit.projectId > unit.id
    let propertyId = null;
    if (isUnit && unit) {
      // For units, try to get the project ID first (parent property ID for deletion)
      // Units should have projectId in the listing or unit object
      propertyId =
        projectId || listing.projectId || listing.id || unit.projectId || null;
    } else {
      // For regular listings/projects, use listing.id
      propertyId = listing.id || listing.projectId || null;
    }

    // Calculate selection ID (unit ID for units, listing ID for properties)
    let selectionId = null;
    if (isUnit && unit) {
      // For units, use unit ID for selection (so each unit is selected individually)
      selectionId =
        unit.id || unit.unitId || `unit-${propertyId}-${unit.unitNumber}`;
    } else {
      // For regular listings/projects, use listing.id
      selectionId = listing.id || listing.projectId || null;
    }

    if (action === "select") {
      if (selectionId) {
        handleSelectListing(selectionId);
      }
    } else if (action === "share") {
      if (propertyId) {
        handleSelectListing(propertyId);
        // Find the listing object to share
        const listingToShare =
          isUnit && unit
            ? listing // For units, use the project listing
            : listing;
        handleShareListing(listingToShare);
      }
    } else if (action === "delete") {
      // For units, we need to store unit information for unit-specific deletion
      if (isUnit && unit) {
        // Store unit information: unitId, projectId (parent property), buildingId, and unit data
        const unitInfo = {
          ...listing,
          id: propertyId, // projectId for reference
          projectId: propertyId,
          unitId: unit.id || listing.unitId, // The actual unit ID to delete
          buildingId: listing.buildingId || unit.buildingId || null, // Building ID if available
          isUnit: true,
          unit: unit,
        };
        console.log("Opening delete modal for unit:", {
          unitId: unitInfo.unitId,
          projectId: propertyId,
          buildingId: unitInfo.buildingId,
          unitInfo,
        });
        setCurrentListingForModal(unitInfo);
        setDeleteModalOpened(true);
      } else if (propertyId) {
        // For regular listings/projects, store the listing with the correct ID
        const listingWithId = {
          ...listing,
          id: propertyId,
          projectId: propertyId,
          isUnit: false,
        };
        console.log("Opening delete modal:", {
          propertyId,
          listing: listingWithId,
          role,
        });
        setCurrentListingForModal(listingWithId);
        setDeleteModalOpened(true);
      } else {
        console.error("Cannot delete: No valid property ID found", {
          listing,
          isUnit,
          unit,
          propertyId,
          projectId,
        });
      }
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      // Handle single delete
      if (currentListingForModal) {
        // Check if this is a unit deletion
        if (currentListingForModal.isUnit && currentListingForModal.unitId) {
          // Delete a single unit using unitId
          const unitId = currentListingForModal.unitId;
          const projectId =
            currentListingForModal.projectId || currentListingForModal.id;

          if (!unitId) {
            console.error(
              "Cannot delete unit: Missing unitId",
              currentListingForModal
            );
            setIsDeleting(false);
            return;
          }

          // For superadmin, use the superadmin unit delete endpoint with unitId directly
          // For other roles, use the deletePropertyUnits endpoint
          if (role === "superadmin" && deleteUnit) {
            console.log("Deleting unit (superadmin):", { unitId });
            await deleteUnit.mutateAsync(unitId); // Use unit API for superadmin
          } else {
            const buildingId = currentListingForModal.buildingId || null;
            if (!projectId) {
              console.error(
                "Cannot delete unit: Missing projectId",
                currentListingForModal
              );
              setIsDeleting(false);
              return;
            }
            console.log("Deleting unit:", { unitId, projectId, buildingId });
            await deletePropertyUnits.mutateAsync({
              propertyId: projectId,
              buildingId: buildingId,
              unitIds: [unitId], // Array of unit IDs to delete
            });
          }

          // Remove from selected listings if it was selected
          // Need to find the unit's selection ID
          setSelectedListings((prev) => {
            const newSet = new Set(prev);
            // Try to find and remove the unit's selection ID
            const unit = currentListingForModal.unit;
            if (unit) {
              const unitSelectionId =
                unit.id ||
                unit.unitId ||
                `unit-${projectId}-${unit.unitNumber}`;
              newSet.delete(unitSelectionId);
            }
            // Also remove projectId in case it was selected (for backward compatibility)
            if (projectId) {
              newSet.delete(projectId);
            }
            return newSet;
          });
        } else {
          // Delete a regular property/listing/project
          const propertyId = currentListingForModal.id;
          if (!propertyId) {
            console.error(
              "Cannot delete: No valid property ID found",
              currentListingForModal
            );
            setIsDeleting(false);
            return;
          }
          console.log("Deleting property:", {
            propertyId,
            role,
            usingSuperAdmin: role === "superadmin",
          });
          await deleteProperty.mutateAsync(propertyId);
          setSelectedListings((prev) => {
            const newSet = new Set(prev);
            newSet.delete(propertyId);
            return newSet;
          });
        }
        setCurrentListingForModal(null);
      } else {
        // Handle bulk delete - need to find the actual items from selectedListings
        const selectedItems = sortedListings.filter((item) => {
          const listing = item.listing || item.project;
          const isUnit = !!item.unit;
          // Check if this item is selected (using unit ID for units, listing ID for properties)
          const selectionId = isUnit
            ? item.unit?.id ||
              item.unit?.unitId ||
              `unit-${item.projectId || listing?.id}-${item.unit?.unitNumber}`
            : listing?.id;
          return selectionId && selectedListings.has(selectionId);
        });

        const deletePromises = selectedItems.map(async (item) => {
          const listing = item.listing || item.project;
          const isUnit = !!item.unit;

          if (isUnit && item.unit && deleteUnit) {
            // Delete unit
            const unitId = item.unit.id || item.unit.unitId;
            if (unitId) {
              console.log("Bulk deleting unit:", {
                unitId,
                role,
                usingSuperAdmin: role === "superadmin",
              });
              return deleteUnit.mutateAsync(unitId);
            }
          } else if (listing && listing.id && deleteProperty) {
            // Delete property
            console.log("Bulk deleting property:", {
              id: listing.id,
              role,
              usingSuperAdmin: role === "superadmin",
            });
            return deleteProperty.mutateAsync(listing.id);
          }
        });

        await Promise.all(deletePromises.filter(Boolean));
      }
      setDeleteModalOpened(false);
      setSelectedListings(new Set());
    } catch (error) {
      console.error("Error deleting property/unit:", error);
      // Error notification is handled by the mutation hook
    } finally {
      setIsDeleting(false);
    }
  };

  const getDeleteModalListingType = () => {
    if (currentListingForModal) {
      if (role === "superadmin") {
        return currentListingForModal.listingType;
      }
      return currentListingForModal.developer ||
        currentListingForModal.listingType === "project"
        ? "project"
        : "listing";
    }
    if (selectedListings.size > 0) {
      const selectedItems = sortedListings.filter((l) => {
        const listing = l.listing || l.project;
        const isUnit = !!l.unit;
        // Check if this item is selected (using unit ID for units, listing ID for properties)
        const selectionId = isUnit
          ? l.unit?.id ||
            l.unit?.unitId ||
            `unit-${l.projectId || listing?.id}-${l.unit?.unitNumber}`
          : listing?.id;
        return selectionId && selectedListings.has(selectionId);
      });
      if (selectedItems.length > 0) {
        const firstItem = selectedItems[0];
        const firstType =
          role === "superadmin"
            ? firstItem.listing?.listingType || firstItem.project?.listingType
            : firstItem.listing?.developer ||
              firstItem.project?.developer ||
              firstItem.listing?.listingType === "project"
            ? "project"
            : "listing";
        const allSameType = selectedItems.every((item) => {
          const itemType =
            role === "superadmin"
              ? item.listing?.listingType || item.project?.listingType
              : item.listing?.developer ||
                item.project?.developer ||
                item.listing?.listingType === "project"
              ? "project"
              : "listing";
          return itemType === firstType;
        });
        return allSameType ? firstType : null;
      }
    }
    return null;
  };

  const handleShareListing = async (listing) => {
    try {
      if (!listing) return;

      const listingId = listing.id;
      if (!listingId) {
        console.error("Cannot share: No valid listing ID found", listing);
        return;
      }

      // Determine if it's a project or listing
      const isProject =
        listing.developer ||
        listing.listingType === "project" ||
        listing.propertyCategory === "project";
      const shareUrl = isProject
        ? `${window.location.origin}/project/${listingId}`
        : `${window.location.origin}/listing/${listingId}`;

      await navigator.clipboard.writeText(shareUrl);
      console.log("Link copied to clipboard:", shareUrl);
      // You can add a toast notification here if you have one
    } catch (error) {
      console.error("Failed to copy link to clipboard:", error);
    }
  };

  const handleBulkShare = async () => {
    try {
      const selectedItems = sortedListings.filter((item) => {
        const listing = item.listing || item.project;
        const isUnit = !!item.unit;
        // Check if this item is selected (using unit ID for units, listing ID for properties)
        const selectionId = isUnit
          ? item.unit?.id ||
            item.unit?.unitId ||
            `unit-${item.projectId || listing?.id}-${item.unit?.unitNumber}`
          : listing?.id;
        return selectionId && selectedListings.has(selectionId);
      });

      const shareUrls = selectedItems
        .map((item) => {
          const listing = item.listing || item.project;
          const isProject =
            listing.developer ||
            listing.listingType === "project" ||
            listing.propertyCategory === "project";
          const listingId = listing.id;
          return isProject
            ? `${window.location.origin}/project/${listingId}`
            : `${window.location.origin}/listing/${listingId}`;
        })
        .join("\n");

      await navigator.clipboard.writeText(shareUrls);
      console.log("Bulk share listings:", Array.from(selectedListings));
    } catch (error) {
      console.error("Failed to copy links to clipboard:", error);
    }
  };

  const handleBulkSendEmail = () => {
    try {
      // Get selected items
      const selectedItems = sortedListings.filter((item) => {
        const listing = item.listing || item.project;
        const isUnit = !!item.unit;
        // Check if this item is selected (using unit ID for units, listing ID for properties)
        const selectionId = isUnit
          ? item.unit?.id ||
            item.unit?.unitId ||
            `unit-${item.projectId || listing?.id}-${item.unit?.unitNumber}`
          : listing?.id;
        return selectionId && selectedListings.has(selectionId);
      });

      // Extract unique user IDs from selected items
      const userIds = new Set();
      selectedItems.forEach((item) => {
        const listing = item.listing || item.project;
        // Try multiple ways to get user ID
        const userId =
          listing?.userId || listing?.owner?.id || listing?.creator?.id;
        if (userId) {
          userIds.add(userId);
        }
      });

      // Navigate to email page with selected user IDs
      if (userIds.size > 0) {
        const userIdsParam = Array.from(userIds).join(",");
        navigate(`/superadmin/email-users?tab=compose&userId=${userIdsParam}`);
      }
    } catch (error) {
      console.error("Error navigating to email page:", error);
    }
  };

  const handleBulkDelete = () => {
    setDeleteModalOpened(true);
    setCurrentListingForModal(null);
  };

  const handleStatusChange = (
    id,
    currentStatus,
    newStatus,
    listingType,
    isUnit = false,
    unitId = null
  ) => {
    // Normalize status values for comparison (trim whitespace and handle case)
    const normalizeStatus = (status) => {
      if (!status) return "";
      return String(status).trim();
    };

    const normalizedCurrent = normalizeStatus(currentStatus);
    const normalizedNew = normalizeStatus(newStatus);

    // Don't open modal if the status hasn't actually changed
    if (normalizedCurrent === normalizedNew) {
      return;
    }

    // For units, use unitId as the primary ID, otherwise use the provided id
    const primaryId = isUnit && unitId ? unitId : id;
    setStatusChangeData({
      listingId: primaryId, // Store the correct ID (unitId for units, id for properties)
      currentStatus,
      newStatus,
      listingType,
      isUnit,
      unitId: unitId || primaryId, // Ensure unitId is set for units
    });
    setChangeStatusModalOpened(true);
  };

  const handleStatusChangeConfirm = async () => {
    setIsChangingStatus(true);
    try {
      if (role === "superadmin") {
        // Map UI status labels to API status values
        const statusMap = {
          Published: "published",
          "In Review": "in_review",
          Draft: "draft",
          Inactive: "inactive",
        };
        const apiStatus =
          statusMap[statusChangeData.newStatus] ||
          statusChangeData.newStatus.toLowerCase();

        // Check if this is a bulk update (listingId is null and currentStatus is 'Multiple')
        if (
          statusChangeData.listingId === null &&
          statusChangeData.currentStatus === "Multiple"
        ) {
          // Bulk update: iterate through all selected listings
          const selectedItems = sortedListings.filter((l) => {
            const listing = l.listing || l.project;
            const isUnit = !!l.unit;
            // Check if this item is selected (using unit ID for units, listing ID for properties)
            const selectionId = isUnit
              ? l.unit?.id ||
                l.unit?.unitId ||
                `unit-${l.projectId || listing?.id}-${l.unit?.unitNumber}`
              : listing?.id;
            return selectionId && selectedListings.has(selectionId);
          });

          // Update each selected item
          const updatePromises = selectedItems.map(async (item) => {
            const listing = item.listing || item.project;
            const isUnit = !!item.unit;

            if (isUnit && item.unit && updateUnitStatus) {
              // Update unit status
              return updateUnitStatus.mutateAsync({
                unitId: item.unit.id,
                status: apiStatus,
              });
            } else if (listing && listing.id && updatePropertyStatus) {
              // Update property status
              return updatePropertyStatus.mutateAsync({
                id: listing.id,
                status: apiStatus,
              });
            }
          });

          // Wait for all updates to complete
          await Promise.all(updatePromises.filter(Boolean));
        } else if (
          statusChangeData.isUnit &&
          statusChangeData.unitId &&
          updateUnitStatus
        ) {
          // Single unit update
          await updateUnitStatus.mutateAsync({
            unitId: statusChangeData.unitId,
            status: apiStatus,
          });
        } else if (statusChangeData.listingId && updatePropertyStatus) {
          // Single property update
          await updatePropertyStatus.mutateAsync({
            id: statusChangeData.listingId,
            status: apiStatus,
          });
        }
      } else {
        // For non-superadmin, use the existing logic (if any)
        console.log(
          `Listing ${statusChangeData.listingId} status changed from ${statusChangeData.currentStatus} to ${statusChangeData.newStatus}`
        );
      }
      setChangeStatusModalOpened(false);
      setStatusChangeData({
        listingId: null,
        currentStatus: null,
        newStatus: null,
        listingType: null,
        isUnit: false,
        unitId: null,
      });
    } catch (error) {
      console.error("Error changing status:", error);
      // Error notification is handled by the mutation hook
    } finally {
      setIsChangingStatus(false);
    }
  };

  const handleBulkStatusChange = (newStatus) => {
    if (selectedListings.size > 0) {
      const selectedItems = sortedListings.filter((l) => {
        const listing = l.listing || l.project;
        const isUnit = !!l.unit;
        // Check if this item is selected (using unit ID for units, listing ID for properties)
        const selectionId = isUnit
          ? l.unit?.id ||
            l.unit?.unitId ||
            `unit-${l.projectId || listing?.id}-${l.unit?.unitNumber}`
          : listing?.id;
        return selectionId && selectedListings.has(selectionId);
      });
      if (selectedItems.length > 0) {
        setStatusChangeData({
          listingId: null,
          currentStatus: "Multiple",
          newStatus,
          listingType:
            role === "superadmin"
              ? selectedItems[0].listing?.listingType ||
                selectedItems[0].project?.listingType
              : selectedItems[0].listing?.developer ||
                selectedItems[0].project?.developer
              ? "project"
              : "listing",
        });
        setChangeStatusModalOpened(true);
      }
    }
  };

  const handleDiscard = (
    listingId,
    listingType,
    isUnit = false,
    unitId = null
  ) => {
    setDiscardListingData({
      listingId,
      listingType,
      isUnit,
      unitId,
    });
    setDiscardModalOpened(true);
  };

  const handleDiscardConfirm = async () => {
    setIsDiscarding(true);
    try {
      if (
        role === "superadmin" &&
        discardListingData.isUnit &&
        discardListingData.unitId &&
        deleteUnit
      ) {
        // Use unit API for superadmin when discarding a unit
        await deleteUnit.mutateAsync(discardListingData.unitId);
      } else if (discardListingData.listingId) {
        // Use property API for regular properties
        await deleteProperty.mutateAsync(discardListingData.listingId);
      }
      setSelectedListings((prev) => {
        const newSet = new Set(prev);
        if (discardListingData.listingId) {
          newSet.delete(discardListingData.listingId);
        }
        return newSet;
      });
      setDiscardModalOpened(false);
      setDiscardListingData({
        listingId: null,
        listingType: null,
        isUnit: false,
        unitId: null,
      });
    } catch (error) {
      console.error("Error discarding property/unit:", error);
      // Error notification is handled by the mutation hook
    } finally {
      setIsDiscarding(false);
    }
  };

  // Filter listings based on active filters
  const filteredListings = dataSource.filter((listing) => {
    // On draft tab, show items returned by the API when isDraft=True was requested
    // Trust the API - if it returned the item when isDraft=True was requested, show it
    // This handles cases where API returns items even if isDraft=false in the response
    // Also exclude items with type === "unit" (from backend)
    if (activeTab === "drafts") {
      // When on drafts tab, the API was called with isDraft=True
      // Trust the API response - show all items returned (API should have filtered correctly)
      // No need to check isDraft field again - if API returned it, it's a draft

      // Exclude units
      const title = listing.title || "";
      const titleLower = title.toLowerCase();
      // Check if it's a unit by type, propertyCategory, or title pattern
      if (
        listing.type === "unit" ||
        listing.propertyCategory === "unit" ||
        titleLower.includes("- unit") ||
        titleLower.match(/unit\s+\d+/)
      ) {
        return false;
      }
    }

    // Skip all filters on drafts tab (API already filters by isDraft=True)
    if (activeTab !== "drafts") {
      // Search filter
      if (searchValue) {
        const searchLower = searchValue.toLowerCase();
        const titleMatch =
          listing.title?.toLowerCase().includes(searchLower) || false;
        const locationMatch =
          listing.location?.toLowerCase().includes(searchLower) || false;

        // When presentAs=unit, also search in unitNumber
        let unitNumberMatch = false;
        if (apiParams?.presentAs === "unit" && listing.unitNumber) {
          unitNumberMatch = listing.unitNumber
            .toLowerCase()
            .includes(searchLower);
        }

        // If none of the fields match, exclude this item
        if (!titleMatch && !locationMatch && !unitNumberMatch) {
          return false;
        }
      }

      // Status filter
      if (statusFilter !== "all") {
        const statusMap = {
          published: "Published",
          draft: "Draft",
          in_review: "In Review",
          inactive: "Inactive",
        };
        if (listing.status !== statusMap[statusFilter]) {
          return false;
        }
      }
    }

    // Tab filter - Role-specific logic
    // When activeTab is 'drafts', the API was called with isDraft=True, so all returned items are drafts
    // Otherwise, check if item is a draft using helper function (handles both "true" and "True")
    const isDraft =
      activeTab === "drafts"
        ? true // If we're on draft tab, API already filtered, so all items are drafts
        : checkIsDraft(listing);

    if (role === "superadmin") {
      // Admin: all, listings, projects, drafts
      if (activeTab !== "drafts" && isDraft) return false;
      if (activeTab === "listings" && listing.listingType !== "listing")
        return false;
      if (activeTab === "projects" && listing.listingType !== "project")
        return false;
      if (activeTab === "drafts" && !isDraft) return false;
    } else if (role === "developer" || role === "marketer") {
      // Developer: all (projects only, excluding drafts), drafts (draft projects only)
      const isProject = listing.developer || listing.listingType === "project";
      if (activeTab === "all") {
        // Exclude drafts from "all" tab
        if (!isProject || isDraft) return false;
      }
      if (activeTab === "drafts") {
        if (!isDraft || !isProject) return false;
      }
    } else if (role === "owner") {
      // Owner: all (listings only, excluding drafts), drafts (draft listings only)
      const isListing = !listing.developer && listing.listingType !== "project";
      if (activeTab === "all") {
        // Exclude drafts from "all" tab
        if (!isListing || isDraft) return false;
      }
      if (activeTab === "drafts") {
        if (!isDraft || !isListing) return false;
      }
    } else {
      // Agent: all (both, excluding drafts), listings, projects, drafts
      if (activeTab === "all") {
        // Exclude drafts from "all" tab
        if (isDraft) return false;
      }
      if (activeTab === "listings") {
        // Exclude projects and drafts from "listings" tab
        if (listing.developer || listing.listingType === "project")
          return false;
        if (isDraft) return false;
      }
      if (activeTab === "projects") {
        // Exclude listings and drafts from "projects" tab
        if (!listing.developer && listing.listingType !== "project")
          return false;
        if (isDraft) return false;
      }
      if (activeTab === "drafts" && !isDraft) return false;
    }

    // Skip all filters on drafts tab (API already filters by isDraft=True)
    if (activeTab !== "drafts") {
      // Price range filter
      // Apply filter if at least one value is not at default
      if (
        priceRangeFilter &&
        Array.isArray(priceRangeFilter) &&
        priceRangeFilter.length === 2
      ) {
        const [minPrice, maxPrice] = priceRangeFilter;
        // Only apply filter if at least one value is not at default (min != 1 or max != 100000000)
        if (minPrice !== 1 || maxPrice !== 100000000) {
          // For projects, use unitPrice or calculate from units
          let listingPrice = listing.price || 0;
          
          // For projects, check unitPrice or calculate min price from units
          if (listing.developer || listing.listingType === "project") {
            if (listing.unitPrice) {
              // Extract numeric value from unitPrice string like "30 USD"
              const priceMatch = listing.unitPrice.toString().match(/(\d+(?:\.\d+)?)/);
              listingPrice = priceMatch ? parseFloat(priceMatch[1]) : 0;
            } else if (listing.units && Array.isArray(listing.units) && listing.units.length > 0) {
              // Calculate minimum unit price
              const prices = listing.units
                .map((unit) => {
                  if (unit && unit.unitPrice) {
                    const priceStr = unit.unitPrice.toString().trim();
                    const priceMatch = priceStr.match(/(\d+(?:\.\d+)?)/);
                    return priceMatch ? parseFloat(priceMatch[1]) : null;
                  }
                  return null;
                })
                .filter((p) => p !== null && p > 0);
              
              if (prices.length > 0) {
                listingPrice = Math.min(...prices);
              }
            }
          }
          
          // Apply filter: if min is set (not 1), check min; if max is set (not 100000000), check max
          if (minPrice !== 1 && listingPrice < minPrice) {
            return false;
          }
          if (maxPrice !== 100000000 && listingPrice > maxPrice) {
            return false;
          }
        }
      }

      // Air direction filter
      if (airDirectionFilter !== "any") {
        // Extract directions from propertyViews array structure
        // propertyViews is an array of objects: [{ directions: ["North"], viewTypes: [...], windowViewImages: [...] }]
        let allDirections = [];

        if (listing.propertyViews && Array.isArray(listing.propertyViews)) {
          // Flatten all directions from all propertyViews
          allDirections = listing.propertyViews
            .map((pv) => pv.directions || [])
            .flat()
            .filter(Boolean);
        }

        // Fallback to airDirections if propertyViews doesn't have directions
        if (allDirections.length === 0 && listing.airDirections) {
          allDirections = listing.airDirections;
        }

        // Map filter value to direction format
        const directionMap = {
          north: ["North", "N"],
          south: ["South", "S"],
          east: ["East", "E"],
          west: ["West", "W"],
          northeast: ["Northeast", "NE", "North East"],
          northwest: ["Northwest", "NW", "North West"],
          southeast: ["Southeast", "SE", "South East"],
          southwest: ["Southwest", "SW", "South West"],
        };

        const filterDirections = directionMap[airDirectionFilter] || [
          airDirectionFilter,
        ];

        // Check if any direction matches (case-insensitive)
        const hasAirDirection = allDirections.some((dir) => {
          const dirStr = typeof dir === "string" ? dir : dir.label || dir;
          return filterDirections.some(
            (filterDir) => dirStr.toLowerCase() === filterDir.toLowerCase()
          );
        });

        if (!hasAirDirection) return false;
      }

      // Property type and unit type filters are handled by the backend
      // No client-side filtering needed - backend returns filtered results
    }

    return true;
  });

  // Determine what the API returns and how to transform
  // When presentAs=unit: API returns units (for superadmin, agents, and developers)
  // When presentAs=whole: API returns whole projects
  // Check if API actually returned units by checking items in the list
  // Check multiple items to be more robust (in case first item is not representative)
  const apiActuallyReturnsUnits =
    filteredListings.length > 0 &&
    filteredListings.some(
      (item) =>
        item.type === "unit" ||
        item.type?.toLowerCase() === "unit" ||
        item.propertyCategory === "unit" ||
        item.unitId ||
        item.unitNumber
    );

  // For agents, superadmin, and developers, if API returns units and we're showing individual units, use them
  const apiReturnsUnits =
    apiActuallyReturnsUnits &&
    projectPresentation === "individual" &&
    (activeTab === "projects" ||
      activeTab === "all" ||
      role === "developer" ||
      (role === "marketer" && activeTab === "all") ||
      (role === "agent" && (activeTab === "all" || activeTab === "projects")));

  const shouldTransformClientSide =
    !apiReturnsUnits &&
    activeTab !== "drafts" &&
    activeTab !== "listings" &&
    projectPresentation === "individual" &&
    (activeTab === "projects" || activeTab === "all");

  // isShowingWhole is already defined above
  let transformedListings;

  // PRIORITY 1: When showing "as whole" - API returns whole projects with presentAs=whole
  // CRITICAL: This must be checked FIRST and ALWAYS set unit to null
  if (isShowingWhole) {
    // When presentAs=whole, API returns whole projects - map them directly
    // ALWAYS ensure unit is null, regardless of what API returns or cached data
    transformedListings = filteredListings
      .filter((listing) => {
        // Filter out any items explicitly marked as units (defensive check)
        // Even if API accidentally returns units, filter them out
        const isExplicitUnit =
          listing.type === "unit" ||
          listing.propertyCategory === "unit" ||
          listing.unitId ||
          listing.unitNumber;
        return !isExplicitUnit;
      })
      .map((listing) => {
        // CRITICAL: When showing whole, unit MUST always be null
        // This ensures isUnit will be false in the card component (isUnit = !!item.unit)
        return {
          projectId: null,
          project: null,
          unit: null, // ALWAYS null for whole projects - this makes isUnit = false
          listing,
        };
      });
  }
  // PRIORITY 2: When showing "unit individual" and API returns units (superadmin, agent, or developer)
  else if (apiReturnsUnits && projectPresentation === "individual") {
    // API already returns units when presentAs=unit, so use them directly (works for superadmin, agents, and developers)
    transformedListings = filteredListings.map((item) => {
      // Check if item is a unit (has unit-specific fields)
      // IMPORTANT: Check type first, then unitId/unitNumber, as propertyCategory might be "project" for units
      const isUnitItem =
        item.type === "unit" ||
        item.propertyCategory === "unit" ||
        item.unitId ||
        item.unitNumber ||
        (item.type && item.type.toLowerCase() === "unit");

      if (isUnitItem) {
        // This is a unit from API, pass all fields directly
        const parentProjectId =
          item.projectId || item.parentProjectId || item.propertyId || item.id;
        // IMPORTANT: Use item.unitId explicitly - if not present and item.id exists with type='unit', use item.id
        const unitId =
          item.unitId || (item.id && item.type === "unit" ? item.id : null);

        // Extract images array - handle both array of objects and array of strings
        let unitImages = [];
        if (item.images && Array.isArray(item.images)) {
          unitImages = item.images
            .map((img) => {
              if (typeof img === "string") return img;
              return img.url || img;
            })
            .filter(Boolean);
        } else if (item.image) {
          unitImages = [item.image];
        }

        // Pass the entire unit object with all fields from API, ensuring all required fields are present
        // IMPORTANT: Ensure unitId is always set correctly - use item.unitId from API, not item.id
        const finalUnitId =
          item.unitId || (item.id && item.type === "unit" ? item.id : null);

        // Check if API includes parent project data
        const parentProject = item.project || item.parentProject || null;

        // Create proper listing object representing the parent project/listing
        // Use parent project data if available, otherwise construct from unit data
        // IMPORTANT: Even though propertyCategory might be "project" in the unit object,
        // this listing represents the parent project, not the unit itself
        const listingData = parentProject
          ? {
              ...parentProject,
              id: parentProjectId,
              projectId: parentProjectId,
              listingType: parentProject.listingType || "project",
            }
          : {
              // Construct listing from unit data with project-level information
              // The API may include project-level fields in the unit object
              id: parentProjectId,
              projectId: parentProjectId,
              title:
                item.projectName ||
                item.propertyName ||
                item.title ||
                "Project",
              // Build full location string like project cards show (streetAddress, neighborhood, city, country)
              location:
                item.location ||
                item.address ||
                (() => {
                  const locationParts = [];
                  if (item.streetAddress && item.streetAddress.trim())
                    locationParts.push(item.streetAddress.trim());
                  if (item.neighborhood && item.neighborhood.trim())
                    locationParts.push(item.neighborhood.trim());
                  if (item.city && item.city.trim())
                    locationParts.push(item.city.trim());
                  if (item.country && item.country.trim())
                    locationParts.push(item.country.trim());
                  return locationParts.length > 0
                    ? locationParts.join(", ")
                    : "";
                })(),
              country: item.country,
              city: item.city,
              neighborhood: item.neighborhood,
              streetAddress: item.streetAddress,
              // For units, the parent is always a project
              listingType: "project",
              developer: item.developerName || item.developer || null,
              developerName: item.developerName || item.developer || null,
              price: item.price || null,
              currency: item.currency || "$",
              images: item.projectImages || item.images || [],
              image: item.projectImage || item.image || null,
              specs: item.specs || {
                beds: item.numberOfRooms || 0,
                baths: item.numberOfBathrooms || 0,
                area: item.totalArea || 0,
                units: item.totalUnits || 0,
                buildings: item.numberOfBuildings || item.totalBuildings || 0,
              },
              airDirections: item.airDirections || [],
              status: item.status || "Published",
              isDraft: item.isDraft || false,
              isPublished:
                item.isPublished !== undefined ? item.isPublished : true,
              metrics: item.metrics || {},
              createdAt: item.projectCreatedAt || item.createdAt,
              keyBy: item.keyBy || null,
              // This represents the parent project, so propertyCategory should be 'project'
              propertyCategory: "project",
              latitude: item.latitude,
              longitude: item.longitude,
              amenities: item.amenities || [],
              projectLogo: item.projectLogo || null,
              owner: item.owner || null,
              // IMPORTANT: Explicitly preserve projectName from unit object to listing
              projectName: item.projectName || parentProject?.projectName || null,
            };

        return {
          projectId: parentProjectId,
          project: parentProject,
          unit: {
            // Preserve all fields from API response
            ...item,
            id: finalUnitId,
            unitId: finalUnitId, // Always use the explicit unitId field
            // Ensure these fields are correctly set
            unitNumber: item.unitNumber || "N/A",
            buildingName: item.buildingName || "Building",
            bedrooms: item.bedrooms || 0,
            bathrooms: item.bathrooms || 0,
            unitSize: item.unitSize || "",
            floorNumber: item.floorNumber || 0,
            unitPrice: item.unitPrice || "0",
            availabilityStatus: item.availabilityStatus || "Available",
            // IMPORTANT: Explicitly preserve projectName from unit object
            projectName: item.projectName || null,
            // IMPORTANT: Explicitly preserve propertyViews AFTER spread to ensure it's not lost
            // The spread includes propertyViews, but we explicitly set it to ensure it's preserved
            propertyViews: item.propertyViews,
            // For units: ONLY use airDirection (direct array like ["West", "North"])
            // Do NOT extract from propertyViews for units
            airDirection:
              item.airDirection &&
              Array.isArray(item.airDirection) &&
              item.airDirection.length > 0
                ? item.airDirection
                : [],
            features: item.features || [],
            amenities: item.amenities || [],
            hasParking: item.hasParking || false,
            parkingQuantity: item.parkingQuantity || 0,
            views: item.views || 0,
            likes: item.likes || 0,
            calls: item.calls || 0,
            whatsapp: item.whatsapp || 0,
            leads: item.leads || 0,
            createdAt: item.createdAt,
            images: unitImages,
            // Location fields
            country: item.country,
            city: item.city,
            streetAddress: item.streetAddress,
            neighborhood: item.neighborhood,
          },
          listing: listingData,
        };
      } else {
        // This could be a listing (not a unit) - handle it for "all" tab
        // When presentAs=unit is set for "all" tab, API might return both units and listings
        if (activeTab === "all") {
          // Keep listing as-is
          return { projectId: null, project: null, unit: null, listing: item };
        } else {
          // For projects tab, this shouldn't happen with presentAs=unit, but handle it
          return { projectId: null, project: null, unit: null, listing: item };
        }
      }
    });
  }
  // When showing "unit individual" but API doesn't return units (non-superadmin) - transform client-side
  else if (shouldTransformClientSide) {
    // For "all" tab, transform projects to units but keep listings as-is
    if (activeTab === "all") {
      const transformed = [];
      filteredListings.forEach((item) => {
        const isProject = item.developer || item.listingType === "project";
        const isListing = !isProject && item.listingType !== "project";

        if (isProject) {
          // Transform project to units (client-side transformation)
          const numUnits = item.specs?.units || 5;
          for (let i = 1; i <= Math.min(numUnits, 10); i++) {
            const seed = item.id * 1000 + i;
            const bedrooms = (seed % 4) + 1;
            const bathrooms = ((seed * 3) % 3) + 1;
            const area = ((seed * 7) % 200) + 50;
            const floor = ((seed * 11) % 20) + 1;
            const price = ((seed * 13) % 500000) + 200000;
            const hasParking = seed % 2 === 0;

            const projectId =
              item.id ||
              item._id ||
              `project-${Math.random().toString(36).substr(2, 9)}`;
            transformed.push({
              projectId: projectId,
              project: item,
              unit: {
                id: `${projectId}-unit-${i}`,
                unitNumber: `${i}`,
                bedrooms: bedrooms,
                bathrooms: bathrooms,
                unitSize: `${area} sqm`,
                floorNumber: floor,
                unitPrice: `${price} ${item.currency || "USD"}`,
                features: hasParking ? ["Parking"] : [],
                airDirection: item.airDirections || [],
                images: item.images || [item.image].filter(Boolean),
                sketchUrl: item.image,
              },
              listing: item,
            });
          }
        } else if (isListing) {
          // Keep listing as-is
          transformed.push({
            projectId: null,
            project: null,
            unit: null,
            listing: item,
          });
        }
      });
      transformedListings = transformed;
    } else {
      // For "projects" tab, transform all projects to units
      const units = [];
      filteredListings.forEach((project) => {
        if (project.developer || project.listingType === "project") {
          const numUnits = project.specs?.units || 5;
          for (let i = 1; i <= Math.min(numUnits, 10); i++) {
            const seed = project.id * 1000 + i;
            const bedrooms = (seed % 4) + 1;
            const bathrooms = ((seed * 3) % 3) + 1;
            const area = ((seed * 7) % 200) + 50;
            const floor = ((seed * 11) % 20) + 1;
            const price = ((seed * 13) % 500000) + 200000;
            const hasParking = seed % 2 === 0;

            // Ensure we have a valid project ID for key generation
            const projectId =
              project.id ||
              project._id ||
              `project-${Math.random().toString(36).substr(2, 9)}`;
            units.push({
              projectId: projectId,
              project: project,
              unit: {
                id: `${projectId}-unit-${i}`,
                unitNumber: `${i}`,
                bedrooms: bedrooms,
                bathrooms: bathrooms,
                unitSize: `${area} sqm`,
                floorNumber: floor,
                unitPrice: `${price} ${project.currency || "USD"}`,
                features: hasParking ? ["Parking"] : [],
                airDirection: project.airDirections || [],
                images: project.images || [project.image].filter(Boolean),
                sketchUrl: project.image,
              },
            });
          }
        } else {
          units.push({
            projectId: null,
            project: null,
            unit: null,
            listing: project,
          });
        }
      });
      transformedListings = units;
    }
  } else {
    // Default case: map listings to the expected format (for non-project tabs or when not showing whole)
    // For "all" tab with individual view: only do client-side transformation if API doesn't return units
    // If API returns units (presentAs=unit), they're already handled in the apiReturnsUnits block above
    if (
      activeTab === "all" &&
      projectPresentation === "individual" &&
      !apiReturnsUnits
    ) {
      // Transform projects to units, keep listings as-is
      const transformed = [];
      filteredListings.forEach((item) => {
        const isProject = item.developer || item.listingType === "project";
        const isListing = !isProject && item.listingType !== "project";

        if (isProject) {
          // Transform project to units (client-side transformation)
          const numUnits = item.specs?.units || 5;
          for (let i = 1; i <= Math.min(numUnits, 10); i++) {
            const seed = item.id * 1000 + i;
            const bedrooms = (seed % 4) + 1;
            const bathrooms = ((seed * 3) % 3) + 1;
            const area = ((seed * 7) % 200) + 50;
            const floor = ((seed * 11) % 20) + 1;
            const price = ((seed * 13) % 500000) + 200000;
            const hasParking = seed % 2 === 0;

            const projectId =
              item.id ||
              item._id ||
              `project-${Math.random().toString(36).substr(2, 9)}`;
            transformed.push({
              projectId: projectId,
              project: item,
              unit: {
                id: `${projectId}-unit-${i}`,
                unitNumber: `${i}`,
                bedrooms: bedrooms,
                bathrooms: bathrooms,
                unitSize: `${area} sqm`,
                floorNumber: floor,
                unitPrice: `${price} ${item.currency || "USD"}`,
                features: hasParking ? ["Parking"] : [],
                airDirection: item.airDirections || [],
                images: item.images || [item.image].filter(Boolean),
                sketchUrl: item.image,
              },
              listing: item,
            });
          }
        } else if (isListing) {
          // Keep listing as-is
          transformed.push({
            projectId: null,
            project: null,
            unit: null,
            listing: item,
          });
        }
      });
      transformedListings = transformed;
    } else {
      transformedListings = filteredListings.map((item) => {
        // Safety check: if this looks like a unit and we're showing individual units, transform it
        const looksLikeUnit =
          (item.type === "unit" ||
            item.type?.toLowerCase() === "unit" ||
            item.propertyCategory === "unit" ||
            item.unitId ||
            item.unitNumber) &&
          projectPresentation === "individual" &&
          (activeTab === "projects" || activeTab === "all");

        if (looksLikeUnit) {
          // Reuse the same transformation logic from the apiReturnsUnits block
          const parentProjectId =
            item.projectId ||
            item.parentProjectId ||
            item.propertyId ||
            item.id;
          const unitId =
            item.unitId || (item.id && item.type === "unit" ? item.id : null);
          const finalUnitId =
            item.unitId || (item.id && item.type === "unit" ? item.id : null);

          let unitImages = [];
          if (item.images && Array.isArray(item.images)) {
            unitImages = item.images
              .map((img) => {
                if (typeof img === "string") return img;
                return img.url || img;
              })
              .filter(Boolean);
          } else if (item.image) {
            unitImages = [item.image];
          }

          const parentProject = item.project || item.parentProject || null;
          const listingData = parentProject
            ? {
                ...parentProject,
                id: parentProjectId,
                projectId: parentProjectId,
                listingType: parentProject.listingType || "project",
              }
            : {
                id: parentProjectId,
                projectId: parentProjectId,
                title:
                  item.projectName ||
                  item.propertyName ||
                  item.title ||
                  "Project",
                location:
                  item.location ||
                  item.address ||
                  (item.city && item.country
                    ? `${item.city}, ${item.country}`
                    : item.city || item.country || ""),
                country: item.country,
                city: item.city,
                listingType: "project",
                developer: item.developerName || item.developer || null,
                developerName: item.developerName || item.developer || null,
                propertyCategory: "project",
                keyBy: item.keyBy || null,
                // IMPORTANT: Explicitly preserve projectName from unit object to listing
                projectName: item.projectName || parentProject?.projectName || null,
              };

          return {
            projectId: parentProjectId,
            project: parentProject,
            unit: {
              ...item,
              id: finalUnitId,
              unitId: finalUnitId,
              unitNumber: item.unitNumber || "N/A",
              buildingName: item.buildingName || "Building",
              bedrooms: item.bedrooms || 0,
              bathrooms: item.bathrooms || 0,
              unitSize: item.unitSize || "",
              floorNumber: item.floorNumber || 0,
              unitPrice: item.unitPrice || "0",
              availabilityStatus: item.availabilityStatus || "Available",
              // IMPORTANT: Explicitly preserve projectName from unit object
              projectName: item.projectName || null,
              // IMPORTANT: Explicitly preserve propertyViews AFTER spread to ensure it's not lost
              // The spread includes propertyViews, but we explicitly set it to ensure it's preserved
              propertyViews: item.propertyViews,
              // For units: ONLY use airDirection (direct array like ["West", "North"])
              // Do NOT extract from propertyViews for units
              airDirection:
                item.airDirection &&
                Array.isArray(item.airDirection) &&
                item.airDirection.length > 0
                  ? item.airDirection
                  : [],
              features: item.features || [],
              images: unitImages,
            },
            listing: listingData,
          };
        }

        return { projectId: null, project: null, unit: null, listing: item };
      });
    }
  }

  // Use server-side pagination from API response
  // The API already handles pagination and sorting, so we use the transformed data directly
  // No client-side sorting needed - API provides sorted values
  let sortedListings = transformedListings;

  // Get pagination data from API response
  const pagination = apiData?.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;
  const totalItems = pagination.totalItems || 0;
  const itemsPerPageFromAPI = pagination.itemsPerPage || itemsPerPage;

  // Use API-paginated data directly (no client-side pagination needed)
  const paginatedListings = sortedListings;

  // For map and split views, use all transformed data (but API already paginated it)
  const listingsForMapAndSplit = sortedListings;

  // Add ref at top of component:
  const mapViewRef = useRef(null);

  const renderContent = () => {
    // Show loader when fetching data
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

    // Show error state if there's an error
    if (error) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center">
            <div className="text-red-500 mb-4">
              <svg
                className="w-16 h-16"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              Failed to load properties
            </h3>
            <p className="text-sm text-gray-500">
              {error.message || "Please try again later."}
            </p>
          </div>
        </div>
      );
    }

    // Force list view when on drafts tab
    const effectiveView = activeTab === "drafts" ? "list" : currentView;

    switch (effectiveView) {
      case "map":
        return (
          <div className="h-full w-full px-5 py-2">
            <PropertiesMapView
              ref={mapViewRef}
              listings={listingsForMapAndSplit}
              selectedListings={selectedListings}
              showCheckboxes={selectedListings.size > 0}
              onSelectListing={handleSelectListing}
              onMoreOptions={handleMoreOptions}
              onStatusChange={
                role === "superadmin"
                  ? (id, newStatus) => {
                      const item = listingsForMapAndSplit.find((item) => {
                        const listing = item.listing || item.project;
                        return listing?.id === id;
                      });
                      if (item) {
                        const listing = item.listing || item.project;
                        const isUnit = !!item.unit;
                        const unitId =
                          isUnit && item.unit
                            ? item.unit.unitId || item.unit.id
                            : null;
                        handleStatusChange(
                          id,
                          listing.status,
                          newStatus,
                          listing.listingType,
                          isUnit,
                          unitId
                        );
                      }
                    }
                  : undefined
              }
              onDiscard={(id, listingType) => {
                const item = listingsForMapAndSplit.find((item) => {
                  const listing = item.listing || item.project;
                  return listing?.id === id;
                });
                if (item) {
                  const isUnit = !!item.unit;
                  const unitId =
                    isUnit && item.unit
                      ? item.unit.unitId || item.unit.id
                      : null;
                  handleDiscard(id, listingType, isUnit, unitId);
                } else {
                  handleDiscard(id, listingType, false, null);
                }
              }}
              role={role}
              projectPresentation={projectPresentation}
              currentView={currentView}
              onViewChange={(value) =>
                handleFilterChange({ ...currentQuery, view: value })
              }
              activeTab={activeTab}
            />
          </div>
        );
      case "split":
        return (
          <div className="h-full w-full">
            <PropertiesSplitView
              listings={listingsForMapAndSplit}
              selectedListings={selectedListings}
              showCheckboxes={selectedListings.size > 0}
              onSelectListing={handleSelectListing}
              onMoreOptions={handleMoreOptions}
              onStatusChange={
                role === "superadmin"
                  ? (id, newStatus) => {
                      const item = listingsForMapAndSplit.find((item) => {
                        const listing = item.listing || item.project;
                        return listing?.id === id;
                      });
                      if (item) {
                        const listing = item.listing || item.project;
                        const isUnit = !!item.unit;
                        const unitId =
                          isUnit && item.unit
                            ? item.unit.unitId || item.unit.id
                            : null;
                        handleStatusChange(
                          id,
                          listing.status,
                          newStatus,
                          listing.listingType,
                          isUnit,
                          unitId
                        );
                      }
                    }
                  : undefined
              }
              onDiscard={(id, listingType) => {
                const item = listingsForMapAndSplit.find((item) => {
                  const listing = item.listing || item.project;
                  return listing?.id === id;
                });
                if (item) {
                  const isUnit = !!item.unit;
                  const unitId =
                    isUnit && item.unit
                      ? item.unit.unitId || item.unit.id
                      : null;
                  handleDiscard(id, listingType, isUnit, unitId);
                } else {
                  handleDiscard(id, listingType, false, null);
                }
              }}
              role={role}
              projectPresentation={projectPresentation}
            />
          </div>
        );
      case "list":
      default:
        return (
          <div className="flex flex-col h-full">
            <div className="flex-1 px-5 py-2">
              {paginatedListings.length > 0 ? (
                <div className="space-y-4">
                  {paginatedListings.map((item, index) => {
                    const listing = item.listing || item.project;
                    const isUnit = !!item.unit;
                    // Generate unique key that includes projectPresentation to force re-render on view switch
                    // Also handle cases where IDs might be undefined
                    const baseId = isUnit
                      ? item.unit?.id ||
                        `${item.projectId || listing?.id || "unit"}-unit-${
                          item.unit?.unitNumber || index
                        }`
                      : listing?.id || `listing-${index}`;
                    const uniqueKey = `${projectPresentation}-${baseId}-${index}`;
                    // For units, use unit ID for selection (so each unit is selected individually)
                    // For regular listings/projects, use listing.id
                    const selectionId = isUnit
                      ? item.unit?.id ||
                        item.unit?.unitId ||
                        `unit-${item.projectId || listing?.id}-${
                          item.unit?.unitNumber || index
                        }`
                      : listing?.id;
                    // Keep propertyId for operations that need the project ID (like delete, share)
                    const propertyId = isUnit
                      ? item.projectId || listing?.id
                      : listing?.id;

                    return (
                      <PropertiesCard
                        key={uniqueKey}
                        listing={listing}
                        isUnit={isUnit}
                        onRefetch={refetch}
                        unit={item.unit}
                        project={item.project}
                        isSelected={selectedListings.has(selectionId)}
                        showCheckboxes={selectedListings.size > 0}
                        onSelect={() => handleSelectListing(selectionId)}
                        onMoreOptions={(
                          action,
                          listingData,
                          isUnitFlag,
                          unitData
                        ) => {
                          // Pass the projectId for units to ensure we have the correct ID
                          const projectIdForUnit = isUnitFlag
                            ? item.projectId || listing?.id
                            : null;
                          handleMoreOptions(
                            action,
                            listingData,
                            isUnitFlag,
                            unitData,
                            projectIdForUnit
                          );
                        }}
                        onStatusChange={
                          role === "superadmin"
                            ? (id, newStatus) => {
                                // For units, extract unitId from the unit object
                                const unitId =
                                  isUnit && item.unit
                                    ? item.unit.unitId || item.unit.id || null
                                    : null;
                                // Pass the listing id (which is projectId for units) and unitId separately
                                handleStatusChange(
                                  id,
                                  listing.status,
                                  newStatus,
                                  listing.listingType,
                                  isUnit,
                                  unitId
                                );
                              }
                            : undefined
                        }
                        onDiscard={(id, listingType) => {
                          // For units, extract unitId from the unit object
                          const unitId =
                            isUnit && item.unit
                              ? item.unit.unitId || item.unit.id || null
                              : null;
                          handleDiscard(id, listingType, isUnit, unitId);
                        }}
                        role={role}
                        projectPresentation={projectPresentation}
                        activeTab={activeTab}
                      />
                    );
                  })}
                </div>
              ) : (
                <NotFound
                  message="No properties found"
                  description="Try adjusting your search or filter to find what you're looking for."
                />
              )}
            </div>

            {paginatedListings.length > 0 && (
              <div className="bg-white border-t border-gray-200">
                <PropertiesPagination
                  currentPage={pagination.currentPage || currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  itemsPerPage={itemsPerPageFromAPI}
                  onPageChange={handlePageChangeWrapper}
                  itemLabel={
                    apiReturnsUnits ||
                    (shouldTransformClientSide &&
                      projectPresentation === "individual")
                      ? "Units"
                      : activeTab === "projects"
                      ? "Projects"
                      : activeTab === "listings"
                      ? "Listings"
                      : activeTab === "drafts"
                      ? "Drafts"
                      : role === "developer" || role === "marketer"
                      ? "Projects"
                      : role === "superadmin"
                      ? "Properties"
                      : "Items"
                  }
                />
              </div>
            )}
          </div>
        );
    }
  };

  // Add useEffect to watch for filter bar height changes:
  useEffect(() => {
    if (currentView === "map" && mapViewRef.current) {
      // Trigger resize when view changes to map
      setTimeout(() => {
        mapViewRef.current?.resize();
      }, 300);
    }
  }, [currentView]);

  return (
    <div
      className={`${
        currentView !== "list" ? "h-[calc(100vh+50px)]" : "h-[calc(100vh-70px)]"
      } flex flex-col bg-[#F8FAFC] overflow-auto`}
    >
      {/* Header */}
      <div className="relative">
        <PropertiesHeader role={role} />
      </div>
      {/* Filter Bar */}
      <div className="relative">
        <PropertiesFilterBar
          role={role}
          searchValue={searchValue}
          onSearchChange={(value) =>
            handleFilterChange({ ...currentQuery, search: value })
          }
          sortBy={sortBy}
          onSortChange={(value) =>
            handleFilterChange({ ...currentQuery, sort: value })
          }
          statusFilter={statusFilter}
          onStatusChange={(value) =>
            handleFilterChange({ ...currentQuery, status: value })
          }
          propertyFilter={propertyFilter}
          onPropertyChange={(value) =>
            handleFilterChange({ ...currentQuery, property: value })
          }
          unitTypeFilter={unitTypeFilter}
          onUnitTypeChange={(value) =>
            handleFilterChange({ ...currentQuery, unitType: value })
          }
          stayTypeFilter={stayTypeFilter}
          onStayTypeChange={(value) =>
            handleFilterChange({ ...currentQuery, stayType: value })
          }
          currentView={currentView}
          onViewChange={(value) =>
            handleFilterChange({ ...currentQuery, view: value })
          }
          activeTab={activeTab}
          onTabChange={(value) =>
            handleFilterChange({ ...currentQuery, tab: value })
          }
          tabCounts={tabCounts}
          priceRangeFilter={priceRangeFilter}
          onPriceRangeChange={(value) =>
            handleFilterChange({ ...currentQuery, priceRange: value })
          }
          amenitiesFilter={amenitiesFilter}
          onAmenitiesChange={(value) =>
            handleFilterChange({ ...currentQuery, amenities: value })
          }
          projectPresentation={projectPresentation}
          onProjectPresentationChange={(value) =>
            handleFilterChange({ ...currentQuery, projectPresentation: value })
          }
          airDirectionFilter={airDirectionFilter}
          onAirDirectionChange={(value) =>
            handleFilterChange({ ...currentQuery, airDirection: value })
          }
          roleFilter={roleFilter}
          onRoleChange={(value) =>
            handleFilterChange({ ...currentQuery, roleFilter: value })
          }
          listings={rawDataSource}
        />
      </div>

      {/* Content Area */}
      <div
        ref={contentRef}
        className={`flex-1 ${
          currentView === "map" || currentView === "split"
            ? "overflow-hidden"
            : "overflow-visible"
        }`}
      >
        {renderContent()}
      </div>

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedListings.size}
        totalCount={sortedListings.length}
        itemType={
          role === "developer" || role === "marketer"
            ? "Project"
            : role === "superadmin"
            ? "Property"
            : "Listing"
        }
        onClearSelection={() => {
          setSelectedListings(new Set());
          setCurrentListingForModal(null);
        }}
        onSelectAll={handleSelectAll}
        onShare={handleBulkShare}
        onDelete={handleBulkDelete}
        isAllSelected={
          selectedListings.size === sortedListings.length &&
          sortedListings.length > 0
        }
        showStatusDropdown={role === "superadmin"}
        onStatusChange={role === "superadmin" ? handleBulkStatusChange : null}
        onSendEmail={role === "superadmin" ? handleBulkSendEmail : null}
        role={role}
        leftOffset="100px"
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
        listingType={getDeleteModalListingType()}
      />

      {/* Change Status Confirmation Modal - Admin only */}
      {role === "superadmin" && (
        <ChangeStatusModal
          opened={changeStatusModalOpened}
          onClose={() => {
            setChangeStatusModalOpened(false);
            setStatusChangeData({
              listingId: null,
              currentStatus: null,
              newStatus: null,
              listingType: null,
            });
          }}
          onConfirm={handleStatusChangeConfirm}
          currentStatus={statusChangeData.currentStatus}
          newStatus={statusChangeData.newStatus}
          listingType={statusChangeData.listingType}
          isLoading={isChangingStatus}
        />
      )}

      {/* Discard Confirmation Modal - Available for all users */}
      <DiscardConfirmationModal
        opened={discardModalOpened}
        onClose={() => {
          setDiscardModalOpened(false);
          setDiscardListingData({ listingId: null, listingType: null });
        }}
        onConfirm={handleDiscardConfirm}
        listingType={discardListingData.listingType}
        isLoading={isDiscarding}
      />
    </div>
  );
};

export default Properties;
