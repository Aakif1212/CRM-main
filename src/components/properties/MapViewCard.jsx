import { MdOutlineMail, MdOutlinePinDrop } from "react-icons/md";
import { HiOutlineEye, HiOutlineDotsHorizontal } from "react-icons/hi";
import { PiPhoneThin } from "react-icons/pi";
import { BsWhatsapp,BsChatSquareDots } from "react-icons/bs";
import { Select } from '@mantine/core';
import { RiEdit2Line } from "react-icons/ri";
import { useState, useEffect } from "react";
import MoreOptionsModal from "../modal/MoreOptionsModal";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { formatPrice } from "./utils";
import { IoChevronDown } from "react-icons/io5";
export default function MapViewCard({ listing, onStatusChange, isSelected = false, onSelect, onMoreOptions, showCheckboxes = false, isUnit = false, unit = null, role = 'superadmin', projectPresentation = 'whole', onEdit }) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [moreOptionsOpened, setMoreOptionsOpened] = useState(false);

    const handleSelect = () => {
        if (onMoreOptions) {
            onMoreOptions('select', listing);
        }
        setMoreOptionsOpened(false);
    };

    const handleShare = () => {
        if (onMoreOptions) {
            onMoreOptions('share', listing);
        }
        setMoreOptionsOpened(false);
    };

    const handleDelete = () => {
        if (onMoreOptions) {
            onMoreOptions('delete', listing);
        }
        setMoreOptionsOpened(false); // Close more options modal so delete modal can show
    };

    const handleEdit = () => {
        if (onEdit) {
            onEdit(listing);
        } else {
            // Default navigation logic
            const listingId = listing.id;
            const isProject = listing.developer || listing.listingType === 'project';
            
            const actualRole = user?.role || role;

            if (actualRole === 'superadmin') {
                // For super admin, check if listing has userId (created for a user)
                const userId = listing.userId || listing.owner?.id;
                if (isProject) {
                    if (userId) {
                        // Created for a specific user - use admin route with userId
                        navigate(`/superadmin/users/${userId}/upload-project?id=${listingId}&mode=edit`);
                    } else {
                        // Super admin's own project - use superadmin route
                        navigate(`/superadmin/edit-project?id=${listingId}&mode=edit`);
                    }
                } else {
                    if (userId) {
                        // Created for a specific user - use admin route with userId
                        navigate(`/superadmin/users/${userId}/create-listing?id=${listingId}&mode=edit`);
                    } else {
                        // Super admin's own listing - use superadmin route
                        navigate(`/superadmin/edit-listing?id=${listingId}&mode=edit`);
                    }
                }
            } else {
                // For individual users
                if (isProject) {
                    if (actualRole === 'developer' || actualRole === 'marketer') {
                        const routePrefix = actualRole === 'developer' ? 'developer' : 'marketer';
                        navigate(`/${routePrefix}/upload-project?id=${listingId}&mode=edit`);
                    } else if (actualRole === 'agent') {
                        navigate(`/agent/add-project?id=${listingId}&mode=edit`);
                    }
                } else {
                    if (actualRole === 'agent') {
                        navigate(`/agent/create-listing?id=${listingId}&mode=edit`);
                    } else if (actualRole === 'owner' || actualRole === 'private-owner') {
                        navigate(`/private-owner/create-listing?id=${listingId}&mode=edit`);
                    }
                }
            }
        }
    };

    const getBadgeColors = (badge) => {
        if (badge === "For Sale") return "bg-blue-500 text-white";
        if (badge === "For Rent") return "bg-orange-500 text-white";
        if (badge === "Short Term") return "bg-green-500 text-white";
        if (badge === "Published") return "bg-[#22C55E] text-white";
        if (badge === "In Review") return "bg-[#F59E0B] text-white";
        if (badge === "Draft") return "bg-gray-500 text-white";
        return "bg-gray-500 text-white";
    };

    const getPriceBadge = () => {
        if (listing.forSale) return "For Sale";
        if (listing.forRent) return "For Rent";
        if (listing.shortTerm) return "Short Term";
        return "For Sale";
    };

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

    // Helper to extract images from unit data
    const extractUnitImages = (unit) => {
        if (unit.images && Array.isArray(unit.images)) {
            return unit.images.map(img => typeof img === 'string' ? img : img.url).filter(Boolean);
        }
        return [];
    };

    // Helper to format phone number for WhatsApp link (remove spaces, dashes, parentheses)
    const formatPhoneForWhatsApp = (phone) => {
        if (!phone) return '';
        // Remove all non-digit characters except +
        return phone.replace(/[^\d+]/g, '');
    };

    // Helper to check if an air direction matches a compass direction
    const matchesCompassDirection = (direction, compassDir) => {
        if (!direction) return false;
        const dirLabel = typeof direction === 'string' ? direction : direction.label || '';
        const dirUpper = dirLabel.toUpperCase().trim();
        const compassUpper = compassDir.toUpperCase();
        
        // Direct match
        if (dirUpper === compassUpper) return true;
        
        // Full name matches
        const directionMap = {
            'N': ['NORTH'],
            'S': ['SOUTH'],
            'E': ['EAST'],
            'W': ['WEST']
        };
        
        if (directionMap[compassUpper]?.some(fullName => dirUpper === fullName || dirUpper.includes(fullName))) {
            return true;
        }
        
        // Check if direction contains compass direction
        if (dirUpper.includes(compassUpper)) return true;
        
        return false;
    };

    // If displaying a unit, use unit data; otherwise use listing data
    const displayData = isUnit && unit ? {
        title: `${unit.unitNumber || 'N/A'}-${unit.buildingName || listing.title || 'Building'}`,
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
        airDirections: unit.propertyViews?.directions || unit.airDirection || listing.airDirections || [],
        images: extractUnitImages(unit).length > 0 ? extractUnitImages(unit) : (listing.images || [listing.image].filter(Boolean)),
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
    } : listing;

    // Helper function to sort images so cover image (isCover: true) comes first
    const sortImagesByCover = (imageArray) => {
        if (!imageArray || imageArray.length === 0) return imageArray;
        const sorted = [...imageArray].sort((a, b) => {
            // Check if image is an object with isCover property
            const aIsCover = a && typeof a === 'object' && a !== null && (a.isCover === true || a.isCover === 'true');
            const bIsCover = b && typeof b === 'object' && b !== null && (b.isCover === true || b.isCover === 'true');
            // Cover images come first
            if (aIsCover && !bIsCover) return -1;
            if (!aIsCover && bIsCover) return 1;
            return 0;
        });
        return sorted;
    };

    // Handle draft listings - show placeholder image
    // Show carousel for all types (listings, projects, units) when there are multiple images
    let rawImages = displayData.images && displayData.images.length > 0 ? displayData.images : (listing.image ? [listing.image] : []);
    // Sort images to put cover first
    const images = sortImagesByCover(rawImages);
    const hasMultipleImages = images.length > 1;
    const currentImage = hasMultipleImages ? (typeof images[currentImageIndex] === 'string' ? images[currentImageIndex] : images[currentImageIndex]?.url || images[currentImageIndex]) : (listing.status === "Draft" ? null : (typeof images[0] === 'string' ? images[0] : images[0]?.url || images[0]) || "/placeholder.svg");

    const handlePreviousImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNextImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    // Reset image index when listing or unit changes
    useEffect(() => {
        setCurrentImageIndex(0);
    }, [listing.id, unit?.id, unit?.unitNumber]);

    return (
        <div className={`rounded-xl shadow-lg overflow-hidden w-full min-w-[280px] ${
            isSelected 
                ? 'bg-blue-50 border-2 border-blue-500' 
                : 'bg-white border border-gray-200'
        }`}>
            {/* Image Section */}
            <div className="relative h-44 bg-gray-200">
                {/* Selection Checkbox - Show when showCheckboxes is true or item is selected */}
                {showCheckboxes && onSelect && (
                    <div className="absolute top-2 left-2 z-20">
                        {isSelected ? (
                            <div 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (onSelect) onSelect();
                                }}
                                className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center shadow-md cursor-pointer hover:bg-blue-600 transition-all"
                            >
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        ) : (
                            <div 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (onSelect) onSelect();
                                }}
                                className="w-5 h-5 bg-white/90 border-2 border-gray-300 rounded-full cursor-pointer hover:border-blue-400 transition-all"
                            />
                        )}
                    </div>
                )}
                {currentImage ? (
                    <img
                        src={currentImage}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        {listing.listingType === "project" ? (
                            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        ) : (
                            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                        )}
                    </div>
                )}

                {/* Published Badge - Top Left */}
                {listing.status && (
                    <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${getBadgeColors(listing.status)}`}>
                        {listing.status}
                    </div>
                )}

                {/* Navigation Arrows - For all types with multiple images */}
                {hasMultipleImages && (
                    <>
                        <button 
                            onClick={handlePreviousImage}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md z-10 transition-all"
                        >
                            <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button 
                            onClick={handleNextImage}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md z-10 transition-all"
                        >
                            <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                        {/* Image Indicator Dots */}
                        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                            {images.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setCurrentImageIndex(index);
                                    }}
                                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                                        index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                                    }`}
                                    aria-label={`Go to image ${index + 1}`}
                                />
                            ))}
                        </div>
                    </>
                )}

                {/* Bottom Info Bar - Overlay */}
                <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-sm rounded-md px-2.5 py-1.5">
                    <div className="flex items-center flex-nowrap gap-1.5 text-[10px] text-gray-700 whitespace-nowrap">
                        {isUnit && unit ? (
                            <>
                                {displayData.specs.beds > 0 && (
                                     <>
                                     <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                        </svg>
                                        <span className="font-medium">{displayData.specs.beds} Beds</span>
                                    </div>
                                     {(displayData.specs.area > 0 || displayData.specs.baths > 0 || displayData.specs.floor > 0) && (
                                         <div className="h-4 w-px bg-gray-300 flex-shrink-0"></div>
                                     )}
                                 </>
                                )}
                                {displayData.specs.area > 0 && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4a1 1 0 011-1h4M4 8l4-4M4 8h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V8z" />
                                        </svg>
                                        <span className="font-medium">
                                            {isUnit && unit && displayData.unitSize 
                                                ? (typeof displayData.unitSize === 'string' 
                                                    ? displayData.unitSize.replace(/[^0-9.]/g, '') || displayData.specs.area
                                                    : displayData.unitSize || displayData.specs.area)
                                                : displayData.specs.area
                                            } sqm
                                        </span>
                                    </div>
                                        {(displayData.specs.baths > 0 || displayData.specs.floor > 0) && (
                                            <div className="h-4 w-px bg-gray-300 flex-shrink-0"></div>
                                        )}
                                    </>
                                )}
                                {displayData.specs.baths > 0 && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10v11M20 10v11" />
                                        </svg>
                                        <span className="font-medium">{displayData.specs.baths} Bath</span>
                                    </div>
                                        {displayData.specs.floor > 0 && (
                                            <div className="h-4 w-px bg-gray-300 flex-shrink-0"></div>
                                        )}
                                    </>
                                )}
                                {displayData.specs.floor > 0 && (
                                    <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                        </svg>
                                        <span className="font-medium">{displayData.specs.floor}{displayData.specs.floor === 1 ? 'st' : displayData.specs.floor === 2 ? 'nd' : displayData.specs.floor === 3 ? 'rd' : 'th'} Floor</span>
                                    </div>
                                )}
                            </>
                        ) : listing.listingType === "project" ? (
                            <>
                                {listing.specs.units && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span className="font-medium">{listing.specs.units} Units</span>
                                    </div>
                                        {(listing.specs.buildings || listing.specs.garden) && (
                                            <div className="h-3.5 w-px bg-gray-300 flex-shrink-0"></div>
                                        )}
                                    </>
                                )}
                                {listing.specs.buildings && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span className="font-medium">{listing.specs.buildings} Building</span>
                                    </div>
                                        {listing.specs.garden && (
                                            <div className="h-3.5 w-px bg-gray-300 flex-shrink-0"></div>
                                        )}
                                    </>
                                )}
                                {listing.specs.garden && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                        </svg>
                                        <span className="font-medium">{listing.specs.garden} Garden</span>
                                    </div>
                                        <div className="h-3.5 w-px bg-gray-300 flex-shrink-0"></div>
                                    </>
                                )}
                                {(listing.specs.units || listing.specs.buildings || listing.specs.garden) && (
                                    <div className="h-3.5 w-px bg-gray-300 flex-shrink-0"></div>
                                )}
                                <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    <span className="font-medium">Project</span>
                                </div>
                            </>
                        ) : (
                            <>
                                {listing.specs.beds && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                        </svg>
                                        <span className="font-medium">{listing.specs.beds} Beds</span>
                                    </div>
                                        {(listing.specs.area || listing.specs.baths) && (
                                            <div className="h-4 w-px bg-gray-300 flex-shrink-0"></div>
                                        )}
                                    </>
                                )}
                                {listing.specs.area && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4a1 1 0 011-1h4M4 8l4-4M4 8h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V8z" />
                                        </svg>
                                        <span className="font-medium">{listing.specs.area} sqm</span>
                                    </div>
                                        {listing.specs.baths && (
                                            <div className="h-4 w-px bg-gray-300 flex-shrink-0"></div>
                                        )}
                                    </>
                                )}
                                {listing.specs.baths && (
                                    <>
                                        <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10v11M20 10v11" />
                                        </svg>
                                        <span className="font-medium">{listing.specs.baths} Bath</span>
                                    </div>
                                        <div className="h-4 w-px bg-gray-300 flex-shrink-0"></div>
                                    </>
                                )}
                                <div className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                    </svg>
                                    <span className="font-medium">Apartment</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-3">
                {/* Title and Location */}
                <div className="mb-2">
                    {isUnit && unit ? (
                        <>
                    <div className="flex justify-between items-center gap-2 mb-1">
                        <h3 className="text-sm font-bold text-gray-900 line-clamp-2">
                            {displayData.title}
                        </h3>
                            <div className="text-sm font-bold text-blue-600">
                                    {formatPrice(displayData.price, displayData.currency)}
                                </div>
                            </div>
                            <div className="flex items-center gap-1 text-gray-600 mb-2">
                                <MdOutlinePinDrop className="w-3 h-3 text-red-500" />
                                <span className="text-xs line-clamp-1">{displayData.location}</span>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                                <div className="text-xs font-medium text-gray-700">
                                    Unit {unit.unitNumber || displayData.unitNumber || 'N/A'}
                                </div>
                                {unit.availabilityStatus && (
                                    <>
                                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 ${
                                            unit.availabilityStatus.toLowerCase() === 'available' 
                                                ? 'bg-[#22C55E] text-white'
                                                : unit.availabilityStatus.toLowerCase() === 'sold' || unit.availabilityStatus.toLowerCase() === 'rented'
                                                ? 'bg-red-500 text-white'
                                                : 'bg-gray-500 text-white'
                                        }`}>
                                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M7 7h10v10" />
                                            </svg>
                                            {unit.availabilityStatus}
                                        </div>
                                        <div className="h-3 w-px bg-gray-300"></div>
                                    </>
                                )}
                                {displayData.airDirections && displayData.airDirections.length > 0 && (
                                    <div className="flex gap-1">
                                        {['N', 'S', 'E', 'W'].map((compassDir) => {
                                            const isActive = displayData.airDirections.some(dir => 
                                                matchesCompassDirection(dir, compassDir)
                                            );
                                            return (
                                                <span
                                                    key={compassDir}
                                                    className={`w-5 h-5 flex items-center justify-center rounded text-[10px] font-medium ${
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
                            <div className="flex justify-between items-center gap-2 mb-1">
                                <h3 className="text-sm font-bold text-gray-900 line-clamp-2">
                                    {displayData.title}
                                </h3>
                                <div className="text-sm font-bold text-blue-600">
                                    {listing.startFrom 
                                    ? formatPrice(listing.price, listing.currency)
                                        : formatPrice(listing.price, listing.currency)
                                }
                            </div>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600 mb-2">
                        <MdOutlinePinDrop className="w-3 h-3 text-red-500" />
                        <span className="text-xs line-clamp-1">{displayData.location}</span>
                    </div>
                            {listing.keyBy && (
                        <div className="text-[10px] text-gray-600 mb-2">
                            Key by: {listing.keyBy}
                        </div>
                            )}
                        </>
                    )}
                </div>

                {/* Air Directions - Show only for listings and projects (units show it above) */}
                {!isUnit && (
                <div className="mb-2">
                    <div className="flex gap-1.5">
                        {/* Show all NSEW directions, active ones in blue, inactive in gray */}
                        {['N', 'S', 'E', 'W'].map((compassDir) => {
                                const isActive = (displayData.airDirections || []).some(dir => 
                                    matchesCompassDirection(dir, compassDir)
                                );
                            return (
                                <span
                                    key={compassDir}
                                    className={`w-6 h-6 flex items-center justify-center rounded text-xs font-medium ${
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

                {/* Units Available (for projects) - Only show for projects as whole, not for individual units */}
                {!isUnit && listing.unitsAvailable && (
                    <div className="mb-2">
                        <div className="inline-flex items-center gap-1.5 bg-green-500 text-white px-2 py-1 rounded-full text-[10px] font-semibold">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            {listing.unitsAvailable} Units Available
                        </div>
                    </div>
                )}

                {/* Performance Matrix */}
                {(listing.metrics || (isUnit && unit && displayData.metrics)) && (
                    <div className="mb-2">
                        <h4 className="text-xs font-semibold text-gray-900 mb-2">Performance Matrix</h4>
                        {isUnit && unit ? (
                            // Unit-specific metrics: Views, Likes, Calls, Whatsapp, Leads, Days Listed
                            <div className="grid grid-cols-6 gap-1">
                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                    <div className="flex items-center justify-center mb-0.5">
                                        <div className="w-5 h-5 rounded-full bg-[#FFFBEB] flex items-center justify-center">
                                            <HiOutlineEye className="w-3 h-3 text-yellow-500" />
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-900">
                                        {displayData.metrics?.views?.toLocaleString() || 0}
                                    </div>
                                    <div className="text-[9px] text-gray-500">Views</div>
                                </div>
                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                    <div className="flex items-center justify-center mb-0.5">
                                        <div className="w-5 h-5 rounded-full bg-[#FFF1F2] flex items-center justify-center">
                                            <svg className="w-3 h-3 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-900">
                                        {displayData.metrics?.likes?.toLocaleString() || 0}
                                    </div>
                                    <div className="text-[9px] text-gray-500">Likes</div>
                                </div>
                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                    <div className="flex items-center justify-center mb-0.5">
                                        <div className="w-5 h-5 rounded-full bg-[#E6F8FF] flex items-center justify-center">
                                            <PiPhoneThin className="w-3 h-3 text-blue-500" />
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-900">
                                        {displayData.metrics?.calls?.toLocaleString() || 0}
                                    </div>
                                    <div className="text-[9px] text-gray-500">Calls</div>
                                </div>
                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                    <div className="flex items-center justify-center mb-0.5">
                                        <div className="w-5 h-5 rounded-full bg-[#E9FFE9] flex items-center justify-center">
                                            <BsChatSquareDots className="w-3 h-3 text-green-500" />
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-900">
                                        {displayData.metrics?.whatsapp?.toLocaleString() || 0}
                                    </div>
                                    <div className="text-[9px] text-gray-500">Whatsapp</div>
                                </div>
                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                    <div className="flex items-center justify-center mb-0.5">
                                        <div className="w-5 h-5 rounded-full bg-[#F1F5F9] flex items-center justify-center">
                                            <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-900">
                                        {displayData.metrics?.leads?.toLocaleString() || 0}
                                    </div>
                                    <div className="text-[9px] text-gray-500">Leads</div>
                                </div>
                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                    <div className="flex items-center justify-center mb-0.5">
                                        <div className="w-5 h-5 rounded-full bg-[#F8FAFC] flex items-center justify-center">
                                            <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-semibold text-gray-900">
                                        {displayData.metrics?.daysListed || 0}
                                    </div>
                                    <div className="text-[9px] text-gray-500">Days List</div>
                                </div>
                            </div>
                        ) : (() => {
                            const isProject = listing.listingType === "project" || listing.developer || listing.propertyCategory === 'project';
                            
                            if (isProject) {
                                // For projects: show all metrics (including whatsapp and calls if available)
                                const hasWhatsapp = listing.metrics.whatsapp !== undefined;
                                return (
                                    <div className={`grid gap-1 ${hasWhatsapp ? 'grid-cols-7' : 'grid-cols-5'}`}>
                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                            <div className="flex items-center justify-center mb-0.5">
                                <div className="w-5 h-5 rounded-full bg-[#EBFEFF] flex items-center justify-center">
                                    <svg className="w-3 h-3 text-[#10D1FC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {typeof listing.metrics.boostSpend === 'number' 
                                    ? `$${listing.metrics.boostSpend.toFixed(2)}` 
                                    : listing.metrics.boostSpend || '$0.00'}
                            </div>
                            <div className="text-[9px] text-gray-500">Boost</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                            <div className="flex items-center justify-center mb-0.5">
                                <div className="w-5 h-5 rounded-full bg-[#FFF1F2] flex items-center justify-center">
                                    <svg className="w-3 h-3 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.likes?.toLocaleString()}
                            </div>
                            <div className="text-[9px] text-gray-500">Likes</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                            <div className="flex items-center justify-center mb-0.5">
                                <div className="w-5 h-5 rounded-full bg-[#FFFBEB] flex items-center justify-center">
                                    <HiOutlineEye className="w-3 h-3 text-yellow-500" />
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.views?.toLocaleString()}
                            </div>
                            <div className="text-[9px] text-gray-500">Views</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                            <div className="flex items-center justify-center mb-0.5">
                                <div className="w-5 h-5 rounded-full bg-[#F1F5F9] flex items-center justify-center">
                                    <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.documents?.toLocaleString() || 0}
                            </div>
                            <div className="text-[9px] text-gray-500">Doc</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                            <div className="flex items-center justify-center mb-0.5">
                                <div className="w-5 h-5 rounded-full bg-[#F8FAFC] flex items-center justify-center">
                                    <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.daysListed}
                            </div>
                            <div className="text-[9px] text-gray-500">Days List</div>
                        </div>
                                        {hasWhatsapp && (
                                            <>
                                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                                    <div className="flex items-center justify-center mb-0.5">
                                                        <div className="w-5 h-5 rounded-full bg-[#E9FFE9] flex items-center justify-center">
                                                            <BsChatSquareDots className="w-3 h-3 text-green-500" />
                                                        </div>
                                                    </div>
                                                    <div className="text-[10px] font-semibold text-gray-900">
                                                        {listing.metrics.whatsapp}
                                                    </div>
                                                    <div className="text-[9px] text-gray-500">Whatsapp</div>
                                                </div>
                                                <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                                    <div className="flex items-center justify-center mb-0.5">
                                                        <div className="w-5 h-5 rounded-full bg-[#E6F8FF] flex items-center justify-center">
                                                            <PiPhoneThin className="w-3 h-3 text-blue-500" />
                                                        </div>
                                                    </div>
                                                    <div className="text-[10px] font-semibold text-gray-900">
                                                        {listing.metrics.calls}
                                                    </div>
                                                    <div className="text-[9px] text-gray-500">Calls</div>
                    </div>
                                            </>
                                        )}
                                    </div>
                                );
                            } else {
                                // For listings: show only boostspend, likes, views, docs, days
                                return (
                                    <div className="grid grid-cols-5 gap-1">
                                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                            <div className="flex items-center justify-center mb-0.5">
                                                <div className="w-5 h-5 rounded-full bg-[#EBFEFF] flex items-center justify-center">
                                                    <svg className="w-3 h-3 text-[#10D1FC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-semibold text-gray-900">
                                                {typeof listing.metrics.boostSpend === 'number' 
                                                    ? `$${listing.metrics.boostSpend.toFixed(2)}` 
                                                    : listing.metrics.boostSpend || '$0.00'}
                                            </div>
                                            <div className="text-[9px] text-gray-500">Boost</div>
                                        </div>
                                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                            <div className="flex items-center justify-center mb-0.5">
                                                <div className="w-5 h-5 rounded-full bg-[#FFF1F2] flex items-center justify-center">
                                                    <svg className="w-3 h-3 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-semibold text-gray-900">
                                                {listing.metrics.likes?.toLocaleString()}
                                            </div>
                                            <div className="text-[9px] text-gray-500">Likes</div>
                                        </div>
                                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                            <div className="flex items-center justify-center mb-0.5">
                                                <div className="w-5 h-5 rounded-full bg-[#FFFBEB] flex items-center justify-center">
                                                    <HiOutlineEye className="w-3 h-3 text-yellow-500" />
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-semibold text-gray-900">
                                                {listing.metrics.views?.toLocaleString()}
                                            </div>
                                            <div className="text-[9px] text-gray-500">Views</div>
                                        </div>
                                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                            <div className="flex items-center justify-center mb-0.5">
                                                <div className="w-5 h-5 rounded-full bg-[#F1F5F9] flex items-center justify-center">
                                                    <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-semibold text-gray-900">
                                                {String(listing.metrics.documents).padStart(2, '0')}
                                            </div>
                                            <div className="text-[9px] text-gray-500">Docs</div>
                                        </div>
                                        <div className="text-center bg-[#F8FAFC] rounded-md p-1.5">
                                            <div className="flex items-center justify-center mb-0.5">
                                                <div className="w-5 h-5 rounded-full bg-[#F8FAFC] flex items-center justify-center">
                                                    <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-semibold text-gray-900">
                                                {listing.metrics.daysListed}
                                            </div>
                                            <div className="text-[9px] text-gray-500">Days</div>
                                        </div>
                                    </div>
                                );
                            }
                        })()}
                </div>
                )}

                {/* Contact Card */}
                    <div className="mb-2 bg-white border border-gray-200 rounded-lg p-2">
                        <div className="flex items-center gap-2">
                            <img
                            src={
                                (isUnit && unit?.contactAvatar) 
                                    ? unit.contactAvatar 
                                    : listing.owner?.avatar || listing.creator?.avatar || listing.owner?.profileImage || listing.creator?.profileImage || "/images/Avatar.png"
                            }
                            alt={
                                (isUnit && unit?.contactName) 
                                    ? unit.contactName 
                                    : listing.owner?.fullName || listing.creator?.fullName || "Contact"
                            }
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                                e.target.src = "/images/Avatar.png";
                            }}
                            />
                            <div className="flex-1 min-w-0">
                            <div className="font-semibold text-xs text-gray-900 truncate" title={
                                (isUnit && unit?.contactName) 
                                    ? unit.contactName 
                                    : listing.owner?.fullName || listing.creator?.fullName || listing.owner?.name || listing.creator?.name || "Contact Person"
                            }>
                                {(isUnit && unit?.contactName) 
                                    ? unit.contactName 
                                    : listing.owner?.fullName || listing.creator?.fullName || listing.owner?.name || listing.creator?.name || "Contact Person"}
                            </div>
                            {(() => {
                                const contactRole = (isUnit && unit?.contactRole) 
                                    ? unit.contactRole 
                                    : listing.owner?.role || listing.creator?.role;
                                if (contactRole) {
                                    const displayRole = contactRole === 'agent' ? 'Agent' : 
                                                      contactRole === 'developer' ? 'Developer' : 
                                                      contactRole === 'owner' || contactRole === 'private-owner' ? 'Owner' : 
                                                      contactRole === 'marketer' ? 'Marketer' :
                                                      contactRole;
                                    return (
                                        <div className="text-[10px] text-gray-500 truncate" title={displayRole}>
                                            {displayRole}
                                        </div>
                                    );
                                }
                                return null;
                            })()}
                            </div>
                            <div className="flex items-center gap-1">
                            {(() => {
                                const phoneNumber = (isUnit && unit?.contactPhone) || listing.owner?.phoneNumber || listing.creator?.phoneNumber || listing.contactNumber;
                                return phoneNumber ? (
                                    <a 
                                        href={`tel:${phoneNumber}`}
                                        className="bg-[#E6F8FF] hover:bg-[#D9F3FF] text-[#00AEEB] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                        title={phoneNumber}
                                    >
                                    <PiPhoneThin className="w-3 h-3" />
                                </a>
                                ) : null;
                            })()}
                            {(() => {
                                const whatsappNumber = (isUnit && unit?.whatsapp) || listing.owner?.whatsapp || listing.creator?.whatsapp || listing.whatsappNumber;
                                return whatsappNumber ? (
                                    <a 
                                        href={`https://wa.me/${formatPhoneForWhatsApp(whatsappNumber)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-[#E9FFE9] hover:bg-[#D9FFD9] text-[#25D366] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                        title={whatsappNumber}
                                    >
                                    <BsWhatsapp className="w-3 h-3" />
                                </a>
                                ) : null;
                            })()}
                            {(() => {
                                const email = (isUnit && unit?.contactEmail) || listing.owner?.email || listing.creator?.email || listing.email;
                                return email ? (
                                    <a 
                                        href={`mailto:${email}`}
                                        className="bg-[#FFF4E5] hover:bg-[#FFEBCD] text-[#FF9500] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                        title={email}
                                    >
                                    <MdOutlineMail className="w-3 h-3" />
                                </a>
                                ) : null;
                            })()}
                        </div>
                    </div>
                </div>

                {/* Bottom Action Bar */}
                {!isUnit ? (
                    // For projects as whole: Status dropdown (admin) or Boost button (non-admin) + action buttons
                    <div className="flex items-center gap-2">
                        {role === 'superadmin' ? (
                        <Select
                        rightSection={<IoChevronDown size={16} className="text-gray-400" />}    
                            data={[
                                { value: 'Published', label: 'Published' },
                                { value: 'In Review', label: 'In Review' },
                                { value: 'Draft', label: 'Draft' },
                                
                            ]}
                            value={listing.status}
                            onChange={(value) => {
                                // Normalize values for comparison
                                const currentStatus = String(listing.status || '').trim();
                                const newStatus = String(value || '').trim();
                                
                                // Only call onStatusChange if the status actually changed
                                if (onStatusChange && newStatus && currentStatus !== newStatus) {
                                    onStatusChange(listing.id, value);
                                }
                            }}
                            styles={{
                                input: {
                                    border: 'none',
                                    borderRadius: '9999px',
                                    padding: '4px 10px',
                                    fontSize: '11px',
                                    backgroundColor: listing.status === 'Published' ? '#22C55E' : listing.status === 'In Review' ? '#F59E0B' : '#6B7280',
                                    color: 'white',
                                    fontWeight: 600,
                                    minHeight: '28px',
                                },
                            }}
                        />
                        ) : (
                            // Boost Listing/Project Button for non-admin roles - Rounded rectangle, prominent
                            <button className="px-4 py-2 bg-[#10D1FC] text-white rounded-full text-xs font-bold flex items-center gap-1.5 transition-all hover:bg-[#0EBDE5] flex-1 justify-center">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                {listing.listingType === "project" || listing.developer ? "Boost Project" : "Boost Listing"}
                            </button>
                        )}
                        <button 
                            onClick={handleEdit}
                            className="w-7 h-7 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all"
                        >
                            <RiEdit2Line className="w-3.5 h-3.5" />
                        </button>
                        <button className="w-7 h-7 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </button>
                        <MoreOptionsModal
                            opened={moreOptionsOpened}
                            onClose={() => setMoreOptionsOpened(false)}
                            onSelect={handleSelect}
                            onShare={handleShare}
                            onDelete={handleDelete}
                            listing={listing}
                            role={role}
                            isProject={listing.listingType === "project" || listing.developer}
                            projectPresentation={projectPresentation}
                            target={
                                <button 
                                    onClick={() => setMoreOptionsOpened(!moreOptionsOpened)}
                                    className="w-7 h-7 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all"
                                >
                                    <HiOutlineDotsHorizontal className="w-3.5 h-3.5" />
                                </button>
                            }
                        />
                    </div>
                ) : (
                    // For individual units: Boost button (prominent) + action buttons (like project view)
                    <div className="flex items-center gap-2">
                        {role === 'superadmin' ? (
                        <Select
                        rightSection={<IoChevronDown size={16} className="text-gray-400" />}    
                                data={[
                                { value: 'Published', label: 'Published' },
                                { value: 'In Review', label: 'In Review' },
                                { value: 'Draft', label: 'Draft' },
                                
                            ]}
                            value={listing.status}
                            onChange={(value) => {
                                // Normalize values for comparison
                                const currentStatus = String(listing.status || '').trim();
                                const newStatus = String(value || '').trim();
                                
                                // Only call onStatusChange if the status actually changed
                                if (onStatusChange && newStatus && currentStatus !== newStatus) {
                                    onStatusChange(listing.id, value);
                                }
                            }}
                            styles={{
                                input: {
                                    border: 'none',
                                    borderRadius: '9999px',
                                    padding: '4px 10px',
                                    fontSize: '11px',
                                    backgroundColor: listing.status === 'Published' ? '#22C55E' : listing.status === 'In Review' ? '#F59E0B' : '#6B7280',
                                    color: 'white',
                                    fontWeight: 600,
                                    minHeight: '28px',
                                },
                            }}
                        />
                        ) : (
                            // Boost Project Button for non-admin roles - Rounded rectangle, prominent (like project view)
                            <button className="px-4 py-2 bg-[#10D1FC] text-white rounded-full text-xs font-bold flex items-center gap-1.5 transition-all hover:bg-[#0EBDE5] flex-1 justify-center">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                                Boost Project
                        </button>
                        )}
                        <button 
                            onClick={handleEdit}
                            className="w-7 h-7 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all"
                        >
                            <RiEdit2Line className="w-3.5 h-3.5" />
                        </button>
                        <button className="w-7 h-7 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </button>
                        <MoreOptionsModal
                            opened={moreOptionsOpened}
                            onClose={() => setMoreOptionsOpened(false)}
                            onSelect={handleSelect}
                            onShare={handleShare}
                            onDelete={handleDelete}
                            listing={listing}
                            role={role}
                            isProject={listing.listingType === "project" || listing.developer}
                            projectPresentation={projectPresentation}
                            target={
                                <button 
                                    onClick={() => setMoreOptionsOpened(!moreOptionsOpened)}
                                    className="w-7 h-7 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all"
                                >
                                    <HiOutlineDotsHorizontal className="w-3.5 h-3.5" />
                                </button>
                            }
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

