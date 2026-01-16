import { useState, useEffect, useRef, useMemo } from "react";
import Map, { Marker } from 'react-map-gl/mapbox';
import appConfig from '../../../appConfig';
import ToggleButton from './ToggleButton';
import { PropertyTypeBadge, StatusBadge, DeveloperBadge } from './Badges';
import { Checkbox } from "@mantine/core";

const ImageSection = ({ 
    listing, 
    showMap, 
    setShowMap, 
    isSelected, 
    onSelect, 
    showCheckboxes,
    isUnit = false,
    unit = null
}) => {
    const mapRef = useRef(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const videoRefs = useRef({});

    // Show all images with carousel for listings, projects, and units
    const isProject = listing.listingType === 'project' || listing.developer;
    
    // Helper function to sort images so cover image (isCover: true) comes first
    const sortImagesByCover = (imageArray) => {
        if (!imageArray || imageArray.length === 0) return imageArray;
        // Create a new array and sort it
        const sorted = [...imageArray].sort((a, b) => {
            // Check if image is an object with isCover property
            const aIsCover = a && typeof a === 'object' && a !== null && (a.isCover === true || a.isCover === 'true');
            const bIsCover = b && typeof b === 'object' && b !== null && (b.isCover === true || b.isCover === 'true');
            // Cover images come first (return -1 means a comes before b)
            if (aIsCover && !bIsCover) return -1;
            if (!aIsCover && bIsCover) return 1;
            return 0;
        });
        return sorted;
    };
    
    // Helper function to sort unit images: sketch images first, then cover image, then others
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

    // Extract and sort unit images - keep original structure
    const unitImages = useMemo(() => {
        if (!isUnit || !unit) return [];
        if (unit.images && Array.isArray(unit.images)) {
            // Return images as-is (keep both strings and objects)
            return unit.images;
        } else if (unit.sketchUrl) {
            return [unit.sketchUrl];
        } else if (unit.image) {
            return [unit.image];
        }
        return [];
    }, [isUnit, unit]);
    
    // Sort images to ensure cover image (isCover: true) comes first
    const listingImages = useMemo(() => {
        let imgs = listing.images && listing.images.length > 0 
            ? listing.images 
            : (listing.image ? [listing.image] : []);
        
        // Sort listing images to put cover first
        imgs = sortImagesByCover(imgs);
        
        // Show all images for both listings and projects (carousel enabled for all)
        return imgs;
    }, [listing.images, listing.image]);
    
    // Sort unit images: sketch first, then cover, then others
    const sortedUnitImages = useMemo(() => {
        if (isUnit && unitImages.length > 0) {
            return sortUnitImages(unitImages);
        }
        return unitImages;
    }, [unitImages, isUnit]);
    
    // Use unit images if available and we're displaying a unit, otherwise use listing images
    const images = useMemo(() => {
        return isUnit && sortedUnitImages.length > 0 ? sortedUnitImages : listingImages;
    }, [isUnit, sortedUnitImages, listingImages]);
    // Show carousel for all types (listings, projects, units) when there are multiple images
    const hasMultipleImages = images.length > 1;
    // Extract URL from image (handle both string and object formats)
    const getImageUrl = (img) => {
        if (!img) return "/placeholder.svg";
        return typeof img === 'string' ? img : (img?.url || img || "/placeholder.svg");
    };
    const currentImage = hasMultipleImages ? getImageUrl(images[currentImageIndex]) : getImageUrl(images[0]);

    const handlePreviousImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNextImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    // Reset image index when listing, unit, or images change
    useEffect(() => {
        setCurrentImageIndex(0);
    }, [listing.id, unit?.id, unit?.unitId, unit?.unitNumber, images.length]);

    // Preload all images for instant switching
    useEffect(() => {
        if (images.length > 0) {
            images.forEach((img) => {
                const imageUrl = getImageUrl(img);
                if (imageUrl && !imageUrl.toLowerCase().endsWith(".mp4")) {
                    const preloadImg = new Image();
                    preloadImg.src = imageUrl;
                }
            });
        }
    }, [images]);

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

    const handleCheckboxClick = (e) => {
        e.stopPropagation(); // Prevent card click event
        if (onSelect) {
            onSelect();
        }
    };

    return (
        <div className="relative w-[280px] min-h-[264px] max-h-[264px] flex-shrink-0">
            {(showCheckboxes || isSelected) && onSelect && (
                <div 
                    className="absolute top-3 left-3 z-20 cursor-pointer"
                    onClick={handleCheckboxClick}
                >
                    <Checkbox
                        color="#5DE8FF"
                        checked={isSelected || false}
                        onChange={handleCheckboxClick}
                        className="pointer-events-none"
                        size="sm"
                        styles={{
                            input: {
                                borderRadius: '50%',
                                cursor: 'pointer',
                            },
                        }}
                    />
                </div>
            )}
            {showMap ? (
                <Map
                    ref={mapRef}
                    mapboxAccessToken={appConfig.mapbox.token}
                    initialViewState={{
                        longitude: listing.longitude,
                        latitude: listing.latitude,
                        zoom: 14,
                    }}
                    mapStyle='mapbox://styles/mapbox/streets-v12'
                    style={{
                        width: '100%',
                        height: '100%',
                    }}
                    scrollZoom={false}
                    doubleClickZoom={false}
                    dragRotate={false}
                    touchZoomRotate={false}
                    boxZoom={false}
                >
                    <Marker
                        longitude={listing.longitude}
                        latitude={listing.latitude}
                        anchor="bottom"
                    >
                        <svg
                            className="w-12 h-12"
                            viewBox="0 0 24 24"
                            fill="none"
                        >
                            <path
                                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                                fill="#EF4444"
                                stroke="#FFFFFF"
                                strokeWidth="1.5"
                            />
                            <circle cx="12" cy="9" r="2.5" fill="#FFFFFF" />
                        </svg>
                    </Marker>
                </Map>
            ) : (
                <div
                    className="relative w-full h-full group"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    {/* Render all images/videos for instant switching */}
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
                                        src={imageUrl || "/placeholder.svg"}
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
                                        src={imageUrl || "/placeholder.svg"}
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
                        <img
                            src="/placeholder.svg"
                            alt={listing.title}
                            className="w-full h-full object-cover"
                        />
                    )}
                    
                    {/* Navigation Arrows - Show on hover for all types with multiple images */}
                    {hasMultipleImages && (
                        <>
                            <button 
                                onClick={handlePreviousImage}
                                className={`absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-md z-10 transition-all ${
                                    isHovered ? 'opacity-100' : 'opacity-0'
                                }`}
                            >
                                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <button 
                                onClick={handleNextImage}
                                className={`absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-md z-10 transition-all ${
                                    isHovered ? 'opacity-100' : 'opacity-0'
                                }`}
                            >
                                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                            {/* Image Indicator Dots - Show on hover */}
                            <div className={`absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 transition-opacity ${
                                isHovered ? 'opacity-100' : 'opacity-0'
                            }`}>
                                {images.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setCurrentImageIndex(index);
                                        }}
                                        className={`w-2 h-2 rounded-full transition-all ${
                                            index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                                        }`}
                                        aria-label={`Go to image ${index + 1}`}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}

            <PropertyTypeBadge 
                listingType={isUnit && unit ? (unit.listingType || listing.listingType) : listing.listingType}
                propertyCategory={isUnit && unit ? (unit.propertyCategory || listing.propertyCategory) : listing.propertyCategory}
                propertyType={isUnit && unit ? (unit.propertyType || listing.propertyType) : listing.propertyType}
                unitType={isUnit && unit ? (unit.unitType || listing.unitType) : listing.unitType}
                type={isUnit && unit ? (unit.type || 'unit') : listing.type}
                unitId={isUnit && unit ? (unit.unitId || unit.id || listing.unitId) : listing.unitId}
            />
            <StatusBadge status={listing.status} />
            <DeveloperBadge developer={listing.developer} />
            {/* Hide ToggleButton when selection mode is active */}
            {!showCheckboxes && (
            <ToggleButton showMap={showMap} onToggle={() => setShowMap(!showMap)} />
            )}
        </div>
    );
};

export default ImageSection;

