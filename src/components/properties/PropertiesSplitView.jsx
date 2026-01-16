import React, { useRef, useState, useCallback } from 'react';
import MapViewCard from './MapViewCard';
import ListingSplitViewCard from './ListingSplitViewCard';
import ProjectSplitViewCard from './ProjectSplitViewCard';
import UnitSplitViewCard from './UnitSplitViewCard';
import PropertiesMapView from './PropertiesMapView';
import NotFound from '../shared/NotFound';

const PropertiesSplitView = ({ listings, selectedListings = new Set(), onSelectListing, onMoreOptions, showCheckboxes = false, onStatusChange, onDiscard, role = 'superadmin', projectPresentation = 'whole' }) => {
    const cardRefs = useRef({});
    const scrollContainerRef = useRef(null);
    const mapViewRef = useRef(null);
    const [hoveredCardIndex, setHoveredCardIndex] = useState(null);

    const handleCardHover = useCallback((index) => {
        setHoveredCardIndex(index);
    }, []);

    const handleCardLeave = useCallback(() => {
        setHoveredCardIndex(null);
    }, []);

    const handlePinClick = useCallback((index) => {
        const cardRef = cardRefs.current[index];
        if (cardRef && scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            
            // Use getBoundingClientRect to get accurate positions relative to viewport
            const cardRect = cardRef.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            
            // Calculate positions relative to the container
            const cardTopRelative = cardRect.top - containerRect.top + container.scrollTop;
            const cardHeight = cardRef.offsetHeight;
            const containerHeight = container.clientHeight;
            const currentScrollTop = container.scrollTop;
            
            // Calculate the card's position relative to the visible area
            const cardVisibleTop = cardRect.top - containerRect.top;
            const cardVisibleBottom = cardVisibleTop + cardHeight;
            
            // Check if card is already fully visible
            const isFullyVisible = cardVisibleTop >= 0 && cardVisibleBottom <= containerHeight;
            
            if (!isFullyVisible) {
                // Always scroll to show the card at the top with a small padding
                const padding = 12;
                const scrollTo = cardTopRelative - padding;
                
                // Ensure scroll position is not negative
                const finalScrollTo = Math.max(0, scrollTo);
                
                // Ensure we don't scroll past the bottom
                const maxScroll = container.scrollHeight - containerHeight;
                const clampedScrollTo = Math.min(finalScrollTo, maxScroll);
                
                // Smooth scroll
                container.scrollTo({
                    top: clampedScrollTo,
                    behavior: 'smooth'
                });
            }

            // Add a highlight effect
            cardRef.classList.add('ring-2', 'ring-blue-500', 'ring-offset-2');
            setTimeout(() => {
                cardRef.classList.remove('ring-2', 'ring-blue-500', 'ring-offset-2');
            }, 2000);
        }
    }, []);

    // Determine the appropriate message based on role and projectPresentation
    const getEmptyStateMessage = () => {
        if (projectPresentation === 'individual') {
            return 'No units found';
        }
        
        // If projectPresentation is 'whole', we're showing projects
        if (projectPresentation === 'whole') {
            return 'No properties found';
        }
        
        // Default to listings
        return 'No listings found';
    };

    const hasListings = listings && listings.length > 0;

    return (
        <div className="flex h-full gap-2 px-5 pt-2">
            {/* Left Side - List View */}
            <div 
                ref={scrollContainerRef}
                className="overflow-y-auto flex-shrink-0"
                style={{ width: '355px' }} // 343px card width + 20px padding on each side + 8px gap
            >
                {hasListings ? (
                    <div className="space-y-3">
                        {listings.map((item, index) => {
                            const listing = item.listing || item.project;
                            const isUnit = !!item.unit;
                            const uniqueKey = isUnit ? item.unit.id : listing.id;
                            
                            // For units, use unit ID for selection (so each unit is selected individually)
                            // For regular listings/projects, use listing.id
                            const selectionId = isUnit 
                                ? (item.unit?.id || item.unit?.unitId || `unit-${item.projectId || listing?.id}-${item.unit?.unitNumber}`)
                                : listing?.id;
                            // Keep propertyId for operations that need the project ID
                            const propertyId = isUnit ? (item.projectId || listing?.id) : listing?.id;
                            
                            // Use ListingSplitViewCard for listings (propertyCategory === "listing") in split view
                            const isListing = !isUnit && listing.propertyCategory === 'listing';
                            // Use ProjectSplitViewCard for projects (propertyCategory === "project") in split view
                            const isProject = !isUnit && listing.propertyCategory === 'project';
                            
                            return (
                                <div
                                    key={uniqueKey}
                                    ref={(el) => {
                                        if (el) {
                                            cardRefs.current[index] = el;
                                        }
                                    }}
                                    onMouseEnter={() => handleCardHover(index)}
                                    onMouseLeave={handleCardLeave}
                                    className="transition-all duration-200"
                                >
                                    {isUnit ? (
                                        <UnitSplitViewCard
                                            listing={listing}
                                            unit={item.unit}
                                            isSelected={selectedListings.has(selectionId)}
                                            showCheckboxes={showCheckboxes || selectedListings.size > 0}
                                            onSelect={() => onSelectListing?.(selectionId)}
                                            onMoreOptions={(action, listingData, unitData) => {
                                                if (onMoreOptions) {
                                                    onMoreOptions(action, listingData, true, unitData, item.projectId || listing.id);
                                                }
                                            }}
                                            onStatusChange={onStatusChange}
                                            role={role}
                                        />
                                            ) : isListing ? (
                                                <ListingSplitViewCard
                                                    listing={listing}
                                                    isSelected={selectedListings.has(selectionId)}
                                                    showCheckboxes={showCheckboxes || selectedListings.size > 0}
                                                    onSelect={() => onSelectListing?.(selectionId)}
                                            onMoreOptions={(action, listingData) => {
                                                if (onMoreOptions) {
                                                    onMoreOptions(action, listingData, false, null, null);
                                                }
                                            }}
                                            onStatusChange={onStatusChange}
                                            role={role}
                                        />
                                            ) : isProject ? (
                                                <ProjectSplitViewCard
                                                    listing={listing}
                                                    isSelected={selectedListings.has(selectionId)}
                                                    showCheckboxes={showCheckboxes || selectedListings.size > 0}
                                                    onSelect={() => onSelectListing?.(selectionId)}
                                            onMoreOptions={(action, listingData) => {
                                                if (onMoreOptions) {
                                                    onMoreOptions(action, listingData, false, null, null);
                                                }
                                            }}
                                            onStatusChange={onStatusChange}
                                            role={role}
                                        />
                                    ) : (
                                        <MapViewCard
                                            listing={listing}
                                            isUnit={isUnit}
                                            unit={item.unit}
                                            isSelected={selectedListings.has(propertyId)}
                                            showCheckboxes={showCheckboxes || selectedListings.size > 0}
                                            onSelect={() => onSelectListing?.(propertyId)}
                                            onMoreOptions={(action, listingData, isUnitFlag, unitData) => {
                                                if (onMoreOptions) {
                                                    const projectId = isUnitFlag ? (item.projectId || listing.id) : null;
                                                    onMoreOptions(action, listingData, isUnitFlag, unitData, projectId);
                                                }
                                            }}
                                            onStatusChange={onStatusChange}
                                            onDiscard={(id, listingType) => onDiscard?.(id, listingType)}
                                            role={role}
                                            projectPresentation={projectPresentation}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex justify-center h-full">
                        <NotFound 
                            message={getEmptyStateMessage()}
                            description="Try adjusting your search or filter to find what you're looking for."
                        />
                    </div>
                )}
            </div>
            {/* Right Side - Map View */}
            <div className="flex-1 h-full relative rounded-lg overflow-hidden" style={{ minWidth: 0 }}>
                <PropertiesMapView 
                    ref={mapViewRef}
                    listings={listings}
                    selectedListings={selectedListings}
                    onSelectListing={onSelectListing}
                    onMoreOptions={onMoreOptions}
                    onStatusChange={onStatusChange}
                    onDiscard={onDiscard}
                    role={role}
                    projectPresentation={projectPresentation}
                    hoveredCardIndex={hoveredCardIndex}
                    onPinClick={handlePinClick}
                />
            </div>
        </div>
    );
};

export default PropertiesSplitView;

