import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MdOutlinePinDrop } from "react-icons/md";
import { HiOutlineEye, HiOutlineDotsHorizontal } from "react-icons/hi";
import { RiEdit2Line } from "react-icons/ri";
import { Select, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { formatPrice, getBadgeColors, getPriceBadge } from "./utils";
import { IoChevronDown } from "react-icons/io5";
import MoreOptionsModal from "../modal/MoreOptionsModal";
import { 
    Building2, 
    Car, 
    Rocket, 
    Share2,
    Leaf
} from "lucide-react";

const ProjectMapViewCard = ({ 
    listing, 
    onStatusChange, 
    onMoreOptions, 
    role = 'superadmin',
    onEdit 
}) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [moreOptionsOpened, setMoreOptionsOpened] = useState(false);
    const videoRefs = useRef({});

    // Helper to extract currency from price string
    const extractCurrency = (priceString) => {
        if (!priceString) return '$';
        const priceStr = typeof priceString === 'string' ? priceString : String(priceString);
        const currencyMatch = priceStr.match(/(USD|ILS|EUR|GBP|\$|₪)/i);
        if (currencyMatch) {
            const curr = currencyMatch[1].toUpperCase();
            if (curr === 'USD' || curr === '$') return '$';
            if (curr === 'ILS' || curr === '₪') return '₪';
            return curr;
        }
        return '$';
    };

    // Format phone for WhatsApp
    const formatPhoneForWhatsApp = (phone) => {
        if (!phone) return '';
        return phone.replace(/[^\d+]/g, '');
    };

    // Handle image navigation
    // Helper function to sort images so cover image (isCover: true) comes first
    const sortImagesByCover = (imageArray) => {
        if (!imageArray || imageArray.length === 0) return imageArray;
        const sorted = [...imageArray].sort((a, b) => {
            // Check if image is an object with isCover property
            const aIsCover = a && typeof a === 'object' && (a.isCover === true || a.isCover === 'true');
            const bIsCover = b && typeof b === 'object' && (b.isCover === true || b.isCover === 'true');
            // Cover images come first
            if (aIsCover && !bIsCover) return -1;
            if (!aIsCover && bIsCover) return 1;
            return 0;
        });
        return sorted;
    };
    
    // Sort images to put cover first - use useMemo to ensure stable sorting
    const images = useMemo(() => {
        let imgs = listing.images && listing.images.length > 0 
            ? listing.images 
            : (listing.image ? [listing.image] : []);
        return sortImagesByCover(imgs);
    }, [listing.images, listing.image]);
    
    const hasMultipleImages = images.length > 1;
    // Extract URL from image (handle both string and object formats)
    const getImageUrl = (img) => typeof img === 'string' ? img : (img?.url || img);
    const currentImage = hasMultipleImages ? getImageUrl(images[currentImageIndex]) : getImageUrl(images[0]) || null;

    useEffect(() => {
        setCurrentImageIndex(0);
    }, [listing.id, images.length]);

    // Autoplay video when it becomes active, pause others
    useEffect(() => {
        Object.keys(videoRefs.current).forEach((key) => {
            const video = videoRefs.current[key];
            if (video) {
                const index = parseInt(key);
                if (index === currentImageIndex) {
                    video.play().catch((err) => {
                        // Autoplay may be blocked by browser, ignore error
                        console.log('Video autoplay prevented:', err);
                    });
                } else {
                    video.pause();
                }
            }
        });
    }, [currentImageIndex]);

    // Preload all images for instant switching
    useEffect(() => {
        if (images.length > 0) {
            images.forEach((img) => {
                const imageUrl = getImageUrl(img);
                if (imageUrl) {
                    const preloadImg = new Image();
                    preloadImg.src = imageUrl;
                }
            });
        }
    }, [images]);

    const handlePreviousImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNextImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    // Handle actions
    const handleSelect = () => {
        if (onMoreOptions) {
            onMoreOptions('select', listing);
        }
        setMoreOptionsOpened(false);
    };

    const handleShare = async () => {
        try {
            if (!listing || !listing.id) {
                console.error('Cannot share: No valid listing ID found', listing);
                setMoreOptionsOpened(false);
                return;
            }
            
            // Projects always use /project/ route
            const shareUrl = `${window.location.origin}/project/${listing.id}`;
            
            await navigator.clipboard.writeText(shareUrl);
            console.log('Link copied to clipboard:', shareUrl);
            
            // Show success notification
            notifications.show({
                title: 'Link Copied',
                message: 'Project link has been copied to clipboard',
                color: 'green',
                autoClose: 3000,
            });
            
            setMoreOptionsOpened(false);
        } catch (error) {
            console.error('Failed to copy link to clipboard:', error);
            setMoreOptionsOpened(false);
        }
    };

    const handleDelete = () => {
        if (onMoreOptions) {
            onMoreOptions('delete', listing);
        }
        setMoreOptionsOpened(false);
    };

    const handleEdit = () => {
        if (onEdit) {
            onEdit(listing);
        } else {
            const listingId = listing.id;
            const actualRole = user?.role || role;

            if (actualRole === 'superadmin') {
                const userId = listing.userId || listing.owner?.id;
                if (userId) {
                    navigate(`/superadmin/users/${userId}/upload-project?id=${listingId}&mode=edit`);
                } else {
                    navigate(`/superadmin/edit-project?id=${listingId}&mode=edit`);
                }
            } else {
                if (actualRole === 'developer' || actualRole === 'marketer') {
                    const routePrefix = actualRole === 'developer' ? 'developer' : 'marketer';
                    navigate(`/${routePrefix}/upload-project?id=${listingId}&mode=edit`);
                } else if (actualRole === 'agent') {
                    navigate(`/agent/add-project?id=${listingId}&mode=edit`);
                }
            }
        }
    };

    const handleViewProject = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Show coming soon tooltip instead of navigating
        // The tooltip will be handled by the Tooltip component wrapper
    };

    // Calculate lowest unit price from units array if available
    let price = listing.price || 0;
    let currency = listing.currency 
        ? (typeof listing.currency === 'string' ? extractCurrency(listing.currency) : '$')
        : extractCurrency(String(listing.price || ''));
    
    // For projects, calculate lowest price from units array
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
            price = lowestPriceItem.price;
            currency = lowestPriceItem.currency || listing.currency || currency;
        }
    }
    
    const formattedPrice = formatPrice(price, currency);

    // Get project specs
    const specs = listing.specs || {};
    const buildings = specs.buildings || listing.totalBuildings || listing.numberOfBuildings || 0;
    // Check parking from multiple sources: specs.parking (if it's a number), hasParking/parkingQuantity, hasPrivateParking/privateParkingQuantity
    let parking = 0;
    // specs.parking might be a boolean (true/false) from transformPropertyData, so check if it's actually a number
    if (specs.parking !== undefined && specs.parking !== null && typeof specs.parking === 'number') {
        parking = Number(specs.parking) || 0;
    } else if (listing.hasParking && listing.parkingQuantity !== undefined && listing.parkingQuantity !== null) {
        parking = Number(listing.parkingQuantity) || 0;
    } else if (listing.hasPrivateParking && listing.privateParkingQuantity !== undefined && listing.privateParkingQuantity !== null) {
        parking = Number(listing.privateParkingQuantity) || 0;
    }
    const garden = specs.garden || listing.hasGarden || false;
    const totalUnits = listing.totalUnits || specs.units || (listing.units ? listing.units.length : 0);
    // Count available units from the units array
    const availableUnitsCount = listing.units && Array.isArray(listing.units)
        ? listing.units.filter(unit => 
            unit.availabilityStatus && 
            unit.availabilityStatus.toLowerCase() === 'available'
        ).length
        : 0;

    // Get developer name
    const developerName = listing.developer || listing.developerName || null;
    const truncatedDeveloperName = developerName && developerName.length > 20 
        ? developerName.substring(0, 20) + '...' 
        : developerName;

    // Get title
    const propertyTitle = listing.title || listing.propertyName || listing.name || listing.projectName || 'Untitled Project';

    return (
        <>
            <style>{`
                .project-specs-scroll::-webkit-scrollbar {
                    height: 4px;
                }
                .project-specs-scroll::-webkit-scrollbar-track {
                    background: transparent;
                }
                .project-specs-scroll::-webkit-scrollbar-thumb {
                    background-color: #D1D5DB;
                    border-radius: 2px;
                }
                .project-specs-scroll::-webkit-scrollbar-thumb:hover {
                    background-color: #9CA3AF;
                }
                .status-select-dropdown .mantine-Select-item {
                    font-size: 9px !important;
                    padding: 3px 10px !important;
                    line-height: 1.2 !important;
                    min-height: 20px !important;
                    white-space: nowrap !important;
                    overflow: hidden !important;
                    text-overflow: ellipsis !important;
                }
                .status-select-dropdown .mantine-Select-item[data-selected] {
                    font-size: 9px !important;
                    white-space: nowrap !important;
                }
            `}</style>
            <div 
                className="overflow-hidden bg-white border border-gray-200"
                style={{
                    width: '306px',
                    height: '336px',
                    borderRadius: '14px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                }}
            >
            {/* Image Section */}
            <div 
                className="relative bg-gray-200 group"
                style={{
                    width: '306px',
                    height: '140px',
                }}
            >
                {/* Property Images/Videos - Render all for instant switching */}
                {images.length > 0 ? (
                    images.map((img, index) => {
                        const imageUrl = getImageUrl(img);
                        const isVideo = imageUrl.toLowerCase().endsWith(".mp4");
                        return (
                            isVideo ? (
                                <video
                                    key={index}
                                    ref={(el) => {
                                        if (el) videoRefs.current[index] = el;
                                        else delete videoRefs.current[index];
                                    }}
                                    src={imageUrl}
                                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-0 ${
                                        index === currentImageIndex ? 'opacity-100 z-0' : 'opacity-0 z-[-1]'
                                    }`}
                                    muted
                                    playsInline
                                    loop
                                    onError={(e) => (e.target.poster = '/icons/video-placeholder.svg')}
                                />
                            ) : (
                                <img
                                    key={index}
                                    src={imageUrl}
                                    alt={propertyTitle}
                                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-0 ${
                                        index === currentImageIndex ? 'opacity-100 z-0' : 'opacity-0 z-[-1]'
                                    }`}
                                    loading={index === 0 ? 'eager' : 'lazy'}
                                    onError={(e) => (e.target.src = '/icons/image-placeholder.svg')}
                                />
                            )
                        );
                    })
                ) : (
                    <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-gray-100">
                        <Building2 className="w-16 h-16 text-gray-400" />
                    </div>
                )}

                {/* Developer Name Badge - Top Right */}
                {developerName && (
                    <div 
                        className="absolute px-2 py-1 rounded-lg text-[10px] font-semibold bg-white text-gray-700"
                        style={{ top: '8px', left: '8px', maxWidth: '140px' }}
                        title={developerName}
                    >
                        <span className="truncate block">By {truncatedDeveloperName}</span>
                    </div>
                )}

                {/* Status Badge - Bottom Left - Make it clickable for superadmin */}
                {listing.status && (
                    role === 'superadmin' ? (
                        <Select
                            rightSection={<IoChevronDown size={10} className="text-white" />}
                            data={[
                                { value: 'Published', label: 'Published' },
                                { value: 'In Review', label: 'In Review' },
                                { value: 'Draft', label: 'Draft' },
                            ]}
                            value={listing.status}
                            onChange={(value) => {
                                const currentStatus = String(listing.status || '').trim();
                                const newStatus = String(value || '').trim();
                                if (onStatusChange && newStatus && currentStatus !== newStatus) {
                                    onStatusChange(listing.id, value);
                                }
                            }}
                            styles={{
                                input: {
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '2px 8px',
                                    fontSize: '10px',
                                    backgroundColor: listing.status === 'Published' ? '#22C55E' : listing.status === 'In Review' ? '#F59E0B' : '#6B7280',
                                    color: 'white',
                                    fontWeight: 600,
                                    minHeight: 'auto',
                                    height: 'auto',
                                    cursor: 'pointer',
                                    lineHeight: '1.5',
                                    width: '90px',
                                    minWidth: 'auto',
                                },
                                rightSection: {
                                    pointerEvents: 'none',
                                },
                                wrapper: {
                                    width: 'fit-content',
                                },
                                item: {
                                    fontSize: '9px',
                                    padding: '3px 10px',
                                    lineHeight: '1.2',
                                    minHeight: '20px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                },
                                dropdown: {
                                    padding: '2px',
                                },
                            }}
                            classNames={{
                                input: 'cursor-pointer',
                                dropdown: 'status-select-dropdown',
                            }}
                            style={{ position: 'absolute', bottom: '8px', left: '8px', zIndex: 10, width: 'fit-content' }}
                        />
                    ) : (
                        <div className={`absolute px-2 py-1 rounded-lg text-[10px] font-semibold ${getBadgeColors(listing.status)}`} style={{ bottom: '8px', left: '8px' }}>
                            {listing.status}
                        </div>
                    )
                )}

                {/* Property Type Badge - Bottom Right */}
                <div className="absolute px-2 py-1 rounded-lg text-[10px] font-semibold bg-[#F8FAFC] text-gray-700 flex items-center gap-1" style={{ bottom: '8px', right: '8px' }}>
                    <Building2 className="w-3 h-3" />
                    Project
                </div>

                {/* Image Navigation Arrows */}
                {hasMultipleImages && (
                    <>
                        <button 
                            onClick={handlePreviousImage}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md z-10 transition-all opacity-0 group-hover:opacity-100"
                        >
                            <svg className="w-3 h-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button 
                            onClick={handleNextImage}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md z-10 transition-all opacity-0 group-hover:opacity-100"
                        >
                            <svg className="w-3 h-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </>
                )}
            </div>

            {/* Content Section */}
            <div className="p-3 flex flex-col overflow-hidden" style={{ height: 'calc(336px - 140px)' }}>
                {/* Starting from and Available - Two Column Layout */}
                <div className="flex items-start gap-3 mb-2">
                    {/* Left Column - Starting from and Price */}
                    <div className="flex-1">
                        <div className="text-[8px] text-gray-500 mb-0.5">Starting from</div>
                        <div className="flex items-center gap-2 ">
                        <div className="text-[14px] font-bold text-gray-900 min-h-[24px] truncate flex-1 min-w-0">
                                {formattedPrice}
                            </div>
                            <div className={`px-1.5 py-0.5 rounded-full text-[8px] font-semibold ${getBadgeColors(getPriceBadge(listing))}`}>
                                {getPriceBadge(listing)}
                            </div>
                        </div>
                    </div>

                    {/* Vertical Separator */}
                    <div className="h-8 w-px bg-gray-300"></div>

                    {/* Right Column - Available and Units */}
                    <div className="flex-1">
                        <div className="text-[8px] text-gray-500 mb-0.5">Available</div>
                        {totalUnits > 0 ? (
                            <div className="text-[14px] font-bold text-gray-900">
                                {availableUnitsCount}/{totalUnits} Units
                            </div>
                        ) : (
                            <div className="text-[14px] font-bold text-gray-900">
                                0 Units
                            </div>
                        )}
                    </div>
                </div>

                {/* Title */}
                <h3 
                    className="text-[16px] truncate flex-1 min-w-0 font-bold text-gray-900 mb-1 line-clamp-2 overflow-hidden text-ellipsis break-words"
                    title={propertyTitle}
                >
                    {propertyTitle}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1 text-gray-600 mb-2">
                    <MdOutlinePinDrop className="w-3 h-3 text-[#F59E0B]" />
                    <span className="text-[10px] line-clamp-1">{listing.location || 'Location not specified'}</span>
                </div>

                {/* Property Specs - Buildings, Parking, Garden */}
                <div 
                    className="project-specs-scroll flex items-center gap-3 pb-2 border-b border-[#F1F5F9] overflow-x-auto overflow-y-hidden"
                    style={{
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#D1D5DB transparent',
                    }}
                >
                    {buildings > 0 && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <Building2 className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-[14px] font-semibold text-gray-700 whitespace-nowrap">
                                {buildings} {buildings === 1 ? 'Building' : 'Buildings'}
                            </span>
                        </div>
                    )}
                    {parking > 0 && (
                        <div className="flex items-center gap-1 flex-shrink-0 min-w-0 max-w-[60px]">
                            <Car className="w-[20px] h-[20px] text-gray-400 flex-shrink-0" />
                            <span className="text-[14px] font-semibold text-gray-700 truncate overflow-hidden text-ellipsis whitespace-nowrap">{parking}</span>
                        </div>
                    )}
                    {garden && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <Leaf className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-[14px] font-semibold text-gray-700 whitespace-nowrap">Garden</span>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 mt-auto">
                    {/* Boost Button */}
                    <button className="bg-[#10D1FC] hover:bg-[#0EBDE5] text-white rounded-full px-3 py-1.5 font-semibold text-[14px] flex items-center justify-center gap-1.5 transition-all">
                        <Rocket className="w-3 h-3" />
                        <span className="text-[14px] font-bold">Boost Project</span>
                    </button>

                    {/* Vertical Separator */}
                    <div className="h-5 w-px bg-[#F1F5F9]"></div>

                    {/* View/Eye Button */}
                    <Tooltip label="Coming Soon" withArrow>
                        <button 
                            onClick={handleViewProject}
                            className="w-6 h-6 bg-white text-[#64748B] hover:bg-gray-50 rounded-full flex items-center justify-center transition-all"
                        >
                            <HiOutlineEye className="w-4 h-4" />
                        </button>
                    </Tooltip>

                    {/* Edit Button */}
                    <button 
                        onClick={handleEdit}
                        className="w-6 h-6 bg-white hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
                    >
                        <RiEdit2Line className="w-4 h-4" />
                    </button>

                    {/* Share Button */}
                    <button 
                        onClick={handleShare}
                        className="w-6 h-6 bg-white hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
                    >
                        <Share2 className="w-4 h-4" />
                    </button>

                    {/* More Options */}
                    <MoreOptionsModal
                        opened={moreOptionsOpened}
                        onClose={() => setMoreOptionsOpened(false)}
                        onSelect={handleSelect}
                        onShare={handleShare}
                        onDelete={handleDelete}
                        listing={listing}
                        role={role}
                        isProject={true}
                        projectPresentation="whole"
                        target={
                            <button 
                                onClick={() => setMoreOptionsOpened(!moreOptionsOpened)}
                                className="w-6 h-6 bg-[#F1F5F9] hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
                            >
                                <HiOutlineDotsHorizontal className="w-4 h-4" />
                            </button>
                        }
                    />
                </div>
            </div>
        </div>
        </>
    );
};

export default ProjectMapViewCard;

