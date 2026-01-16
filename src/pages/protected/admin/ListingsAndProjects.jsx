import React, { useEffect } from "react";
import { useQueryParams, StringParam, NumberParam } from 'use-query-params';
import Properties from "../../../components/properties/Properties";

const ListingsAndProjects = () => {
    // Superadmin-specific query parameters
    const [query, setQuery] = useQueryParams({
        search: StringParam,
        sort: StringParam,
        status: StringParam,
        property: StringParam,
        unitType: StringParam,
        stayType: StringParam,
        view: StringParam,
        tab: StringParam,
        page: NumberParam,
        priceMin: NumberParam,
        priceMax: NumberParam,
        amenities: StringParam,
        airDirection: StringParam,
        projectPresentation: StringParam,
        role: StringParam,
    });

    // Use defaults when query params are undefined
    const searchValue = query.search || '';
    const sortBy = query.sort || 'newest';
    const statusFilter = query.status || 'all';
    const propertyFilter = query.property || 'all';
    const unitTypeFilter = query.unitType || 'all';
    const stayTypeFilter = query.stayType || 'all';
    const currentView = query.view || 'list';
    const activeTab = query.tab || 'all';
    const currentPage = query.page || 1;
    const priceRangeFilter = query.priceMin !== undefined && query.priceMax !== undefined 
        ? [query.priceMin, query.priceMax] 
        : null;
    const amenitiesFilter = query.amenities || 'all';
    const airDirectionFilter = query.airDirection || 'any';
    const projectPresentation = query.projectPresentation || 'whole';
    const roleFilter = query.role || 'all';

    // Clean up projectPresentation and unitType from URL when on listings tab
    useEffect(() => {
        if (activeTab === 'listings') {
            if (query.projectPresentation || query.unitType) {
                setQuery({
                    projectPresentation: undefined,
                    unitType: undefined,
                }, 'replace'); // Use replace to avoid adding to history
            }
        }
    }, [activeTab, query.projectPresentation, query.unitType, setQuery]); // Only run when tab changes or these params exist

    const handleFilterChange = (filters) => {
        // Check if only the view is changing (preserve pagination)
        const onlyViewChanged = 
            filters.view !== currentView &&
            (filters.search === undefined || filters.search === searchValue) &&
            (filters.sort === undefined || filters.sort === sortBy) &&
            (filters.status === undefined || filters.status === statusFilter) &&
            (filters.property === undefined || filters.property === propertyFilter) &&
            (filters.unitType === undefined || filters.unitType === unitTypeFilter) &&
            (filters.stayType === undefined || filters.stayType === stayTypeFilter) &&
            (filters.tab === undefined || filters.tab === activeTab) &&
            (filters.priceRange === undefined || JSON.stringify(filters.priceRange) === JSON.stringify(priceRangeFilter)) &&
            (filters.amenities === undefined || filters.amenities === amenitiesFilter) &&
            (filters.airDirection === undefined || filters.airDirection === airDirectionFilter) &&
            (filters.projectPresentation === undefined || filters.projectPresentation === projectPresentation) &&
            (filters.roleFilter === undefined || filters.roleFilter === roleFilter);

        // Determine the active tab (use filters.tab if provided, otherwise current activeTab)
        const currentActiveTab = filters.tab !== undefined ? filters.tab : activeTab;
        
        setQuery({
            search: filters.search || undefined,
            sort: filters.sort !== 'newest' ? filters.sort : undefined,
            status: filters.status !== 'all' ? filters.status : undefined,
            property: filters.property !== 'all' ? filters.property : undefined,
            // Exclude unitType from URL when on listings tab
            unitType: (currentActiveTab === 'listings' || filters.tab === 'listings') ? undefined : (filters.unitType !== 'all' ? filters.unitType : undefined),
            stayType: filters.stayType !== 'all' ? filters.stayType : undefined,
            view: filters.view !== 'list' ? filters.view : undefined,
            tab: filters.tab !== 'all' ? filters.tab : undefined,
            priceMin: filters.priceRange && filters.priceRange[0] > 0 ? filters.priceRange[0] : undefined,
            priceMax: filters.priceRange && filters.priceRange[1] < 1000000000 ? filters.priceRange[1] : undefined,
            amenities: filters.amenities !== 'all' ? filters.amenities : undefined,
            airDirection: filters.airDirection !== 'any' ? filters.airDirection : undefined,
            // Exclude projectPresentation from URL when on listings tab
            projectPresentation: (currentActiveTab === 'listings' || filters.tab === 'listings') ? undefined : (filters.projectPresentation !== 'whole' ? filters.projectPresentation : undefined),
            role: filters.roleFilter !== 'all' ? filters.roleFilter : undefined,
            page: onlyViewChanged ? (query.page || 1) : undefined, // Preserve page if only view changed, otherwise reset to page 1
        });
    };

    const handlePageChange = (newPage) => {
        setQuery({
            page: newPage > 1 ? newPage : undefined,
        });
    };

    return (
        <Properties 
            role="superadmin"
                    searchValue={searchValue}
                    sortBy={sortBy}
                    statusFilter={statusFilter}
                    propertyFilter={propertyFilter}
                    unitTypeFilter={unitTypeFilter}
                    stayTypeFilter={stayTypeFilter}
                    currentView={currentView}
                    activeTab={activeTab}
            currentPage={currentPage}
                    priceRangeFilter={priceRangeFilter}
                    amenitiesFilter={amenitiesFilter}
            airDirectionFilter={airDirectionFilter}
                    projectPresentation={projectPresentation}
            roleFilter={roleFilter}
            onFilterChange={handleFilterChange}
            onPageChange={handlePageChange}
        />
    );
};

export default ListingsAndProjects;
