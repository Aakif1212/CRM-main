import { MdOutlinePinDrop } from "react-icons/md";
import { LuBedDouble } from "react-icons/lu";
import { BiBath } from "react-icons/bi";
import { BiArea } from "react-icons/bi";
import { HiOutlineEye } from "react-icons/hi";
import { PiPhoneThin } from "react-icons/pi";
import { BsChatSquareDots } from "react-icons/bs";
import { Popover, Tooltip, Modal } from "@mantine/core";
import { Carousel } from "@mantine/carousel";
import "@mantine/carousel/styles.css";
import { useState, useRef, useEffect } from "react";
import { getBadgeColors, getPriceBadge, formatPrice } from './utils';
import UnitCard from './UnitCard';

const CardContent = ({ listing, isUnit = false, unit = null, project = null }) => {
    // If displaying a unit, use the dedicated UnitCard component
    if (isUnit && unit) {
        return <UnitCard unit={unit} listing={listing} project={project} />;
    }
    const [stayTypesPopoverOpened, setStayTypesPopoverOpened] = useState(false);
    const [airDirectionModalOpened, setAirDirectionModalOpened] = useState(false);
    const [activeView, setActiveView] = useState(null);
    const titleRef = useRef(null);
    const locationRef = useRef(null);
    const [isTitleTruncated, setIsTitleTruncated] = useState(false);
    const [isLocationTruncated, setIsLocationTruncated] = useState(false);
    
    // Helper to calculate days listed
    const calculateDaysListed = (createdAt) => {
        if (!createdAt) return 0;
        const created = new Date(createdAt);
        const now = new Date();
        const diffTime = Math.abs(now - created);
        return Math.floor(diffTime / (1000 * 60 * 60 * 24));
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

    // Helper to extract directions from propertyViews array structure
    // propertyViews is an array: [{ directions: ["North"], viewTypes: [...], windowViewImages: [...] }]
    const extractDirectionsFromPropertyViews = (propertyViews) => {
        if (!propertyViews) return [];
        
        if (Array.isArray(propertyViews)) {
            // Flatten all directions from all propertyViews entries
            return propertyViews
                .map(pv => pv.directions || [])
                .flat()
                .filter(Boolean);
        }
        
        // Fallback: if propertyViews is an object with directions property (old structure)
        if (propertyViews.directions && Array.isArray(propertyViews.directions)) {
            return propertyViews.directions;
        }
        
        return [];
    };

    // Helper to check if an air direction matches a compass direction
    const matchesCompassDirection = (direction, compassDir) => {
        if (!direction) return false;
        const dirLabel = typeof direction === 'string' ? direction : direction.label || '';
        const dirUpper = dirLabel.toUpperCase().trim();
        const compassUpper = compassDir.toUpperCase();
        
        // Direct match (e.g., "N" === "N")
        if (dirUpper === compassUpper) return true;
        
        // Full name to compass direction mapping
        const directionMap = {
            'N': 'NORTH',
            'S': 'SOUTH',
            'E': 'EAST',
            'W': 'WEST'
        };
        
        // Check if direction matches the full name for this compass direction
        const fullName = directionMap[compassUpper];
        if (fullName && dirUpper === fullName) {
            return true;
        }
        
        return false;
    };
    
    // Helper to get air directions from listing or unit
    // For units: ONLY use airDirection (direct array like ["West", "North"])
    // For projects/listings: ONLY use propertyViews
    const getAirDirections = (item, isUnitItem = false) => {
        if (isUnitItem) {
            // For units: ONLY use airDirection
            if (item.airDirection && Array.isArray(item.airDirection) && item.airDirection.length > 0) {
                return item.airDirection;
            }
            return [];
        } else {
            // For projects/listings: ONLY use propertyViews
            return extractDirectionsFromPropertyViews(item.propertyViews);
        }
    };
    
    // If displaying a unit, use unit data; otherwise use listing data
    const displayData = isUnit && unit ? {
        title: `${unit.projectName || listing.projectName || listing.title || 'Project'}-${unit.unitNumber || 'N/A'}-${unit.buildingName || 'Building'}`,
        location: unit.streetAddress 
            ? `${unit.streetAddress}${unit.neighborhood ? `, ${unit.neighborhood}` : ''}${unit.city ? `, ${unit.city}` : ''}${unit.country ? `, ${unit.country}` : ''}`
            : listing.location || `${unit.city || ''}${unit.city && unit.country ? ', ' : ''}${unit.country || ''}`,
        price: unit.unitPrice ? parseFloat(unit.unitPrice.replace(/[^0-9.]/g, '')) : listing.price,
        currency: extractCurrency(unit.unitPrice) || listing.currency || '$',
        specs: {
            beds: unit.bedrooms || 0,
            baths: unit.bathrooms || 0,
            area: unit.unitSize ? (typeof unit.unitSize === 'string' ? parseFloat(unit.unitSize.replace(/[^0-9.]/g, '')) : parseFloat(unit.unitSize)) : 0,
            floor: unit.floorNumber || 0,
            parking: unit.features?.includes('Parking') || unit.hasParking || false,
        },
        airDirections: getAirDirections(unit, true),
        availabilityStatus: unit.availabilityStatus,
        unitNumber: unit.unitNumber,
        buildingName: unit.buildingName,
        unitSize: unit.unitSize, // Keep original for display
        metrics: {
            views: unit.views || 0,
            likes: unit.likes || 0,
            calls: unit.calls || 0,
            whatsapp: unit.whatsapp || 0,
            leads: unit.leads || 0,
            daysListed: calculateDaysListed(unit.createdAt || listing.createdAt),
        },
    } : {
        ...listing,
        airDirections: getAirDirections(listing, false)
    };

    // Check if text is truncated
    useEffect(() => {
        const checkTruncation = () => {
            if (titleRef.current) {
                setIsTitleTruncated(
                    titleRef.current.scrollWidth > titleRef.current.clientWidth
                );
            }
            if (locationRef.current) {
                setIsLocationTruncated(
                    locationRef.current.scrollWidth > locationRef.current.clientWidth
                );
            }
        };

        checkTruncation();
        window.addEventListener('resize', checkTruncation);
        return () => window.removeEventListener('resize', checkTruncation);
    }, [displayData?.title, displayData?.location]);

    // Initialize active view when modal opens
    useEffect(() => {
        if (airDirectionModalOpened && !activeView) {
            const viewsToUse = (isUnit && unit?.propertyViews) ? unit.propertyViews : listing.propertyViews;
            if (viewsToUse && viewsToUse.length > 0) {
                setActiveView(viewsToUse[0]);
            }
        }
    }, [airDirectionModalOpened, listing.propertyViews, isUnit, unit?.propertyViews]);
    
    // Check if this is a project or unit
    const isProject = listing.listingType === "project" || listing.developer || listing.propertyCategory === 'project';
    
    // For projects as whole: calculate lowest unit price
    // Check if listing has units data or if we need to calculate from other sources
    let lowestUnitPrice = null;
    let lowestUnitCurrency = null;
    if (isProject && !isUnit) {
        // Try to get lowest price from units if available
        if (listing.units && Array.isArray(listing.units) && listing.units.length > 0) {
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
                lowestUnitPrice = lowestPriceItem.price;
                lowestUnitCurrency = lowestPriceItem.currency || listing.currency || '$';
            }
        }
        // If no units data, try to get from stayTypes
        if (!lowestUnitPrice && listing.stayTypes && listing.stayTypes.length > 0) {
            const prices = listing.stayTypes
                .map(st => {
                    if (st.askingPrice) {
                        const priceMatch = st.askingPrice.match(/(\d+)/);
                        return priceMatch ? parseFloat(priceMatch[1]) : null;
                    }
                    return null;
                })
                .filter(price => price !== null);
            if (prices.length > 0) {
                lowestUnitPrice = Math.min(...prices);
            }
        }
    }
    const currencyMap = {
  usd: "$",
  ils: "₪",
};

    // Ensure price is always available for display
    // For projects as whole, use lowest unit price if available
    const priceToDisplay = isProject && !isUnit && lowestUnitPrice !== null
        ? lowestUnitPrice
        : (displayData.price !== undefined ? displayData.price : listing.price);
    const currencyValue =
  (isProject && !isUnit && lowestUnitPrice !== null && lowestUnitCurrency)
    ? lowestUnitCurrency
    : (displayData.currency || listing.currency || 'usd');

const currencyToDisplay = currencyMap[currencyValue] || currencyValue;

    
    // Get stay types from listing (only for listings, not projects/units)
    const stayTypes = isProject ? [] : (listing.stayTypes || []);
    const firstStayType = stayTypes[0];
    const remainingStayTypes = stayTypes.slice(1);
    
    // Helper to format stay type badge text - convert to "For Sale", "For Rent", etc.
    const getStayTypeBadgeText = (stayType) => {
        let stayTypeValue = '';
        if (typeof stayType === 'string') {
            stayTypeValue = stayType;
        } else {
            stayTypeValue = stayType?.stayType || '';
        }
        
        // Convert to proper format: "sale" -> "For Sale", "rent" -> "For Rent", etc.
        const formatted = stayTypeValue.charAt(0).toUpperCase() + stayTypeValue.slice(1).toLowerCase();
        if (formatted === 'Sale') return 'For Sale';
        if (formatted === 'Rent') return 'For Rent';
        if (formatted === 'Short term' || formatted === 'Short-term') return 'Short Term';
        return formatted;
    };
    
    // Helper to get badge color based on stay type
    const getStayTypeBadgeColor = (stayType) => {
        const badgeText = getStayTypeBadgeText(stayType);
        if (badgeText === 'For Sale') return 'bg-blue-500';
        if (badgeText === 'For Rent') return 'bg-orange-500';
        if (badgeText === 'Short Term') return 'bg-[#22C55E]';
        return 'bg-blue-500'; // Default
    };
    
    // Helper to get price from stay type
    const getStayTypePrice = (stayType) => {
        if (typeof stayType === 'string') return '';
        return stayType?.askingPrice || '';
    };

    return (
        <div className="flex-1 py-2 px-6 ">
            {/* Title and Price */}
            <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                    {isUnit && unit ? (
                        <>
                            <h3 className="text-[18px] font-bold truncate text-[#1E293B] mb-2">
                                {displayData.title}
                            </h3>
                            <div className="flex items-center gap-1.5 text-[#94A3B8] mb-2">
                                <MdOutlinePinDrop className="w-4 h-4 text-[#10D1FC]" />
                                <span className="text-sm">{displayData.location}</span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <div className="text-sm font-medium text-[#475569]">
                                    Unit {unit.unitNumber || displayData.unitNumber || 'N/A'}
                                </div>
                                {unit.floorNumber !== undefined && unit.floorNumber !== null && (() => {
                                    const floorNum = Number(unit.floorNumber);
                                    let floorText = '';
                                    if (floorNum === 0) {
                                        floorText = 'Ground';
                                    } else if (floorNum === 1) {
                                        floorText = '1st';
                                    } else if (floorNum === 2) {
                                        floorText = '2nd';
                                    } else if (floorNum === 3) {
                                        floorText = '3rd';
                                    } else {
                                        floorText = `${floorNum}th`;
                                    }
                                    return (
                                        <>
                                            <div className="text-sm font-medium text-[#475569]">
                                                {floorText} Floor
                                            </div>
                                            <div className="h-4 w-px bg-gray-300"></div>
                                        </>
                                    );
                                })()}
                                {unit.availabilityStatus && (
                                    <>
                                        <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                                            unit.availabilityStatus.toLowerCase() === 'available' 
                                                ? 'bg-[#22C55E] text-white'
                                                : unit.availabilityStatus.toLowerCase() === 'sold' || unit.availabilityStatus.toLowerCase() === 'rented'
                                                ? 'bg-red-500 text-white'
                                                : 'bg-gray-500 text-white'
                                        }`}>
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M7 7h10v10" />
                                            </svg>
                                            {unit.availabilityStatus}
                                        </div>
                                        <div className="h-4 w-px bg-gray-300"></div>
                                    </>
                                )}
                                {unit.features && Array.isArray(unit.features) && unit.features.includes('Balcony') && (
                                    <>
                                        <div className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full">
                                            Balcony
                                        </div>
                                        <div className="h-4 w-px bg-gray-300"></div>
                                    </>
                                )}
                                {displayData.airDirections && displayData.airDirections.length > 0 && (unit.propertyViews || listing.propertyViews) && (
                                    <div 
                                        className="flex gap-2 cursor-pointer"
                                        onClick={() => {
                                            setAirDirectionModalOpened(true);
                                            const viewsToUse = unit.propertyViews || listing.propertyViews;
                                            if (viewsToUse && viewsToUse.length > 0) {
                                                setActiveView(viewsToUse[0]);
                                            }
                                        }}
                                    >
                                        {['N', 'S', 'E', 'W'].map((compassDir) => {
                                            const isActive = displayData.airDirections.some(dir => 
                                                matchesCompassDirection(dir, compassDir)
                                            );
                                            return (
                                                <span
                                                    key={compassDir}
                                                    className={`w-6 h-6 flex items-center justify-center rounded text-sm font-medium ${
                                                        isActive
                                                        ? 'bg-[#10D1FC] text-white'
                                                        : 'bg-gray-100 text-gray-400'
                                                    }`}
                                                >
                                                    {compassDir}
                                                </span>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                    <div className="flex items-center gap-2 mb-2">
                        {/* {listing.country && (
                            <>
                            <span className="text-[18px] font-bold truncate text-[#1E293B]">
                                {listing.country}
                            </span>
                            <div className="h-4 w-px bg-gray-400"></div>
                            </>
                        )} */}
                        <Tooltip
                            label={displayData.title}
                            disabled={!isTitleTruncated}
                            withArrow
                            position="top"
                        >
                            <h3 
                                ref={titleRef}
                                className="text-[18px] font-bold truncate max-w-[450px] text-[#1E293B]"
                            >
                            {displayData.title}
                        </h3>
                        </Tooltip>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#94A3B8]">
                        <MdOutlinePinDrop className="w-4 h-4 text-[#10D1FC]" />
                        <Tooltip
                            label={displayData.location}
                            disabled={!isLocationTruncated}
                            withArrow
                            position="top"
                        >
                            <span 
                                ref={locationRef}
                                className="text-sm max-w-[450px] truncate"
                            >
                                {displayData.location}
                            </span>
                        </Tooltip>
                    </div>
                            {listing.keyBy && (
                        <div className="text-xs text-gray-500 mt-1">
                            Key by: {listing.keyBy}
                        </div>
                            )}
                        </>
                    )}
                </div>
                <div className="text-right flex flex-col items-end gap-1 relative">
                    <div className="flex items-start gap-1 flex-wrap justify-end">
                        {/* For projects and units: Always show "For Sale" badge */}
                        {/* For listings: Show stay type badges */}
                        {isProject || isUnit ? (
                            <div className="px-3 py-1 bg-blue-500 text-white text-xs font-medium rounded-full">
                                For Sale
                            </div>
                        ) : stayTypes.length > 0 ? (
                            <div className={`px-3 py-1 ${getStayTypeBadgeColor(firstStayType)} text-white text-xs font-medium rounded-full`}>
                                {getStayTypeBadgeText(firstStayType)}
                            </div>
                        ) : null}
                        <div className="flex flex-col items-end">
                            {(isProject && !isUnit && lowestUnitPrice !== null) || 
                             (isProject && !isUnit && listing.units && listing.units.length > 0) ? (
                                <>
                                    <div className="text-xs font-medium text-gray-500 mb-1">
                                        Start From
                                    </div>
                                    <div className="text-md font-bold text-[#1E293B]">
                                        {formatPrice(priceToDisplay, currencyToDisplay)}
                                    </div>
                                </>
                            ) : (
                                <div className="text-md font-bold text-[#1E293B]">
                                    {formatPrice(priceToDisplay, currencyToDisplay)}
                                </div>
                            )}
                        </div>
                    </div>
                    {/* "+X more" text below price if there are more stay types (only for listings) */}
                    {!isProject && !isUnit && remainingStayTypes.length > 0 && (
                                <Popover
                                    opened={stayTypesPopoverOpened}
                                    onChange={setStayTypesPopoverOpened}
                            position="bottom-start"
                                    withArrow
                                    shadow="md"
                                    width={250}
                                    withinPortal
                                >
                                    <Popover.Target>
                                        <div 
                                    className="text-xs text-gray-500 cursor-pointer hover:text-gray-700 transition-colors"
                                            onMouseEnter={() => setStayTypesPopoverOpened(true)}
                                            onMouseLeave={() => setStayTypesPopoverOpened(false)}
                                        >
                                    +{remainingStayTypes.length} more
                                        </div>
                                    </Popover.Target>
                                    <Popover.Dropdown
                                        onMouseEnter={() => setStayTypesPopoverOpened(true)}
                                        onMouseLeave={() => setStayTypesPopoverOpened(false)}
                                    >
                                        <div className="py-2">
                                    <div className="text-xs font-semibold text-gray-700 mb-2">Stay Types</div>
                                            <div className="space-y-2">
                                        {remainingStayTypes.map((stayType, index) => (
                                                    <div key={index} className="flex items-center justify-between py-1 border-b border-gray-100 last:border-0">
                                                <div className={`px-2 py-1 ${getStayTypeBadgeColor(stayType)} text-white text-xs font-medium rounded-full`}>
                                                            {getStayTypeBadgeText(stayType)}
                                                        </div>
                                                        <div className="text-xs font-medium text-gray-700">
                                                            {getStayTypePrice(stayType)}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </Popover.Dropdown>
                                </Popover>
                    )}
                </div>
            </div>

            {/* Property Specs */}
            <div className="flex items-center gap-4 mb-3 flex-wrap">
                {isUnit && unit ? (
                    <>
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <LuBedDouble className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{displayData.specs.beds} Beds</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <BiBath className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{displayData.specs.baths} Baths</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <BiArea className="w-4 h-4" />
                            </div>
                            <span className="text-sm">
                                {isUnit && unit && displayData.unitSize 
                                    ? (typeof displayData.unitSize === 'string' 
                                        ? displayData.unitSize.replace(/[^0-9.]/g, '') || displayData.specs.area
                                        : displayData.unitSize || displayData.specs.area)
                                    : displayData.specs.area
                                } sqm
                            </span>
                        </div>
                        {displayData.specs.floor && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                    </svg>
                                </div>
                                <span className="text-sm">{(() => {
                                    const floorNum = Number(displayData.specs.floor);
                                    if (floorNum === 0) return 'Ground Floor';
                                    if (floorNum === 1) return '1st Floor';
                                    if (floorNum === 2) return '2nd Floor';
                                    if (floorNum === 3) return '3rd Floor';
                                    return `${floorNum}th Floor`;
                                })()}</span>
                            </div>
                        )}
                        {displayData.specs.parking && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                    </svg>
                                </div>
                                <span className="text-sm">Parking</span>
                            </div>
                        )}
                    </>
                ) : (listing.listingType === "project" || listing.developer) ? (
                    <>
                        {listing.specs?.units && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <span className="text-sm">{listing.specs.units} Units</span>
                            </div>
                        )}
                        {listing.specs?.buildings && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <span className="text-sm">{listing.specs.buildings} Building{listing.specs.buildings > 1 ? 's' : ''}</span>
                            </div>
                        )}
                        {listing.specs?.area && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <BiArea className="w-4 h-4" />
                                </div>
                                <span className="text-sm">{listing.specs.area} sqm</span>
                            </div>
                        )}
                        {listing.specs?.garden && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                </div>
                                <span className="text-sm">Garden</span>
                            </div>
                        )}
                        {(() => {
                            // Check parking from multiple sources: specs.parking (if it's a number), hasParking/parkingQuantity, hasPrivateParking/privateParkingQuantity
                            let parking = 0;
                            // specs.parking might be a boolean (true/false) from transformPropertyData, so check if it's actually a number
                            if (listing.specs?.parking !== undefined && listing.specs.parking !== null && typeof listing.specs.parking === 'number') {
                                parking = Number(listing.specs.parking) || 0;
                            } else if (listing.hasParking && listing.parkingQuantity !== undefined && listing.parkingQuantity !== null) {
                                parking = Number(listing.parkingQuantity) || 0;
                            } else if (listing.hasPrivateParking && listing.privateParkingQuantity !== undefined && listing.privateParkingQuantity !== null) {
                                parking = Number(listing.privateParkingQuantity) || 0;
                            }
                            
                            return parking > 0 ? (
                                <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                    <div className="w-5 h-5 flex items-center justify-center">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                        </svg>
                                    </div>
                                    <span className="text-sm">{parking} Parking{parking > 1 ? 's' : ''}</span>
                                </div>
                            ) : null;
                        })()}
                    </>
                ) : (
                    <>
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <LuBedDouble className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{listing.specs.beds} Beds</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <BiBath className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{listing.specs.baths} Baths</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <BiArea className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{listing.specs.area} sqm</span>
                        </div>
                        {listing.specs.floor && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                    </svg>
                                </div>
                                <span className="text-sm">{listing.specs.floor}{listing.specs.floor === 1 ? 'st' : listing.specs.floor === 2 ? 'nd' : listing.specs.floor === 3 ? 'rd' : 'th'} Floor</span>
                            </div>
                        )}
                        {listing.specs.parking && (
                            <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                    </svg>
                                </div>
                                <span className="text-sm">Parking</span>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Units Available and Air Directions - For projects as whole */}
            {!isUnit && (listing.listingType === "project" || listing.developer) && (
                <div className="mb-3 flex items-center gap-3 flex-wrap">
                    {/* Units Available Section - Count available units from units array */}
                    {(() => {
                        // Count available units from the units array
                        const availableUnitsCount = listing.units && Array.isArray(listing.units)
                            ? listing.units.filter(unit => 
                                unit.availabilityStatus && 
                                unit.availabilityStatus.toLowerCase() === 'available'
                            ).length
                            : 0;
                        const totalUnits = listing.totalUnits || (listing.units ? listing.units.length : 0);
                        
                        return totalUnits > 0 ? (
                            <>
                                <div className="text-[14px] text-[#475569] font-medium">
                                    {availableUnitsCount}/{totalUnits} Units 
                                </div>
                                <div className="h-4 w-px bg-gray-300"></div>
                            </>
                        ) : null;
                    })()}
                    {/* Air Directions - Always show for projects */}
                    {displayData.airDirections && displayData.airDirections.length > 0 && listing.propertyViews && listing.propertyViews.length > 0 && (
                        <>
                            <div className="text-[14px] text-[#475569] font-semibold">Air Directions</div>
                            <div 
                                className="flex gap-2 cursor-pointer"
                                onClick={() => {
                                    setAirDirectionModalOpened(true);
                                    if (listing.propertyViews && listing.propertyViews.length > 0) {
                                        setActiveView(listing.propertyViews[0]);
                                    }
                                }}
                            >
                                {/* Show all NSEW directions, active ones in blue, inactive in gray */}
                                {['N', 'S', 'E', 'W'].map((compassDir) => {
                                    const isActive = displayData.airDirections.some(dir => 
                                        matchesCompassDirection(dir, compassDir)
                                    );
                                    return (
                                        <span
                                            key={compassDir}
                                            className={`w-6 h-6 flex items-center justify-center rounded text-sm font-medium ${
                                                isActive
                                                ? 'bg-[#10D1FC] text-white'
                                                : 'bg-gray-100 text-gray-400'
                                                }`}
                                        >
                                            {compassDir}
                                        </span>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
            )}
            
            {/* Air Directions - For listings only (units show it above) */}
            {!isUnit && (listing.listingType !== "project" && !listing.developer) && (
                <div className="mb-3 flex items-center gap-3 flex-wrap">
                    <div className="text-[14px] text-[#475569] font-semibold">Air Directions</div>
                    <div 
                        className="flex gap-2 cursor-pointer"
                        onClick={() => {
                            setAirDirectionModalOpened(true);
                            if (listing.propertyViews && listing.propertyViews.length > 0) {
                                setActiveView(listing.propertyViews[0]);
                            }
                        }}
                    >
                        {/* Show all NSEW directions, active ones in blue, inactive in gray */}
                        {['N', 'S', 'E', 'W'].map((compassDir) => {
                            const isActive = displayData.airDirections?.some(dir => 
                                matchesCompassDirection(dir, compassDir)
                            );
                            return (
                                <span
                                    key={compassDir}
                                    className={`w-6 h-6 flex items-center justify-center rounded text-sm font-medium ${
                                        isActive
                                        ? 'bg-[#10D1FC] text-white'
                                        : 'bg-gray-100 text-gray-400'
                                        }`}
                                >
                                    {compassDir}
                                </span>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Amenities - Show with icons
            {(listing.amenities && listing.amenities.length > 0) || listing.hasParking ? (
                <div className="mb-3 border-t pt-3">
                    <div className="text-[14px] text-[#475569] font-semibold mb-2">Amenities</div>
                    <div className="flex items-center gap-4 flex-wrap">
                        {(() => {
                            // Get icon for amenity
                            const getIcon = (amenityName) => {
                                const amenitiesList = [
                                    { value: "Oven", icon: "/icons/oven.svg" },
                                    { value: "Microwave", icon: "/icons/microwave.svg" },
                                    { value: "Refrigerator", icon: "/icons/refrigerator.svg" },
                                    { value: "Sink", icon: "/icons/sink.svg" },
                                    { value: "Garbage disposal", icon: "/icons/recycle-bin.svg" },
                                    { value: "Dining area / Table", icon: "/icons/table.svg" },
                                    { value: "Swimming Pool", icon: "/icons/air-conditioning.svg" },
                                    { value: "Gym / Fitness", icon: "/icons/gym.svg" },
                                    { value: "Hot Tub / Jacuzzi", icon: "/icons/bath-tub.svg" },
                                    { value: "Kids area", icon: "/icons/solar-panel.svg" },
                                    { value: "Sports Court", icon: "/icons/no-entry.svg" },
                                    { value: "private bath", icon: "/icons/air-conditioning.svg" },
                                    { value: "Closet / Wardrobe", icon: "/icons/gym.svg" },
                                    { value: "Built-in storage", icon: "/icons/bath-tub.svg" },
                                    { value: "Blackout blinds", icon: "/icons/vehicle.svg" },
                                    { value: "Bathtub", icon: "/icons/air-conditioning.svg" },
                                    { value: "Washing machine", icon: "/icons/washer.svg" },
                                    { value: "Storage space", icon: "/icons/grill.svg" },
                                    { value: "Sink / Vanity", icon: "/icons/vehicle.svg" },
                                    { value: "Shower (Rain / Handheld / Both)", icon: "/icons/washer.svg" },
                                    { value: "Sofa / Couch", icon: "/icons/air-conditioning.svg" },
                                    { value: "AC / Heater", icon: "/icons/gym.svg" },
                                    { value: "Fireplace", icon: "/icons/grill.svg" },
                                    { value: "TV / Entertainment system", icon: "/icons/vehicle.svg" },
                                    { value: "Smart lighting", icon: "/icons/washer.svg" },
                                    { value: "24/7 Security Guard", icon: "/icons/cctv-camera.svg" },
                                    { value: "Shelter", icon: "/icons/air-conditioning.svg" },
                                    { value: "Security System / CCTV", icon: "/icons/cctv-camera.svg" },
                                    { value: "Fire Alarm", icon: "/icons/solar-panel.svg" },
                                    { value: "Keycard Entry", icon: "/icons/no-entry.svg" },
                                    { value: "Underground Parking", icon: "/icons/air-conditioning.svg" },
                                    { value: "Guest Parking", icon: "/icons/air-gym.svg" },
                                    { value: "Bicycle Storage", icon: "/icons/bath-tub.svg" },
                                    { value: "Lobby/Reception Area", icon: "/icons/air-conditioning.svg" },
                                    { value: "Barbecue Area", icon: "/icons/grill.svg" },
                                    { value: "shared Lounge", icon: "/icons/vehicle.svg" },
                                    { value: "Laundry Room", icon: "/icons/washer.svg" },
                                    { value: "Wheel Chair Accessible", icon: "/icons/air-conditioning.svg" },
                                    { value: "Air Conditionning", icon: "/icons/air-conditioning.svg" },
                                    { value: "High Speed Internet", icon: "/icons/grill.svg" },
                                    { value: "Recycling Area", icon: "/icons/grill.svg" },
                                    { value: "Storage Units/ Lockers", icon: "/icons/washer.svg" },
                                    { value: "Parking", icon: "/icons/air-conditioning.svg" },
                                ];
                                const found = amenitiesList.find(item => item.value === amenityName);
                                return found ? found.icon : "/icons/air-conditioning.svg"; // Default icon
                            };
                            
                            // Combine amenities with parking if needed
                            let amenitiesToShow = [...(listing.amenities || [])];
                            if (listing.hasParking && !amenitiesToShow.some(a => a.toLowerCase().includes('parking'))) {
                                amenitiesToShow.push('Parking');
                            }
                            
                            return amenitiesToShow.slice(0, 4).map((amenity, idx) => (
                                <div key={idx} className="flex flex-col items-center">
                                    <img src={getIcon(amenity)} alt={amenity} className="w-6 h-7" />
                                    <span className="text-[12px] text-[#000000]">{amenity}</span>
                                </div>
                            ));
                        })()}
                    </div>
                </div>
            ) : null} */}

            {/* Performance Matrix */}
            {(listing.metrics || (isUnit && unit && displayData.metrics)) && (
                <div>
                    <div className="text-sm font-semibold text-gray-900 mb-3">
                        Performance Matrix
                    </div>
                    {isUnit && unit ? (
                        // For units: show Views, Likes, Calls, Whatsapp, Leads, Days Listed
                        <div className="grid gap-4 grid-cols-6">
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFFBEB] justify-center mb-1">
                                    <HiOutlineEye className="w-4 h-4 text-yellow-500" />
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Views</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {displayData.metrics?.views?.toLocaleString() || 0}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFF1F2] justify-center mb-1">
                                    <svg className="w-4 h-4 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Likes</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {displayData.metrics?.likes?.toLocaleString() || 0}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#E6F8FF] justify-center mb-1">
                                    <PiPhoneThin className="w-4 h-4 text-blue-500" />
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Calls</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {displayData.metrics?.calls?.toLocaleString() || 0}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#E9FFE9] justify-center mb-1">
                                    <BsChatSquareDots className="w-4 h-4 text-green-500" />
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Whatsapp</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {displayData.metrics?.whatsapp?.toLocaleString() || 0}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#F1F5F9] justify-center mb-1">
                                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Leads</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {displayData.metrics?.leads?.toLocaleString() || 0}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#F8FAFC] justify-center mb-1">
                                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Days List</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {displayData.metrics?.daysListed || 0}
                                </div>
                            </div>
                        </div>
                    ) : isProject ? (
                        // For projects: show all metrics (including whatsapp and calls if available)
                        <div className={`grid gap-4 ${listing.metrics.whatsapp !== undefined ? 'grid-cols-7' : 'grid-cols-5'}`}>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#EBFEFF] justify-center mb-1">
                                    <svg className="w-4 h-4 text-[#10D1FC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Boost</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    ${listing.metrics.boostSpend}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFF1F2] justify-center mb-1">
                                    <svg className="w-4 h-4 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Likes</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.likes?.toLocaleString()}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFFBEB] justify-center mb-1">
                                    <HiOutlineEye className="w-4 h-4 text-yellow-500" />
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Views</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.views?.toLocaleString()}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#F1F5F9] justify-center mb-1">
                                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Doc</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.documents}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#F8FAFC] justify-center mb-1">
                                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Days List</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.daysListed}
                                </div>
                            </div>
                            {listing.metrics.whatsapp !== undefined && (
                                <>
                                    <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                        <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#E9FFE9] justify-center mb-1">
                                            <BsChatSquareDots className="w-4 h-4 text-green-500" />
                                        </div>
                                        <div className="text-xs text-gray-500 mb-1">Whatsapp</div>
                                        <div className="text-sm font-semibold text-gray-900">
                                            {listing.metrics.whatsapp}
                                        </div>
                                    </div>
                                    <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                        <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#E6F8FF] justify-center mb-1">
                                            <PiPhoneThin className="w-4 h-4 text-blue-500" />
                                        </div>
                                        <div className="text-xs text-gray-500 mb-1">Calls</div>
                                        <div className="text-sm font-semibold text-gray-900">
                                            {listing.metrics.calls}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        // For listings: show only boostspend, likes, views, docs, days
                        <div className="grid gap-4 grid-cols-5">
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#EBFEFF] justify-center mb-1">
                                    <svg className="w-4 h-4 text-[#10D1FC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Boost</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    ${listing.metrics.boostSpend}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFF1F2] justify-center mb-1">
                                    <svg className="w-4 h-4 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Likes</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.likes?.toLocaleString()}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFFBEB] justify-center mb-1">
                                    <HiOutlineEye className="w-4 h-4 text-yellow-500" />
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Views</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.views?.toLocaleString()}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#F1F5F9] justify-center mb-1">
                                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Docs</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.documents}
                                </div>
                            </div>
                            <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                                <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#F8FAFC] justify-center mb-1">
                                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="text-xs text-gray-500 mb-1">Days</div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {listing.metrics.daysListed}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Air Directions Modal */}
            <Modal
                opened={airDirectionModalOpened}
                onClose={() => {
                    setAirDirectionModalOpened(false);
                    setActiveView(null);
                }}
                size="xl"
                radius="lg"
                title={
                    <div className="flex items-center gap-2">
                        <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                        <h3 className="text-[22px] font-bold text-[#1E293B]">Windows View & Air Direction</h3>
                    </div>
                }
                styles={{
                    body: { padding: '10px' },
                    header: { padding: '0px' },
                    content: { 
                        borderRadius: '16px',
                        padding: '0px'
                    },
                    inner: {
                        padding: '10px'
                    }
                }}
            >
                {activeView && (() => {
                    const viewsToUse = (isUnit && unit?.propertyViews) ? unit.propertyViews : listing.propertyViews;
                    return viewsToUse && viewsToUse.length > 0 && (
                    <div className="bg-white">
                        {/* Main Carousel Section */}
                        <div className="relative">
                            {(() => {
                                const images = activeView.windowViewImages && activeView.windowViewImages.length > 0 
                                    ? activeView.windowViewImages 
                                    : ["https://via.placeholder.com/1200x800"];
                                const hasMultipleImages = images.length > 1;
                                
                                return (
                                    <Carousel
                                        withIndicators={hasMultipleImages}
                                        withControls={hasMultipleImages}
                                        loop={hasMultipleImages}
                                        height={300}
                                        slideSize="100%"
                                        slidesToScroll={1}
                                        styles={{
                                            control: {
                                                backgroundColor: "rgba(255, 255, 255, 0.9)",
                                                border: "none",
                                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                                            },
                                            indicator: {
                                                width: 8,
                                                height: 8,
                                                backgroundColor: "rgba(255, 255, 255, 0.4)",
                                                "&[data-active]": {
                                                    backgroundColor: "#10D1FC",
                                                },
                                            },
                                        }}
                                    >
                                        {images.map((image, index) => {
                                            const isVideo = image.toLowerCase().endsWith(".mp4");
                                            return (
                                    <Carousel.Slide key={index}>
                                                    <div className="relative h-[300px] rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
                                                        {isVideo ? (
                                                            <video
                                                                src={image}
                                                                controls
                                                                className="w-full h-auto max-h-full object-contain"
                                                                onError={(e) => (e.target.poster = '/icons/video-placeholder.svg')}
                                                            />
                                                        ) : (
                                            <img
                                                src={image}
                                                alt={`${activeView.directions?.[0] || 'N/A'} view ${index + 1}`}
                                                                className="w-full h-auto max-h-full object-contain"
                                                                onError={(e) => (e.target.src = '/icons/image-placeholder.svg')}
                                            />
                                                        )}
                                        </div>
                                    </Carousel.Slide>
                                            );
                                        })}
                                    </Carousel>
                                );
                            })()}

                            {/* Direction Badge */}
                            <div className="absolute top-4 left-4 text-[14px] bg-[#CCFAFF] text-[#01A3FE] px-4 py-1 rounded-[11px] font-medium">
                                {activeView.directions?.[0] || 'N/A'}
                            </div>

                            {/* View Types Badges */}
                            {activeView.viewTypes && activeView.viewTypes.length > 0 && (
                                <div className="absolute top-4 right-4 flex flex-wrap gap-2 max-w-[50%] justify-end">
                                    {activeView.viewTypes.slice(0, 5).map((viewType, index) => (
                                        <span
                                            key={index}
                                            className="text-[14px] bg-[#CCFAFF] text-[#01A3FE] px-4 py-1 rounded-[11px] font-medium whitespace-nowrap"
                                        >
                                            {viewType}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Selector */}
                        <div className="grid grid-cols-4 sm:grid-cols-4 gap-2 mt-4">
                            {viewsToUse.map((view, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => view.directions && setActiveView(view)}
                                    className={`relative rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                                        activeView.directions?.[0] === view.directions?.[0]
                                            ? "border-[#01A3FE]"
                                            : "border-transparent hover:border-gray-300"
                                    }`}
                                >
                                    {view?.windowViewImages?.[0] ? (
                                        <>
                                            <div className="h-[200px] w-full bg-gray-100 flex items-center justify-center">
                                                {view.windowViewImages[0].toLowerCase().endsWith(".mp4") ? (
                                                    <video
                                                        src={view.windowViewImages[0]}
                                                        className="w-full h-auto max-h-full object-contain"
                                                        controls
                                                        onError={(e) => (e.target.poster = '/icons/video-placeholder.svg')}
                                                    />
                                                ) : (
                                            <img
                                                src={view.windowViewImages[0]}
                                                alt={view.directions?.[0] || 'N/A'}
                                                        className="w-full h-auto max-h-full object-contain"
                                                        onError={(e) => (e.target.src = '/icons/image-placeholder.svg')}
                                            />
                                                )}
                                            </div>
                                            <div className="absolute bottom-2 left-2 text-[14px] bg-[#CCFAFF] text-[#01A3FE] px-4 py-1 rounded-[11px] font-medium">
                                                {view.directions?.[0] || 'N/A'}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="h-[200px] w-full bg-gray-100 flex items-center justify-center">
                                            <span className="text-gray-400 text-sm">No image</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                    );
                })()}
            </Modal>
        </div>
    );
};

export default CardContent;

