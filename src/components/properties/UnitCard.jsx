import { MdBalcony, MdOutlinePinDrop } from "react-icons/md";
import { LuBedDouble } from "react-icons/lu";
import { BiBath } from "react-icons/bi";
import { BiArea } from "react-icons/bi";
import { HiOutlineEye } from "react-icons/hi";
import { PiPhoneThin } from "react-icons/pi";
import { BsChatSquareDots } from "react-icons/bs";
import { formatPrice } from './utils';

const UnitCard = ({ unit, listing, project }) => {
    // Get project name with proper fallback chain - prioritize unit.projectName
    const getProjectName = () => {
        // First check unit object directly
        if (unit?.projectName) return unit.projectName;
        // Then check listing object
        if (listing?.projectName) return listing.projectName;
        // Then check project object
        if (project?.projectName) return project.projectName;
        // Then check other listing fields (but NOT buildingName)
        if (listing?.title && listing.title !== unit?.buildingName) return listing.title;
        if (listing?.propertyName) return listing.propertyName;
        if (listing?.name) return listing.name;
        // Final fallback
        return 'Project';
    };
    
    const projectName = getProjectName();
    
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

    // Extract price and currency
    const price = unit.unitPrice ? parseFloat(unit.unitPrice.replace(/[^0-9.]/g, '')) : 0;
    const currency = extractCurrency(unit.unitPrice) || '$';

    // Build location string - use listing location first (full location like project cards)
    // Fallback to building from unit fields if listing location is not available
    const buildLocation = () => {
        // Prioritize listing location (full location like project cards show)
        if (listing && listing.location) {
            return listing.location;
        }
        
        // Fallback: build from unit fields
        const parts = [];
        if (unit.streetAddress && unit.streetAddress.trim()) parts.push(unit.streetAddress.trim());
        if (unit.neighborhood && unit.neighborhood.trim()) parts.push(unit.neighborhood.trim());
        if (unit.city && unit.city.trim()) parts.push(unit.city.trim());
        if (unit.country && unit.country.trim()) parts.push(unit.country.trim());
        
        if (parts.length > 0) {
            return parts.join(', ');
        }
        
        return 'Location not available';
    };
    const location = buildLocation();

    // Parse unit size - handle string, number, or empty
    const parseUnitSize = () => {
        if (!unit.unitSize) return null;
        if (typeof unit.unitSize === 'string') {
            const cleaned = unit.unitSize.replace(/[^0-9.]/g, '');
            return cleaned ? cleaned : null;
        }
        return String(unit.unitSize);
    };
    const unitSize = parseUnitSize();

    // Get availability status color and text
    const getAvailabilityStatus = (status) => {
        if (!status) return { color: 'bg-gray-500', text: 'Unavailable' };
        const statusLower = status.toLowerCase();
        if (statusLower === 'available') {
            return { color: 'bg-[#22C55E]', text: 'Available' };
        }
        return { color: 'bg-red-500', text: 'Unavailable' };
    };

    // Format keyBy date if it exists
    const formatKeyByDate = (keyBy) => {
        if (!keyBy) return null;
        // If it's already a formatted date string, return it
        if (typeof keyBy === 'string' && keyBy.includes(' ')) {
            return keyBy;
        }
        // Try to parse as date
        try {
            const date = new Date(keyBy);
            if (!isNaN(date.getTime())) {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const day = date.getDate();
                const month = months[date.getMonth()];
                const year = date.getFullYear();
                return `${day} ${month} ${year}`;
            }
        } catch (e) {
            // If parsing fails, return as is
        }
        return keyBy;
    };

    // Metrics
    const metrics = {
        views: unit.views || 0,
        likes: unit.likes || 0,
        calls: unit.calls || 0,
        whatsapp: unit.whatsapp || 0,
        leads: unit.leads || 0,
        daysListed: calculateDaysListed(unit.createdAt),
    };

    // Air directions - ONLY use airDirection for units (direct array like ["West", "North"])
    const airDirections = unit.airDirection && Array.isArray(unit.airDirection) && unit.airDirection.length > 0
        ? unit.airDirection
        : [];
    
    // Get availability status
    const availabilityStatus = getAvailabilityStatus(unit.availabilityStatus);
    
    // Format keyBy date
    const keyByDate = formatKeyByDate(listing?.keyBy || unit?.keyBy);

    return (
        <div className="flex-1 p-2">
            {/* Title and Price */}
            <div className="flex justify-between items-start ">
                <div className="flex-1">
                    <h3 className="text-[18px] font-bold truncate text-[#1E293B] mb-2">
                    {projectName}-{unit.unitNumber || 'N/A'}-{unit.buildingName || 'Building'}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[#94A3B8] mb-3">
                        <MdOutlinePinDrop className="w-4 h-4 text-[#10D1FC]" />
                        <span className="text-sm">{location}</span>
                    </div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                        <div className="px-3 py-1 bg-blue-500 text-white text-xs font-medium rounded-full">
                            For Sale
                        </div>
                        <div className="text-md font-bold text-[#1E293B]">
                            {formatPrice(price, currency)}
                        </div>
                    </div>
                    {keyByDate && (
                        <div className="text-xs text-gray-500 mt-1">
                            Key by: {keyByDate}
                        </div>
                    )}
                </div>
            </div>

            {/* Property Specs - Order: Floor, Beds, Baths, Area, Parkings, Balcony */}
            <div className="flex items-center gap-4 mb-3 flex-wrap">
                {(() => {
                    // Check for floorNumber - handle both unit.floorNumber and unit.floor
                    const floorValue = unit?.floorNumber !== undefined ? unit.floorNumber : (unit?.floor !== undefined ? unit.floor : null);
                    
                    // If no floor value, don't show
                    if (floorValue === null || floorValue === undefined) return null;
                    
                    // Convert to number
                    const floorNum = Number(floorValue);
                    
                    // If conversion failed, don't show
                    if (isNaN(floorNum)) return null;
                    
                    // Format floor text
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
                        <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                            <div className="w-5 h-5 flex items-center justify-center">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                            </div>
                            <span className="text-sm">{floorText} Floor</span>
                        </div>
                    );
                })()}
                {unit.bedrooms > 0 && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="w-5 h-5 flex items-center justify-center">
                            <LuBedDouble className="w-4 h-4" />
                        </div>
                        <span className="text-sm">{unit.bedrooms} Beds</span>
                    </div>
                )}
                {unit.bathrooms > 0 && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="w-5 h-5 flex items-center justify-center">
                            <BiBath className="w-4 h-4" />
                        </div>
                        <span className="text-sm">{unit.bathrooms} Baths</span>
                    </div>
                )}
                {unitSize && unitSize !== '0' && unitSize !== '' && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="w-5 h-5 flex items-center justify-center">
                            <BiArea className="w-4 h-4" />
                        </div>
                        <span className="text-sm">{unitSize} sqm</span>
                    </div>
                )}
                {((unit.hasParking || (unit.features && unit.features.includes('Parking'))) && unit.parkingQuantity > 0) && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="w-5 h-5 flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                        </div>
                        <span className="text-sm">{unit.parkingQuantity} Parking{unit.parkingQuantity > 1 ? 's' : ''}</span>
                    </div>
                )}
                {/* Show Parking if in features but parkingQuantity is 0 or not set */}
                {!unit.hasParking && unit.parkingQuantity === 0 && unit.features && unit.features.includes('Parking') && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="w-5 h-5 flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                        </div>
                        <span className="text-sm">Parking</span>
                    </div>
                )}
                {unit.features && Array.isArray(unit.features) && unit.features.includes('Balcony') && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="flex items-center justify-center">
                                <MdBalcony className="w-4 h-4" />
                        </div>
                        <span className="text-sm">Balcony</span>
                    </div>
                )}
                {/* {unit.amenities && unit.amenities.includes('Elevator') && (
                    <div className="flex items-center gap-1.5 text-[#475569] font-medium">
                        <div className="w-5 h-5 flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span className="text-sm">Elevator</span>
                    </div>
                )} */}
            </div>

            {/* Unit ID and Availability */}
            <div className="mb-3 flex items-center gap-3 flex-wrap">
                <div className="text-sm font-medium text-[#475569]">
                    Unit {unit.unitNumber || 'N/A'}
                </div>
                <div className={`${availabilityStatus.color} text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5`}>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M7 7h10v10" />
                    </svg>
                    {availabilityStatus.text}
                </div>
                <div className="h-4 w-px bg-gray-300"></div>
                {/* Air Directions - Always show */}
                <div className="text-[14px] text-[#475569] font-semibold">Air Directions</div>
                <div className="flex gap-2">
                    {['N', 'S', 'E', 'W'].map((compassDir) => {
                        const isActive = airDirections.some(dir => 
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

            {/* Performance Matrix */}
            <div>
                <div className="text-sm font-semibold text-gray-900 mb-3">
                    Performance Matrix
                </div>
                <div className="grid gap-4 grid-cols-6">
                    <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                        <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#FFFBEB] justify-center mb-1">
                            <HiOutlineEye className="w-4 h-4 text-yellow-500" />
                        </div>
                        <div className="text-xs text-gray-500 mb-1">Views</div>
                        <div className="text-sm font-semibold text-gray-900">
                            {metrics.views?.toLocaleString() || 0}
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
                            {metrics.likes?.toLocaleString() || 0}
                        </div>
                    </div>
                    <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                        <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#E6F8FF] justify-center mb-1">
                            <PiPhoneThin className="w-4 h-4 text-blue-500" />
                        </div>
                        <div className="text-xs text-gray-500 mb-1">Calls</div>
                        <div className="text-sm font-semibold text-gray-900">
                            {metrics.calls?.toLocaleString() || 0}
                        </div>
                    </div>
                    <div className="text-center bg-[#F8FAFC] rounded-md p-1">
                        <div className="flex items-center rounded-full mx-auto w-5 h-5 bg-[#E9FFE9] justify-center mb-1">
                            <BsChatSquareDots className="w-4 h-4 text-green-500" />
                        </div>
                        <div className="text-xs text-gray-500 mb-1">Whatsapp</div>
                        <div className="text-sm font-semibold text-gray-900">
                            {metrics.whatsapp?.toLocaleString() || 0}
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
                            {metrics.leads?.toLocaleString() || 0}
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
                            {metrics.daysListed || 0}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UnitCard;

