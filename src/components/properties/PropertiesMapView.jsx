import Map, { Marker } from 'react-map-gl/mapbox';
import appConfig from '../../../appConfig';
import { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Popover } from '@mantine/core';
import ProjectMapViewCard from './ProjectMapViewCard';
import UnitMapViewCard from './UnitMapViewCard';
import ListingMapViewCard from './ListingMapViewCard';
import ViewToggle from './ViewToggle';
import { formatPrice } from "./utils";

const PropertiesMapView = forwardRef(({ listings, selectedListings = new Set(), onSelectListing, onMoreOptions, showCheckboxes = false, onStatusChange, onDiscard, role = 'superadmin', projectPresentation = 'whole', hoveredCardIndex = null, onPinClick = null, currentView = 'map', onViewChange, activeTab = 'all' }, ref) => {
    const mapRef = useRef(null);
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const closeTimeoutRef = useRef(null);

    // Calculate zoom level for 5km radius
    const getZoomForRadius = (latitude, radiusKm = 5) => {
        // At the equator, 1 degree of longitude ≈ 111km
        // At latitude lat, 1 degree of longitude ≈ 111km * cos(lat)
        const latRad = (latitude * Math.PI) / 180;
        const metersPerDegreeLat = 111000;
        const metersPerDegreeLng = 111000 * Math.cos(latRad);
        
        // Calculate degrees for 5km radius
        const radiusDegreesLat = radiusKm / 111;
        const radiusDegreesLng = radiusKm / (111 * Math.cos(latRad));
        
        // Approximate zoom calculation (this is a simplified formula)
        // Zoom level where the map shows approximately the radius
        const zoom = Math.log2(360 / (radiusDegreesLng * 2)) + 1;
        return Math.max(10, Math.min(18, zoom)); // Clamp between 10 and 18
    };
    
    // Calculate initial viewState from listings if available
    const calculateInitialViewState = () => {
        if (!listings || listings.length === 0) {
            return {
                longitude: 35.2137,
                latitude: 31.7683,
                zoom: 13,
            };
        }

        const validListings = listings.filter(item => {
            const listing = item.listing || item.project;
            return listing?.latitude != null && listing?.longitude != null;
        });

        if (validListings.length === 0) {
            return {
                longitude: 35.2137,
                latitude: 31.7683,
                zoom: 13,
            };
        }

        // If only one listing, center on it with 5km radius
        if (validListings.length === 1) {
            const listing = validListings[0].listing || validListings[0].project;
            const lat = listing.latitude;
            const lng = listing.longitude;
            const zoom = getZoomForRadius(lat, 5);
            return {
                longitude: lng,
                latitude: lat,
                zoom: zoom
            };
        }

        // Multiple listings - calculate center
        let minLat = Infinity;
        let maxLat = -Infinity;
        let minLng = Infinity;
        let maxLng = -Infinity;

        validListings.forEach(item => {
            const listing = item.listing || item.project;
            const lat = listing.latitude;
            const lng = listing.longitude;

            minLat = Math.min(minLat, lat);
            maxLat = Math.max(maxLat, lat);
            minLng = Math.min(minLng, lng);
            maxLng = Math.max(maxLng, lng);
        });

        const centerLat = (minLat + maxLat) / 2;
        const centerLng = (minLng + maxLng) / 2;
        
        // Calculate appropriate zoom to show all with some padding
        const latRange = maxLat - minLat;
        const lngRange = maxLng - minLng;
        const maxRange = Math.max(latRange, lngRange);
        
        // Approximate zoom calculation
        const zoom = Math.max(10, Math.min(15, 15 - Math.log2(maxRange * 2)));
        
        return {
            longitude: centerLng,
            latitude: centerLat,
            zoom: zoom
        };
    };

    const [viewState, setViewState] = useState({
        longitude: 32.0853,
        latitude: 34.7818,
        zoom: 13,
    });
    const [hasInitialized, setHasInitialized] = useState(false);

    // Determine marker color based on listing type
    const getMarkerColor = (listing) => {
        // Check if it's a project (has developer or listingType is 'project')
        const isProject = listing?.developer || listing?.listingType === 'project';
        // Blue for listings, Yellow for projects
        return isProject
            ? 'bg-[#FFFA89] border-t-[#FFFA89]'
            : 'bg-[#5DE8FF] border-t-[#5DE8FF]';
    };

    // Helper to extract currency from price string
    const extractCurrency = (priceString) => {
        if (!priceString) return '$';
        const currencyMatch = priceString.match(/(USD|ILS|EUR|GBP|\$|₪)/i);
        if (currencyMatch) {
            const curr = currencyMatch[1].toUpperCase();
            if (curr === 'USD' || curr === '$') return '$';
            if (curr === 'ILS' || curr === '₪') return '₪';
            return curr;
        }
        return '$';
    };

    // Helper to calculate lowest unit price for projects
    const calculateLowestUnitPrice = (listing) => {
        if (!listing || !listing.units || !Array.isArray(listing.units) || listing.units.length === 0) {
            return { price: null, currency: null };
        }

        const prices = listing.units
            .map(unit => {
                if (unit && unit.unitPrice) {
                    // Handle formats like "323 USD", "684 USD", "323.50 USD", etc.
                    const priceStr = unit.unitPrice.toString().trim();
                    // Match numbers (including decimals) - more flexible pattern
                    const priceMatch = priceStr.match(/(\d+(?:\.\d+)?)/);
                    if (priceMatch) {
                        const priceValue = parseFloat(priceMatch[1]);
                        // Only include valid prices (greater than 0)
                        if (!isNaN(priceValue) && priceValue > 0) {
                            return {
                                price: priceValue,
                                currency: extractCurrency(priceStr) || listing.currency || '$'
                            };
                        }
                    }
                }
                return null;
            })
            .filter(item => item !== null && item.price > 0);

        if (prices.length > 0) {
            // Find the lowest price, preferring ILS when prices are equal
            const lowestPriceItem = prices.reduce((min, item) => {
                if (item.price < min.price) {
                    return item;
                } else if (item.price === min.price) {
                    // When prices are equal, prefer ILS over USD
                    const itemCurrency = (item.currency || '').toUpperCase();
                    const minCurrency = (min.currency || '').toUpperCase();
                    const isItemILS = itemCurrency === 'ILS' || itemCurrency === '₪';
                    const isMinILS = minCurrency === 'ILS' || minCurrency === '₪';
                    
                    if (isItemILS && !isMinILS) {
                        return item; // Prefer ILS
                    }
                    return min; // Keep current min (either it's ILS or item is not ILS)
                }
                return min;
            });
            return {
                price: lowestPriceItem.price,
                currency: lowestPriceItem.currency || listing.currency || '$'
            };
        }

        return { price: null, currency: null };
    };

    const handleMouseEnter = (index) => {
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
        setHoveredIndex(index);
    };

    const handleMouseLeave = () => {
        // Delay closing to allow moving mouse to popover
        closeTimeoutRef.current = setTimeout(() => {
            setHoveredIndex(null);
        }, 200);
    };

    const handlePopoverMouseEnter = () => {
        // Keep popover open when hovering over it
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
    };

    const handlePopoverMouseLeave = () => {
        // Close when leaving the popover
        closeTimeoutRef.current = setTimeout(() => {
            setHoveredIndex(null);
        }, 200);
    };

    useEffect(() => {
        // Cleanup timeout on unmount
        return () => {
            if (closeTimeoutRef.current) {
                clearTimeout(closeTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current) return;

        const resizeMap = () => {
            const map = mapRef.current?.getMap();
            if (map && typeof map.resize === 'function') {
                // Use multiple attempts to ensure resize happens
                requestAnimationFrame(() => {
                    map.resize();
                    // Also try after a short delay to catch any layout changes
                    setTimeout(() => {
                        map.resize();
                    }, 150);
                });
            }
        };

        // Initial resize
        const initTimeout = setTimeout(() => {
            resizeMap();
        }, 100);

        // Window resize handler
        const handleWindowResize = () => {
            resizeMap();
        };
        window.addEventListener('resize', handleWindowResize);
        
        // Observe the wrapper div (the one with h-full class)
        const wrapperDiv = mapRef.current?.getContainer()?.parentElement;
        let resizeObserver;
        
        if (wrapperDiv) {
            resizeObserver = new ResizeObserver((entries) => {
                // Only resize if size actually changed
                for (const entry of entries) {
                    const { width, height } = entry.contentRect;
                    if (width > 0 && height > 0) {
                        resizeMap();
                    }
                }
            });
            resizeObserver.observe(wrapperDiv);
        }
        
        return () => {
            clearTimeout(initTimeout);
            window.removeEventListener('resize', handleWindowResize);
            if (resizeObserver) {
                resizeObserver.disconnect();
            }
        };
    }, []);

    useEffect(() => {
        // Watch for map container to be ready and observe it directly
        const checkAndObserve = () => {
            const mapContainer = mapRef.current?.getContainer();
            if (mapContainer) {
                const resizeObserver = new ResizeObserver(() => {
                    const map = mapRef.current?.getMap();
                    if (map && typeof map.resize === 'function') {
                        // Use setTimeout to ensure DOM has fully updated
                        setTimeout(() => {
                            map.resize();
                        }, 200);
                    }
                });
                
                // Observe the map container itself
                resizeObserver.observe(mapContainer);
                
                // Also observe parent containers up the tree
                let parent = mapContainer.parentElement;
                let level = 0;
                while (parent && level < 3) { // Observe up to 3 levels up
                    resizeObserver.observe(parent);
                    parent = parent.parentElement;
                    level++;
                }
                
                return () => {
                    resizeObserver.disconnect();
                };
            }
            return null;
        };

        // Try immediately
        const cleanup = checkAndObserve();
        
        // Also try after a delay in case map isn't ready yet
        const timeout = setTimeout(() => {
            checkAndObserve();
        }, 500);

        return () => {
            if (cleanup) cleanup();
            clearTimeout(timeout);
        };
    }, []);

    // Calculate bounds for all listings and fit map - zoom to first property
    useEffect(() => {
        if (!listings || listings.length === 0) {
            setHasInitialized(false);
            return;
        }
        
        // Skip if already initialized with same listings
        if (hasInitialized) return;

        const validListings = listings.filter(item => {
            const listing = item.listing || item.project;
            return listing?.latitude != null && listing?.longitude != null;
        });

        if (validListings.length === 0) return;

        // Wait for map to be ready
        const timeout = setTimeout(() => {
            const map = mapRef.current?.getMap();
            if (!map) {
                // If map not ready, try again
                setHasInitialized(false);
                return;
            }

            // Get first property's coordinates
            const firstListing = validListings[0].listing || validListings[0].project;
            const lat = firstListing.latitude;
            const lng = firstListing.longitude;
            const zoom = getZoomForRadius(lat, 5);

            // Update viewState immediately
            setViewState({
                longitude: lng,
                latitude: lat,
                zoom: zoom
            });

            // Fly to the location
            map.flyTo({
                center: [lng, lat],
                zoom: zoom,
                duration: 1000,
                essential: true
            });

            setHasInitialized(true);

            // If multiple listings, fit bounds after initial zoom
            if (validListings.length > 1) {
                setTimeout(() => {
                    let minLat = Infinity;
                    let maxLat = -Infinity;
                    let minLng = Infinity;
                    let maxLng = -Infinity;

                    validListings.forEach(item => {
                        const listing = item.listing || item.project;
                        const lat = listing.latitude;
                        const lng = listing.longitude;

                        minLat = Math.min(minLat, lat);
                        maxLat = Math.max(maxLat, lat);
                        minLng = Math.min(minLng, lng);
                        maxLng = Math.max(maxLng, lng);
                    });

                    // Add padding to bounds (approximately 5km buffer)
                    const centerLat = (minLat + maxLat) / 2;
                    const latPadding = 0.045; // ~5km
                    const lngPadding = 0.045 / Math.cos((centerLat * Math.PI) / 180);

                    const bounds = [
                        [minLng - lngPadding, minLat - latPadding],
                        [maxLng + lngPadding, maxLat + latPadding]
                    ];

                    map.fitBounds(bounds, {
                        padding: { top: 50, bottom: 50, left: 50, right: 50 },
                        duration: 1000,
                        maxZoom: 15
                    });
                }, 1200);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [listings, hasInitialized]);

    // Handle hovered card index change - pan to that property
    useEffect(() => {
        if (hoveredCardIndex == null || !mapRef.current || !listings) return;

        const item = listings[hoveredCardIndex];
        if (!item) return;

        const listing = item.listing || item.project;
        if (!listing?.latitude || !listing?.longitude) return;

        const map = mapRef.current.getMap();
        if (!map) return;

        const lat = listing.latitude;
        const lng = listing.longitude;
        const zoom = getZoomForRadius(lat, 5);

        map.flyTo({
            center: [lng, lat],
            zoom: zoom,
            duration: 800,
            essential: true
        });

        setViewState({
            longitude: lng,
            latitude: lat,
            zoom: zoom
        });
    }, [hoveredCardIndex, listings]);

    // Expose resize method and flyTo method
    useImperativeHandle(ref, () => ({
        resize: () => {
            const map = mapRef.current?.getMap();
            if (map && typeof map.resize === 'function') {
                setTimeout(() => {
                    map.resize();
                }, 200);
            }
        },
        flyToProperty: (latitude, longitude) => {
            const map = mapRef.current?.getMap();
            if (map && latitude != null && longitude != null) {
                const zoom = getZoomForRadius(latitude, 5);
                map.flyTo({
                    center: [longitude, latitude],
                    zoom: zoom,
                    duration: 800,
                    essential: true
                });
            }
        }
    }));

    return (
        <div className='relative w-full h-full bg-gray-100 rounded-lg overflow-hidden'>
            <style>{`
                @keyframes growAndFade {
                    0% {
                        opacity: 0.6;
                        transform: translate(-50%, -50%) scale(0);
                    }
                    100% {
                        opacity: 0;
                        transform: translate(-50%, -50%) scale(2);
                    }
                }
            `}</style>
            <Map
                ref={mapRef}
                mapboxAccessToken={appConfig.mapbox.token}
                longitude={viewState.longitude}
                latitude={viewState.latitude}
                zoom={viewState.zoom}
                onMove={evt => setViewState(evt.viewState)}
                mapStyle='mapbox://styles/mapbox/streets-v9'
                style={{
                    height: '100%',
                    width: '100%',
                }}
            >
                {listings?.map((item, index) => {
                    const listing = item.listing || item.project;
                    const isUnit = !!item.unit;
                    const uniqueKey = isUnit ? item.unit.id : listing.id;

                    // For units, use project location; for listings, use listing location
                    const latitude = listing?.latitude;
                    const longitude = listing?.longitude;

                    if (latitude == null || longitude == null) return null;

                    // Check if this is a project
                    const isProject = listing?.developer || listing?.listingType === 'project';

                    // Get price for display
                    let displayPrice;
                    let currency;
                    
                    if (isUnit && item.unit?.unitPrice) {
                        // For units, use unit price
                        displayPrice = parseFloat(item.unit.unitPrice.replace(/[^0-9.]/g, ''));
                        currency = extractCurrency(item.unit.unitPrice) || listing.currency || '$';
                    } else if (isProject && !isUnit) {
                        // For projects, calculate lowest unit price
                        const lowestUnit = calculateLowestUnitPrice(listing);
                        if (lowestUnit.price !== null) {
                            displayPrice = lowestUnit.price;
                            currency = lowestUnit.currency || listing.currency || '$';
                        } else {
                            // Fallback to listing price if no units found
                            displayPrice = listing.price;
                            currency = listing.currency || '$';
                        }
                    } else {
                        // For listings, use listing price
                        displayPrice = listing.price;
                        currency = listing.currency || '$';
                    }
                    const displayImage = isUnit && item.unit?.images?.[0]
                        ? item.unit.images[0]
                        : listing?.image || "/placeholder.svg";

                    // Get title for display in pin
                    let displayTitle;
                    if (isUnit && item.unit) {
                        // For units: projectName-unitNumber-buildingName
                        const getProjectName = () => {
                            if (item.unit?.projectName) return item.unit.projectName;
                            if (listing?.projectName) return listing.projectName;
                            if (listing?.title && listing.title !== item.unit?.buildingName) return listing.title;
                            if (listing?.propertyName) return listing.propertyName;
                            if (listing?.name) return listing.name;
                            return 'Project';
                        };
                        const projectName = getProjectName();
                        const unitNumber = item.unit?.unitNumber || 'N/A';
                        const buildingName = item.unit?.buildingName || 'Building';
                        displayTitle = `${projectName}-${unitNumber}-${buildingName}`;
                    } else if (isProject) {
                        // For projects
                        displayTitle = listing?.title || listing?.propertyName || listing?.name || listing?.projectName || 'Untitled Project';
                    } else {
                        // For listings
                        displayTitle = listing?.title || listing?.propertyName || listing?.name || 'Untitled Property';
                    }

                    // Get color based on listing type (blue for listings, yellow for projects)
                    const colorClass = getMarkerColor(listing);
                    const [bgColor, borderColor] = colorClass.split(' ');

                    const isHovered = hoveredIndex === index || hoveredCardIndex === index;
                    const isBubbleActive = isHovered;

                    return (
                        <Marker
                            key={uniqueKey}
                            longitude={longitude}
                            latitude={latitude}
                            anchor='bottom'
                        >
                            <Popover
                                position="bottom"
                                withArrow
                                shadow="md"
                                opened={hoveredIndex === index}
                                onClose={() => setHoveredIndex(null)}
                                openDelay={0}
                                closeDelay={500}
                                withinPortal={true}
                                offset={10}
                                keepMounted={false}
                                middlewares={{ flip: true, shift: true }}
                            >
                                <Popover.Target>
                                    <div
                                        onMouseEnter={() => handleMouseEnter(index)}
                                        onMouseLeave={handleMouseLeave}
                                        onClick={() => onPinClick?.(index)}
                                        className='relative flex flex-col items-center cursor-pointer'
                                    >
                                        {/* Ripple effect - positioned at the pin point (bottom) */}
                                        {isBubbleActive && (
                                            <div
                                                className="absolute"
                                                style={{
                                                    bottom: '-30px',
                                                    left: '50%',
                                                    transform: 'translateX(-50%)',
                                                    width: '60px',
                                                    height: '60px',
                                                    pointerEvents: 'none',
                                                    zIndex: 0,
                                                }}
                                            >
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        backgroundColor: 'rgba(156, 163, 175, 0.5)',
                                                        animation: 'growAndFade 3s infinite ease-out',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                    }}
                                                />
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        backgroundColor: 'rgba(156, 163, 175, 0.5)',
                                                        animation: 'growAndFade 3s infinite ease-out',
                                                        animationDelay: '1s',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                    }}
                                                />
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        backgroundColor: 'rgba(156, 163, 175, 0.5)',
                                                        animation: 'growAndFade 3s infinite ease-out',
                                                        animationDelay: '2s',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                    }}
                                                />
                                            </div>
                                        )}
                                        <div
                                            className={`flex items-center px-1.5 py-1 gap-1.5 rounded-2xl relative transition-all duration-300 ${isBubbleActive
                                                ? 'shadow-xl z-50'
                                                : 'z-10'
                                                } ${bgColor}`}
                                            style={{
                                                zIndex: isBubbleActive ? 50 : 10,
                                                transform: isBubbleActive ? 'scale(1.15)' : 'scale(1)',
                                                transition: 'all 0.3s ease-in-out',
                                                maxWidth: '180px',
                                            }}
                                        >
                                            <img
                                                src={displayImage}
                                                alt='Location'
                                                className={`w-[35px] h-[35px] rounded-full object-cover border-2 border-white shadow-md z-10 transition-all duration-300 flex-shrink-0 ${isBubbleActive ? 'ring-2 ring-blue-400' : ''
                                                    }`}
                                            />
                                            <div className='flex flex-col min-w-0 flex-1' style={{ maxWidth: '130px' }}>
                                                <span 
                                                    className='text-black text-[9px] font-semibold leading-tight'
                                                    style={{
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        maxWidth: '100%'
                                                    }}
                                                    title={displayTitle}
                                                >
                                                    {displayTitle}
                                                </span>
                                                <span className='text-black text-[10px] font-semibold leading-tight'>
                                                    {formatPrice(displayPrice, currency)}
                                                </span>
                                            </div>
                                        </div>
                                        <div
                                            className={`w-0 h-0 border-l-[10px] border-r-[10px] border-t-[10px] border-l-transparent border-r-transparent transition-all duration-300 ${isBubbleActive ? 'border-l-[11px] border-r-[11px] border-t-[11px]' : ''
                                                } ${borderColor} drop-shadow-xl`}
                                        />
                                    </div>
                                </Popover.Target>
                                <Popover.Dropdown
                                    style={{
                                        width: '306px',
                                        maxWidth: 'calc(100vw - 40px)',
                                        padding: 0,
                                        maxHeight: '400px',
                                        overflowY: 'hidden',
                                        overflowX: 'hidden',
                                        boxSizing: 'border-box',
                                        borderRadius: '14px',
                                    }}
                                    className="p-0"
                                    onMouseEnter={handlePopoverMouseEnter}
                                    onMouseLeave={handlePopoverMouseLeave}
                                >
                                    {isUnit ? (
                                        <UnitMapViewCard
                                            listing={listing}
                                            unit={item.unit}
                                            onStatusChange={onStatusChange}
                                            onMoreOptions={(action, listingData, unitData) => {
                                                if (onMoreOptions) {
                                                    onMoreOptions(action, listingData, unitData);
                                                }
                                            }}
                                            role={role}
                                        />
                                    ) : (listing?.developer || listing?.listingType === 'project') ? (
                                        <ProjectMapViewCard
                                            listing={listing}
                                            onStatusChange={onStatusChange}
                                            onMoreOptions={(action, listingData) => {
                                                if (onMoreOptions) {
                                                    onMoreOptions(action, listingData);
                                                }
                                            }}
                                            role={role}
                                        />
                                    ) : (
                                        <ListingMapViewCard
                                            listing={listing}
                                            onStatusChange={onStatusChange}
                                            onMoreOptions={(action, listingData) => {
                                                if (onMoreOptions) {
                                                    onMoreOptions(action, listingData);
                                                }
                                            }}
                                            role={role}
                                        />
                                    )}
                                </Popover.Dropdown>
                            </Popover>
                        </Marker>
                    );
                })}

                {/* View Toggles - Positioned on map (top-right) */}
                {onViewChange && (
                    <div className="absolute top-1 right-1 z-40">
                        <ViewToggle
                            currentView={currentView}
                            onViewChange={onViewChange}
                            activeTab={activeTab}
                        />
                    </div>
                )}

                {/* Zoom Controls */}
                <div className="absolute bottom-5 right-5 z-40 flex flex-col gap-2">
                    <button
                        onClick={() => mapRef.current?.zoomIn()}
                        className="bg-white rounded-full shadow-md p-2 hover:bg-gray-100 cursor-pointer"
                        aria-label="Zoom In"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-black"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            fill="none"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                    </button>
                    <button
                        onClick={() => mapRef.current?.zoomOut()}
                        className="bg-white rounded-full shadow-md p-2 hover:bg-gray-100 cursor-pointer"
                        aria-label="Zoom Out"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-black"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            fill="none"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M20 12H4"
                            />
                        </svg>
                    </button>
                </div>
            </Map>
        </div>
    );
});

export default PropertiesMapView;