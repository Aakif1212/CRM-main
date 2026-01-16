import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MdBalcony, MdOutlineMail, MdOutlinePinDrop } from "react-icons/md";
import { HiOutlineEye, HiOutlineDotsHorizontal } from "react-icons/hi";
import { PiPhoneBold } from "react-icons/pi";
import { BsWhatsapp } from "react-icons/bs";
import { RiEdit2Line } from "react-icons/ri";
import { Select, Tooltip     } from '@mantine/core';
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
    Share2
} from "lucide-react";

const UnitSplitViewCard = ({ 
    listing, 
    unit,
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

    // Get property type badge text
    const getPropertyTypeBadge = () => {
        if (unit?.unitType) return unit.unitType;
        if (listing?.propertyType) return listing.propertyType;
        return 'Unit';
    };

    // Format phone for WhatsApp
    const formatPhoneForWhatsApp = (phone) => {
        if (!phone) return '';
        return phone.replace(/[^\d+]/g, '');
    };

    // Extract unit images - prefer unit images, fallback to project/listing images
    const extractUnitImages = (unitData) => {
        if (!unitData) return [];
        // Check for unit-specific images
        if (unitData.images && Array.isArray(unitData.images) && unitData.images.length > 0) {
            return unitData.images;
        }
        if (unitData.image) {
            return [unitData.image];
        }
        // Check propertyViews for windowViewImages
        if (unitData.propertyViews?.windowViewImages && Array.isArray(unitData.propertyViews.windowViewImages)) {
            return unitData.propertyViews.windowViewImages;
        }
        return [];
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

    // Helper function to sort images: sketch images first, then cover image, then others
    const sortUnitImages = (imageArray) => {
        if (!imageArray || imageArray.length === 0) return imageArray;
        
        // Separate sketch images (strings) from regular images (objects)
        const sketchImages = imageArray.filter(img => typeof img === 'string');
        const regularImages = imageArray.filter(img => typeof img === 'object' && img !== null);
        
        // Sort regular images so cover image (isCover: true) comes first
        const sortedRegularImages = [...regularImages].sort((a, b) => {
            const aIsCover = a && (a.isCover === true || a.isCover === 'true');
            const bIsCover = b && (b.isCover === true || b.isCover === 'true');
            // Cover images come first
            if (aIsCover && !bIsCover) return -1;
            if (!aIsCover && bIsCover) return 1;
            return 0;
        });
        
        // Return: sketch images first, then sorted regular images
        return [...sketchImages, ...sortedRegularImages];
    };

    // Sort images to put sketch first, then cover - use useMemo to ensure stable sorting
    const images = useMemo(() => {
        const unitImages = extractUnitImages(unit);
        let listingImages = listing?.images && listing.images.length > 0 
            ? listing.images 
            : (listing?.image ? [listing.image] : []);
        
        // Sort listing images to put cover first (for fallback)
        listingImages = sortImagesByCover(listingImages);
        
        let imgs = unitImages.length > 0 ? unitImages : listingImages;
        
        // Sort unit images: sketch first, then cover, then others
        if (unitImages.length > 0) {
            imgs = sortUnitImages(imgs);
        }
        
        return imgs;
    }, [unit, listing?.images, listing?.image]);
    
    const hasMultipleImages = images.length > 1;
    // Extract URL from image (handle both string and object formats)
    const getImageUrl = (img) => typeof img === 'string' ? img : (img?.url || img);
    const currentImage = hasMultipleImages ? getImageUrl(images[currentImageIndex]) : getImageUrl(images[0]) || null;

    useEffect(() => {
        setCurrentImageIndex(0);
    }, [unit?.id, listing?.id, images.length]);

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
            onMoreOptions('select', listing, unit);
        }
        setMoreOptionsOpened(false);
    };

    const handleShare = async () => {
        try {
            // For units, use unit ID if available, otherwise use listing ID
            let listingId = null;
            if (unit) {
                listingId = unit.id || unit.unitId;
            } else if (listing) {
                listingId = listing.id;
            }
            
            if (!listingId) {
                console.error('Cannot share: No valid ID found', listing, unit);
                setMoreOptionsOpened(false);
                return;
            }
            
            // Units use /listing/ route (they're treated as listings)
            const shareUrl = `${window.location.origin}/listing/${listingId}`;
            
            await navigator.clipboard.writeText(shareUrl);
            console.log('Link copied to clipboard:', shareUrl);
            
            // Show success notification
            notifications.show({
                title: 'Link Copied',
                message: 'Unit link has been copied to clipboard',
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
            onMoreOptions('delete', listing, unit);
        }
        setMoreOptionsOpened(false);
    };

    const handleEdit = () => {
        if (onEdit) {
            onEdit(listing, unit);
        } else {
            const unitId = unit?.id || unit?.unitId;
            const projectId = listing?.id || listing?.projectId;
            const actualRole = user?.role || role;

            if (actualRole === 'superadmin') {
                const userId = listing?.userId || listing?.owner?.id;
                if (userId && projectId) {
                    navigate(`/superadmin/users/${userId}/upload-project?id=${projectId}&unitId=${unitId}&mode=edit`);
                } else if (projectId) {
                    navigate(`/superadmin/edit-project?id=${projectId}&unitId=${unitId}&mode=edit`);
                }
            } else {
                if (actualRole === 'developer' || actualRole === 'marketer') {
                    const routePrefix = actualRole === 'developer' ? 'developer' : 'marketer';
                    if (projectId) {
                        navigate(`/${routePrefix}/upload-project?id=${projectId}&unitId=${unitId}&mode=edit`);
                    }
                } else if (actualRole === 'agent') {
                    if (projectId) {
                        navigate(`/agent/add-project?id=${projectId}&unitId=${unitId}&mode=edit`);
                    }
                }
            }
        }
    };

    const handleViewUnit = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Show coming soon tooltip instead of navigating
        // The tooltip will be handled by the Tooltip component wrapper
    };  

    // Extract price and currency from unit
    const unitPrice = unit?.unitPrice || listing?.price || 0;
    const price = typeof unitPrice === 'string' 
        ? parseFloat(unitPrice.replace(/[^0-9.]/g, '')) 
        : (typeof unitPrice === 'number' ? unitPrice : 0);
    const currency = unit?.currency 
        ? (typeof unit.currency === 'string' ? extractCurrency(unit.currency) : '$')
        : (listing?.currency 
            ? (typeof listing.currency === 'string' ? extractCurrency(listing.currency) : '$')
            : extractCurrency(String(unitPrice || '')));
    const formattedPrice = formatPrice(price, currency);

    // Get specs from unit
    const beds = unit?.bedrooms || 0;
    const baths = unit?.bathrooms || 0;
    const area = unit?.unitSize 
        ? (typeof unit.unitSize === 'string' 
            ? parseFloat(unit.unitSize.replace(/[^0-9.]/g, '')) 
            : parseFloat(unit.unitSize))
        : 0;
    // Floor number - check unit first, then listing, handle 0 as ground floor
    const floor = (unit?.floorNumber !== undefined && unit?.floorNumber !== null) 
        ? Number(unit.floorNumber)
        : (listing?.floorNumber !== undefined && listing?.floorNumber !== null 
            ? Number(listing.floorNumber)
            : null);
    // Parking - show quantity if hasParking is true
    const hasParking = unit?.hasParking || unit?.features?.includes('Parking') || false;
    const parkingQuantity = unit?.parkingQuantity !== undefined && unit?.parkingQuantity !== null 
        ? unit.parkingQuantity 
        : (hasParking ? 1 : 0);
    const parking = hasParking ? parkingQuantity : null;

    // Get metrics from unit or listing
    const metrics = unit?.metrics || listing?.metrics || {};
    const boostSpend = metrics.boostSpend || 0;
    const likes = metrics.likes || unit?.likes || 0;
    const views = metrics.views || unit?.views || 0;
    const calls = metrics.calls || unit?.calls || 0;

    // Get agent/owner/developer info
    const agent = listing?.owner || listing?.creator || unit?.owner || {};
    const agentName = agent.fullName || agent.name || 'Contact Person';
    const agentRole = agent.role === 'agent' ? 'Agent' : 
                     agent.role === 'developer' ? 'Developer' : 
                     agent.role === 'owner' || agent.role === 'private-owner' ? 'Owner' : 
                     agent.role === 'marketer' ? 'Marketer' :
                     agent.role || 'Contact';
    const agentAvatar = agent.avatar || agent.profileImage || "/images/Avatar.png";
    const agentPhone = agent.phoneNumber || agent.phone || listing?.contactNumber || unit?.contactNumber;
    const agentWhatsapp = agent.whatsapp || listing?.whatsappNumber || unit?.whatsappNumber;
    const agentEmail = agent.email || listing?.email || unit?.email;

    // Get developer name for badge
    const developerName = listing?.developer || listing?.developerName || unit?.developer || unit?.developerName || null;
    const truncatedDeveloperName = developerName && developerName.length > 15 
        ? developerName.substring(0, 15) + '...' 
        : developerName;

    // Get project name with proper fallback chain - prioritize unit.projectName
    const getProjectName = () => {
        // First check unit object directly
        if (unit?.projectName) return unit.projectName;
        // Then check listing object
        if (listing?.projectName) return listing.projectName;
        // Then check other listing fields (but NOT buildingName)
        if (listing?.title && listing.title !== unit?.buildingName) return listing.title;
        if (listing?.propertyName) return listing.propertyName;
        if (listing?.name) return listing.name;
        // Final fallback
        return 'Project';
    };
    
    const projectName = getProjectName();
    const unitNumber = unit?.unitNumber || 'N/A';
    const buildingName = unit?.buildingName || 'Building';
    // Build unit title: "projectName-unitNumber-buildingName" (same format as UnitCard)
    const unitTitle = `${projectName}-${unitNumber}-${buildingName}`;

    // Get location from unit or listing
    const location = unit?.streetAddress 
        ? `${unit.streetAddress}${unit.neighborhood ? `, ${unit.neighborhood}` : ''}${unit.city ? `, ${unit.city}` : ''}${unit.country ? `, ${unit.country}` : ''}`
        : (listing?.location || `${unit?.city || ''}${unit?.city && unit?.country ? ', ' : ''}${unit?.country || ''}` || 'Location not specified');

    // Get status from unit or listing
    const status = unit?.status || unit?.availabilityStatus || listing?.status || 'Published';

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
                                    alt={unitTitle}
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
                        className="absolute px-3 py-1 rounded-lg text-xs font-semibold bg-white text-gray-700"
                        style={{ top: '12px', right: '16px', maxWidth: '150px' }}
                        title={developerName}
                    >
                        <span className="truncate block">By {truncatedDeveloperName}</span>
                    </div>
                )}

                {/* Status Badge - Bottom Left - Make it clickable for superadmin */}
                {status && (
                    role === 'superadmin' ? (
                        <Select
                            rightSection={<IoChevronDown size={12} className="text-white" />}
                            data={[
                                { value: 'Published', label: 'Published' },
                                { value: 'In Review', label: 'In Review' },
                                { value: 'Draft', label: 'Draft' },
                            ]}
                            value={status}
                            onChange={(value) => {
                                const currentStatus = String(status || '').trim();
                                const newStatus = String(value || '').trim();
                                if (onStatusChange && newStatus && currentStatus !== newStatus) {
                                    const unitId = unit?.id || unit?.unitId;
                                    onStatusChange(unitId || listing?.id, value);
                                }
                            }}
                            styles={{
                                input: {
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '4px 12px',
                                    fontSize: '12px',
                                    backgroundColor: status === 'Published' ? '#22C55E' : status === 'In Review' ? '#F59E0B' : '#6B7280',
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
                        <div className={`absolute px-3 py-1 rounded-lg text-xs font-semibold ${getBadgeColors(status)}`} style={{ bottom: '12px', left: '16px' }}>
                            {status}
                        </div>
                    )
                )}

                {/* Property Type Badge - Bottom Right */}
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
                        {/* Image Indicator Dots */}
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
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
                <div className="flex items-center gap-3 mb-2">
                    <div className="text-[16px] font-bold text-gray-900">
                        {formattedPrice}
                    </div>
                    <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getBadgeColors(getPriceBadge(listing || unit))}`}>
                        {getPriceBadge(listing || unit)}
                    </div>
                </div>

                {/* Title */}
                <h3 
                    className="text-[16px] font-bold text-gray-900 mb-2 truncate"
                    style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%'
                    }}
                    title={unitTitle}
                >
                    {unitTitle}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-gray-600 mb-2">
                    <MdOutlinePinDrop className="w-4 h-4 text-[#F59E0B]" />
                    <span className="text-[12px] line-clamp-1">{location}</span>
                </div>

                {/* Badges - Floor and Balcony */}
              

                {/* Property Specs */}
                <div className="flex items-center gap-6 mb-2 pb-2 border-b border-[#F1F5F9]">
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
                            <span className="text-sm font-bold text-gray-700">{area}</span>
                        </div>
                    )}
                    {(floor !== null && floor !== undefined && !isNaN(Number(floor))) && (() => {
                        const floorNum = Number(floor);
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
                            <div className="flex items-center gap-1.5">
                                <Building2 className="w-[20px] h-[20px] text-gray-400" />
                                <span className="text-sm font-bold text-gray-700">{floorText}</span>
                            </div>
                        );
                    })()}
                    {parking !== null && parking !== undefined && (
                        <div className="flex items-center gap-1.5">
                            <Car className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-sm font-bold text-gray-700">1</span>
                        </div>
                    )}
                    {unit?.features && Array.isArray(unit.features) && unit.features.includes('Balcony') && (
                        <div className="flex items-center gap-1.5">
                            <MdBalcony className="w-[20px] h-[20px] text-gray-400" />
                            <span className="text-[14px] font-semibold text-gray-700">Balcony</span>
                        </div>
                    )}
                </div>

                {/* Engagement Metrics */}
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC]">
                        <div className='rounded-full bg-[#EBFEFF] p-1'>
                            <Rocket className="w-3 h-3 text-[#10D1FC]" />
                        </div>
                        <span className="text-[10px] font-semibold">
                            {typeof boostSpend === 'number' ? `$${boostSpend.toFixed(2)}` : `$${boostSpend || '0.00'}`}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC]">
                        <div className='rounded-full bg-[#FFF1F2] p-1'>        
                            <Heart className="w-3 h-3 text-pink-500" />           
                        </div>
                        <span className="text-[10px] font-semibold">{likes.toLocaleString()}</span> 
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC]">
                        <div className='rounded-full bg-[#FFFBEB] p-1'>
                            <HiOutlineEye className="w-3 h-3 text-yellow-500" />
                        </div>
                        <span className="text-[10px] font-semibold">{views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC]">
                        <div className='rounded-full bg-[#EFEBFF] p-1'>
                            <Phone className="w-3 h-3 text-blue-500" />
                        </div>
                        <span className="text-[10px] font-semibold">{calls.toLocaleString()}</span>
                    </div>
                </div>

                {/* Agent/Developer Section */}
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
                                <PiPhoneBold className="w-4 h-4" />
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
        onClick={handleViewUnit}
        className="w-8 h-8 bg-white   text-[#64748B] hover:bg-gray-50  rounded-full flex items-center justify-center transition-all"
    >
        <HiOutlineEye className="w-5 h-5" />
    </button>
    </Tooltip>

                    {/* Edit Button */}
                    <button 
                        onClick={handleEdit}
                        className="w-8 h-8 bg-white hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
                    >
                        <RiEdit2Line className="w-5 h-5" />
                    </button>

                    {/* Share Button */}
                    <button 
                        onClick={handleShare}
                        className="w-8 h-8 bg-white hover:bg-gray-50 text-[#64748B] rounded-full flex items-center justify-center transition-all"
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
                        unit={unit}
                        role={role}
                        isProject={false}
                        isUnit={true}
                        projectPresentation="individual"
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

export default UnitSplitViewCard;

