import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MdOutlineMail, MdOutlinePinDrop } from "react-icons/md";
import { HiOutlineEye, HiOutlineDotsHorizontal } from "react-icons/hi";
import { PiPhoneBold, PiPhoneThin } from "react-icons/pi";
import { BsWhatsapp } from "react-icons/bs";
import { RiEdit2Line } from "react-icons/ri";
import { Select, Popover, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { formatPrice, getBadgeColors, getPriceBadge } from "./utils";
import { IoChevronDown } from "react-icons/io5";
import MoreOptionsModal from "../modal/MoreOptionsModal";
import { 
    Bed, 
    Bath, 
    Square, 
    Building2, 
    Car, 
    Rocket, 
    Heart, 
    Phone, 
    Share2,
    ArrowUpRight
} from "lucide-react";

const ListingSplitViewCard = ({ 
    listing, 
    onStatusChange, 
    isSelected = false, 
    onSelect, 
    onMoreOptions, 
    showCheckboxes = false, 
    role = 'superadmin',
    onEdit 
}) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [moreOptionsOpened, setMoreOptionsOpened] = useState(false);
    const [stayTypesPopoverOpened, setStayTypesPopoverOpened] = useState(false);
    const videoRefs = useRef({});

    // Helper to extract currency from price string
    const extractCurrency = (priceString) => {
        if (!priceString) return '$';
        // Convert to string if it's a number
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

    // Get property type badge text
    const getPropertyTypeBadge = () => {
        if (listing.propertyType) return listing.propertyType;
        if (listing.propertyCategory === 'listing') return 'Apartment';
        return 'Property';
    };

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
    
    // Helper to extract currency from price string
    const extractCurrencyFromPrice = (priceString) => {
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
    
    // Get stay types from listing (only for listings, not projects/units)
    const isProject = listing.listingType === "project" || listing.developer || listing.propertyCategory === 'project';
    const stayTypes = isProject ? [] : (listing.stayTypes || []);
    const firstStayType = stayTypes[0];
    const remainingStayTypes = stayTypes.slice(1);
    
    // Get price from first stayType if available, otherwise fall back to listing.price
    let priceToDisplay = listing.price || 0;
    let currencyToDisplay = listing.currency || '$';
    
    if (firstStayType && firstStayType.askingPrice) {
        // Extract price from askingPrice string (e.g., "323 USD", "684 USD")
        const priceStr = firstStayType.askingPrice.toString().trim();
        const priceMatch = priceStr.match(/(\d+(?:\.\d+)?)/);
        if (priceMatch) {
            priceToDisplay = parseFloat(priceMatch[1]);
            currencyToDisplay = extractCurrencyFromPrice(priceStr);
        }
    } else if (listing.price) {
        // Try to extract currency from price if it's a string
        if (typeof listing.price === 'string') {
            currencyToDisplay = extractCurrencyFromPrice(listing.price);
        }
    }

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
            
            // Determine if it's a project or listing
            const isProjectType = listing.developer || listing.listingType === 'project' || listing.propertyCategory === 'project';
            const shareUrl = isProjectType 
                ? `${window.location.origin}/project/${listing.id}`
                : `${window.location.origin}/listing/${listing.id}`;
            
            await navigator.clipboard.writeText(shareUrl);
            console.log('Link copied to clipboard:', shareUrl);
            
            // Show success notification
            notifications.show({
                title: 'Link Copied',
                message: 'Property link has been copied to clipboard',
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
                    navigate(`/superadmin/users/${userId}/create-listing?id=${listingId}&mode=edit`);
                } else {
                    navigate(`/superadmin/edit-listing?id=${listingId}&mode=edit`);
                }
            } else {
                if (actualRole === 'agent') {
                    navigate(`/agent/create-listing?id=${listingId}&mode=edit`);
                } else if (actualRole === 'owner' || actualRole === 'private-owner') {
                    navigate(`/private-owner/create-listing?id=${listingId}&mode=edit`);
                }
            }
        }
    };

    const handleViewListing = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Show coming soon tooltip instead of navigating
        // The tooltip will be handled by the Tooltip component wrapper
    };

    // Format price for display
    const formattedPrice = formatPrice(priceToDisplay, currencyToDisplay);

    // Get specs
    const specs = listing.specs || {};
    const beds = specs.beds || 0;
    const baths = specs.baths || 0;
    const area = specs.area || 0;
    const floor = specs.floor || listing.floorNumber || 0;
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

    // Get metrics
    const metrics = listing.metrics || {};
    const boostSpend = metrics.boostSpend || 0;
    const likes = metrics.likes || 0;
    const views = metrics.views || 0;
    const calls = metrics.calls || 0;

    // Get agent/owner info
    const agent = listing.owner || listing.creator || {};
    const agentName = agent.fullName || agent.name || 'Contact Person';
    const agentRole = agent.role === 'agent' ? 'Agent' : 
                     agent.role === 'developer' ? 'Developer' : 
                     agent.role === 'owner' || agent.role === 'private-owner' ? 'Owner' : 
                     agent.role === 'marketer' ? 'Marketer' :
                     agent.role || 'Contact';
    const agentAvatar = agent.avatar || agent.profileImage || "/images/Avatar.png";
    const agentPhone = agent.phoneNumber || agent.phone || listing.contactNumber;
    const agentWhatsapp = agent.whatsapp || listing.whatsappNumber;
    const agentEmail = agent.email || listing.email;


    // Get title from various possible fields
    const propertyTitle = listing.title || listing.propertyName || listing.name || listing.propertyTitle || listing.projectName || 'Untitled Property';
    


    return (
        <div 
            className={`overflow-hidden transition-all ${
                isSelected 
                    ? 'bg-[#EBFEFF] border-1 border-[#01A3FE]' 
                    : 'bg-white border border-gray-200'
            }`}
            style={{
                width: '343px',
                height: '446px',
                borderRadius: '14px',
                borderWidth: '1px',
                borderStyle: 'solid',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
            }}
        >
            {/* Image Section */}
            <div 
                className="relative bg-gray-200 group"
                style={{
                    width: '343px',
                    height: '140px',
                    paddingTop: '12px',
                    paddingRight: '16px',
                    paddingBottom: '12px',
                    paddingLeft: '16px',
                    gap: '10px'
                }}
            >
                {/* Selection Checkbox */}
                {showCheckboxes && onSelect && (
                    <div 
                        className="absolute top-3 left-3 z-20 cursor-pointer"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onSelect) onSelect();
                        }}
                    >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                            isSelected 
                                ? 'bg-[#10D1FC] border-2 border-[#10D1FC]' 
                                : 'bg-white border-2 border-gray-300 hover:border-[#10D1FC]'
                        }`}>
                            {isSelected && (
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                        </div>
                    </div>
                )}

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
                                    alt={listing.title}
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

                {/* Status Badge - Top Left - Make it clickable for superadmin */}
                {listing.status && (
                    role === 'superadmin' ? (
                        <Select
                            rightSection={<IoChevronDown size={12} className="text-white" />}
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
                                    padding: '4px 12px',
                                    fontSize: '12px',
                                    backgroundColor: listing.status === 'Published' ? '#22C55E' : listing.status === 'In Review' ? '#F59E0B' : '#6B7280',
                                    color: 'white',
                                    fontWeight: 600,
                                    minHeight: 'auto',
                                    height: 'auto',
                                    cursor: 'pointer',
                                    lineHeight: '1.2',
                                    width: '112px',
                                    minWidth: 'auto',
                                },
                                rightSection: {
                                    pointerEvents: 'none',
                                },
                                wrapper: {
                                    width: 'fit-content',
                                },
                            }}
                            classNames={{
                                input: 'cursor-pointer',
                            }}
                            style={{ position: 'absolute', bottom: '12px', left: '16px', zIndex: 10, width: 'fit-content' }}
                        />
                    ) : (
                        <div className={`absolute px-3 py-1 rounded-lg text-xs font-semibold ${getBadgeColors(listing.status)}`} style={{ bottom: '12px', left: '16px' }}>
                            {listing.status}
                        </div>
                    )
                )}

                {/* Property Type Badge - bottom Right */}
                <div className="absolute px-3 py-1 rounded-lg text-xs font-semibold bg-white text-gray-700 flex items-center gap-1.5" style={{ bottom: '12px', right: '16px' }}>
                    <Building2 className="w-3.5 h-3.5" />
                    {getPropertyTypeBadge()}
                </div>

                {/* Image Navigation Arrows */}
                {hasMultipleImages && (
                    <>
                        <button 
                            onClick={handlePreviousImage}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-md z-10 transition-all opacity-0 group-hover:opacity-100"
                        >
                            <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button 
                            onClick={handleNextImage}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-md z-10 transition-all opacity-0 group-hover:opacity-100"
                        >
                            <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                        {/* Image Indicator Dots - Show on hover */}
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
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
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Content Section */}
            <div className="p-4 flex flex-col overflow-hidden" style={{ height: 'calc(446px - 140px)' }}>
                {/* Price and Stay Type */}
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <div className="text-[16px] font-bold text-gray-900">
                        {formattedPrice}
                    </div>
                    {firstStayType ? (
                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStayTypeBadgeColor(firstStayType)} text-white`}>
                            {getStayTypeBadgeText(firstStayType)}
                        </div>
                    ) : (
                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getBadgeColors(getPriceBadge(listing))}`}>
                            {getPriceBadge(listing)}
                        </div>
                    )}
                    {remainingStayTypes.length > 0 && (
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

                {/* Title */}
                <h3 
                    className="text-[16px] truncate flex-1 min-w-0 font-bold text-gray-900 mb-2 line-clamp-2 overflow-hidden text-ellipsis break-words"
                    style={{
                       
                        minHeight: '24px',
                       
                    }}
                    title={propertyTitle}
                >
                    {propertyTitle}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-gray-600 mb-4">
                    <MdOutlinePinDrop className="w-4 h-4 text-[#F59E0B]" />
                    <span className="text-[12px] line-clamp-1">{listing.location || 'Location not specified'}</span>
                </div>

                {/* Property Specs */}
                <div className="flex items-center gap-4 mb-2 pb-2 border-b border-[#F1F5F9]">
                    {beds > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Bed className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-sm font-bold text-gray-700">{beds}</span>
                        </div>
                    )}
                    {baths > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Bath className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-sm font-bold text-gray-700">{baths}</span>
                        </div>
                    )}
                    {area > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Square className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-sm font-bold  text-gray-700">{area}</span>
                        </div>
                    )}
                    {floor > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Building2 className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-sm font-bold  text-gray-700">
                                {floor}{floor === 1 ? 'st' : floor === 2 ? 'nd' : floor === 3 ? 'rd' : 'th'} 
                            </span>
                        </div>
                    )}
                    {parking > 0 && (
                        <div className="flex items-center gap-1.5 min-w-0 max-w-[60px]">
                            <Car className="w-[20px] h-[20px] text-gray-400 flex-shrink-0" />
                            <span className="text-sm font-bold text-gray-700 truncate overflow-hidden text-ellipsis whitespace-nowrap">{parking}</span>
                        </div>
                    )}
                </div>

                {/* Engagement Metrics */}
                <div className="grid grid-cols-4 items-center gap-1 mb-4 pb-2  border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC] min-w-0">
                        <div className='rounded-full bg-[#EBFEFF] p-1 flex-shrink-0'>
                        <Rocket className="w-3 h-3 text-[#10D1FC]" />
                        </div>
                        <span className="text-[10px] font-semibold truncate min-w-0">
                            {typeof boostSpend === 'number' ? `$${boostSpend.toFixed(2)}` : `$${boostSpend || '0.00'}`}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC] min-w-0">
                        <div className='rounded-full bg-[#FFF1F2] p-1 flex-shrink-0'>        
                                <Heart className="w-3 h-3 text-pink-500" />           
                         </div>
                        <span className="text-[10px] font-semibold truncate min-w-0">{likes.toLocaleString()}</span> 
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC] min-w-0">
                        <div className='rounded-full bg-[#FFFBEB] p-1 flex-shrink-0'>
                        <HiOutlineEye className="w-3 h-3 text-yellow-500" />
                        </div>
                        <span className="text-[10px] font-semibold truncate min-w-0">{views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC] min-w-0">
                        <div className='rounded-full bg-[#EFEBFF] p-1 flex-shrink-0'>
                        <Phone className="w-3 h-3 text-blue-500" />
                        </div>
                        <span className="text-[10px] font-semibold truncate min-w-0">{calls.toLocaleString()}</span>
                    </div>
                </div>

                {/* Agent Section */}
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-3">
                        <img
                            src={agentAvatar}
                            alt={agentName}
                            className="w-[32px] h-[32px] rounded-full object-cover"
                            onError={(e) => {
                                e.target.src = "/images/Avatar.png";
                            }}
                        />
                        <div>
                        <div className="font-semibold text-[12px] text-gray-900">
                                {agentName ? agentName.charAt(0).toUpperCase() + agentName.slice(1).toLowerCase() : agentName}
                            </div>
                            <div className="text-[10px] text-[#475569]">{agentRole}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {agentPhone && (
                            <a 
                                href={`tel:${agentPhone}`}
                                className="w-[24px] h-[24px] bg-[#EBFEFF] hover:bg-[#D9F3FF] text-[#10D1FC] rounded-full flex items-center justify-center transition-all"
                                title={agentPhone}
                            >
                                <PiPhoneBold className="w-4 h-4 " />
                            </a>
                        )}
                        {agentWhatsapp && (
                            <a 
                                href={`https://wa.me/${formatPhoneForWhatsApp(agentWhatsapp)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-[24px] h-[24px] bg-[#E9FFE9] hover:bg-[#D9FFD9] text-[#25D366] rounded-full flex items-center justify-center transition-all"
                                title={agentWhatsapp}
                            >
                                <BsWhatsapp className="w-4 h-4" />
                            </a>
                        )}
                        {agentEmail && (
                            <a 
                                href={`mailto:${agentEmail}`}
                                className="w-[24px] h-[24px] bg-[#FFF4E5] hover:bg-[#FFEBCD] text-[#FF9500] rounded-full flex items-center justify-center transition-all"
                                title={agentEmail}
                            >
                                <MdOutlineMail className="w-4 h-4" />
                            </a>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                    {/* Boost Button */}
                    <button className="bg-[#10D1FC] hover:bg-[#0EBDE5] text-white rounded-full px-4 py-2 font-semibold text-sm flex items-center justify-center gap-2 transition-all">
                        <Rocket className="w-4 h-4" />
                        <span className="text-[12px] font-semibold">Boost Listing</span>
                    </button>

    {/* Vertical Separator */}
    <div className="h-6 w-px bg-[#F1F5F9]"></div>

    {/* View/Eye Button */}
    <Tooltip label="Coming Soon" withArrow>     
        <button 
        onClick={handleViewListing}
        className="w-8 h-8 bg-white   text-[#64748B] hover:bg-gray-50  rounded-full flex items-center justify-center transition-all"
    >
        <HiOutlineEye className="w-5 h-5" />
    </button>
    </Tooltip>

    {/* Edit Button */}
    <button 
        onClick={handleEdit}
        className="w-8 h-8 bg-white  hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
    >
        <RiEdit2Line className="w-5 h-5" />
    </button>

    {/* Share Button */}
    <button 
        onClick={handleShare}
        className="w-8 h-8 bg-white  hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
    >
        <Share2 className="w-5 h-5" />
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
        isProject={false}
        projectPresentation="whole"
        target={
            <button 
                onClick={() => setMoreOptionsOpened(!moreOptionsOpened)}
                className="w-8 h-8 bg-[#F1F5F9] hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
            >
                <HiOutlineDotsHorizontal className="w-5 h-5" />
            </button>
        }
    />
</div>
            </div>
        </div>
    );
};

export default ListingSplitViewCard;

