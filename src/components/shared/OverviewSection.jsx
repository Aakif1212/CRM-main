import React, { useState, useRef, useEffect } from "react";
import { Carousel } from "@mantine/carousel";
import { IconPencil } from "@tabler/icons-react";
import "@mantine/carousel/styles.css";
import AmenitiesComponent from "./AmenitiesComponent";

const OverviewSection = ({
    title,
    showAmenities = false,
    showfeatures = false,
    amenities = [],
    images = [], // Default to empty array
    numberOfRooms,
    numberOfBathrooms,
    propertySize,
    floorNumber,
    yearOfConstruction,
    setActiveStep
}) => {
    console.log(images, "images here");

    // State for active image index
    const [activeIndex, setActiveIndex] = useState(0);
    const [embla, setEmbla] = useState(null);

    // Placeholder image if no images are available
    const placeholderImage = "/path/to/placeholder-image.jpg"; // Replace with an actual placeholder image URL

    // Ensure images is an array and has enough items
    const safeImages = Array.isArray(images) ? images : [];

    // Helper function to get URL from image (handles both string URLs and objects with url property)
    const getMediaUrl = (media) => {
        if (!media) return null;
        if (typeof media === 'string') return media;
        if (typeof media === 'object' && media.url) return media.url;
        return null;
    };

    // Helper function to detect if media is a video
    const isVideo = (media) => {
        const url = getMediaUrl(media);
        if (!url) return false;
        const lowerUrl = url.toLowerCase();
        return lowerUrl.endsWith('.mp4') || 
               lowerUrl.endsWith('.mov') || 
               lowerUrl.endsWith('.avi') ||
               lowerUrl.endsWith('.webm');
    };

    // Update carousel when activeIndex changes
    useEffect(() => {
        if (embla && activeIndex !== undefined) {
            embla.scrollTo(activeIndex);
        }
    }, [activeIndex, embla]);

    // Handle thumbnail click
    const handleThumbnailClick = (index) => {
        setActiveIndex(index);
    };

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mb-3">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                    <h3 className="text-[22px] font-bold text-[#1E293B]">{title}</h3>
                </div>
                <button
                    onClick={() => title === "Building" ? setActiveStep(5) : setActiveStep(2)}
                    type="button"
                    className="flex items-center gap-2 text-[#01A3FE]  transition-colors"
                >
                    <IconPencil size={18} />
                    <span className="text-sm font-medium">Edit</span>
                </button>
            </div>

            {/* Gallery + Carousel */}
            <div className="grid grid-cols-12 gap-4">
                {/* Left Gallery (Original design - now scrollable) */}
                <div className="col-span-3">
                    <div className="flex gap-2 h-[65vh] overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: '#CBD5E1 transparent' }}>
                        {/* Left column (2 images) */}
                        <div className="flex flex-col gap-1 w-1/2">
                            {safeImages.filter((_, index) => index % 2 === 0).map((image, idx) => {
                                const actualIndex = idx * 2;
                                const mediaUrl = getMediaUrl(image);
                                const mediaIsVideo = isVideo(image);
                                return (
                                    <div
                                        key={actualIndex}
                                        onClick={() => handleThumbnailClick(actualIndex)}
                                        className={`w-full rounded-lg overflow-hidden cursor-pointer transition-all duration-200 flex-shrink-0 bg-gray-100 flex items-center justify-center relative ${
                                            activeIndex === actualIndex
                                                ? 'ring-2 ring-[#10D1FC] ring-offset-2'
                                                : 'hover:opacity-80'
                                        }`}
                                        style={{ maxHeight: 'calc(32.5vh-4px)' }}
                                    >
                                        {mediaIsVideo ? (
                                            <>
                                                <video
                                                    src={mediaUrl || placeholderImage}
                                                    className="w-full h-auto max-h-full object-contain"
                                                    muted
                                                    onError={(e) => {
                                                        e.target.poster = "/icons/video-placeholder.svg";
                                                    }}
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                    <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M8 5v14l11-7z"/>
                                                        </svg>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <img
                                                src={mediaUrl || placeholderImage}
                                                alt={`Thumbnail ${actualIndex + 1}`}
                                                className="w-full h-auto max-h-full object-contain"
                                                onError={(e) => {
                                                    e.target.src = "/icons/image-placeholder.svg";
                                                }}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Right column (3 images) */}
                        <div className="flex flex-col gap-1 w-1/2">
                            {safeImages.filter((_, index) => index % 2 === 1).map((image, idx) => {
                                const actualIndex = idx * 2 + 1;
                                const mediaUrl = getMediaUrl(image);
                                const mediaIsVideo = isVideo(image);
                                return (
                                    <div
                                        key={actualIndex}
                                        onClick={() => handleThumbnailClick(actualIndex)}
                                        className={`w-full rounded-lg overflow-hidden cursor-pointer transition-all duration-200 flex-shrink-0 bg-gray-100 flex items-center justify-center relative ${
                                            activeIndex === actualIndex
                                                ? 'ring-2 ring-[#10D1FC] ring-offset-2'
                                                : 'hover:opacity-80'
                                        }`}
                                        style={{ maxHeight: 'calc(21.67vh-5.33px)' }}
                                    >
                                        {mediaIsVideo ? (
                                            <>
                                                <video
                                                    src={mediaUrl || placeholderImage}
                                                    className="w-full h-auto max-h-full object-contain"
                                                    muted
                                                    onError={(e) => {
                                                        e.target.poster = "/icons/video-placeholder.svg";
                                                    }}
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                    <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M8 5v14l11-7z"/>
                                                        </svg>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <img
                                                src={mediaUrl || placeholderImage}
                                                alt={`Thumbnail ${actualIndex + 1}`}
                                                className="w-full h-auto max-h-full object-contain"
                                                onError={(e) => {
                                                    e.target.src = "/icons/image-placeholder.svg";
                                                }}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Carousel */}
                <div className="col-span-9">
                    <Carousel
                        getEmblaApi={setEmbla}
                        withIndicators
                        height={"65vh"}
                        slideSize="100%"
                        loop
                        align="start"
                        slidesToScroll={1}
                        initialSlide={activeIndex}
                        onSlideChange={(index) => setActiveIndex(index)}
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
                        {safeImages.length > 0 ? (
                            safeImages.map((image, index) => {
                                const mediaUrl = getMediaUrl(image);
                                const mediaIsVideo = isVideo(image);
                                return (
                                    <Carousel.Slide key={index}>
                                        <div className="relative h-full rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
                                            {mediaIsVideo ? (
                                                <video
                                                    src={mediaUrl}
                                                    controls
                                                    className="w-full h-auto max-h-full object-contain"
                                                    onError={(e) => {
                                                        e.target.poster = "/icons/video-placeholder.svg";
                                                    }}
                                                />
                                            ) : (
                                                <img
                                                    src={mediaUrl}
                                                    alt={`Property ${index + 1}`}
                                                    className="w-full h-auto max-h-full object-contain"
                                                    onError={(e) => {
                                                        e.target.src = "/icons/image-placeholder.svg";
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </Carousel.Slide>
                                );
                            })
                        ) : (
                            <Carousel.Slide>
                                <div className="relative h-full rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
                                    <img
                                        src={placeholderImage}
                                        alt="Placeholder"
                                        className="w-full h-auto max-h-full object-contain"
                                        onError={(e) => {
                                            e.target.src = "/icons/image-placeholder.svg";
                                        }}
                                    />
                                </div>
                            </Carousel.Slide>
                        )}
                    </Carousel>
                </div>
            </div>

            {/* Property Stats */}
            {showAmenities && (
                <AmenitiesComponent
                    amenities={amenities}
                    className="border-t border-[#CBD5E1] mt-2"
                />
            )}
            {showfeatures && (
                <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-1 bg-[#F1F5F9] px-5 py-1.5 rounded-full">
                        <img
                            src="/icons/bed-icon.svg"
                            className="w-[15px] h-[11px] object-cover"
                            alt=""
                        />
                        <span className="text-sm font-medium text-gray-600">
                            {numberOfRooms || 0} Bed
                        </span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#F1F5F9] px-5 py-1.5 rounded-full">
                        <img
                            src="/icons/bath-icon.svg"
                            className="w-[15px] h-[11px] object-cover"
                            alt=""
                        />
                        <span className="text-sm font-medium text-gray-600">
                            {numberOfBathrooms || 0} Bath
                        </span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#F1F5F9] px-5 py-1.5 rounded-full">
                        <img
                            src="/icons/area-icon.svg"
                            className="w-[15px] h-[11px] object-cover"
                            alt=""
                        />
                        <span className="text-sm font-medium text-gray-600">
                            {propertySize || "N/A"}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#F1F5F9] px-5 py-1.5 rounded-full">
                        <img
                            src="/icons/floor-icon.svg"
                            className="w-[12px] h-[13px] object-cover"
                            alt=""
                        />
                        <span className="text-sm font-medium text-gray-600">
                            Floor {floorNumber || "N/A"}
                        </span>
                    </div>
                    {yearOfConstruction && (
                    <div className="flex items-center gap-1 bg-[#F1F5F9] px-5 py-1.5 rounded-full">
                        <img
                            src="/icons/construction-icon.svg"
                            className="w-[14px] h-[14px] object-cover"
                            alt=""
                        />
                            <span className="text-sm font-medium text-gray-600">
                                {yearOfConstruction}
                            </span>
                    </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default OverviewSection;