import React, { useState } from "react";
import { Carousel } from "@mantine/carousel";
import "@mantine/carousel/styles.css";
import { IconPencil } from "@tabler/icons-react";

const WindowView = ({ views = [], setActiveStep }) => {
    const [activeView, setActiveView] = useState(views[0] || {});

    // Placeholder image for views with no images
    const placeholderImage = "https://via.placeholder.com/1200x800";

    // Helper function to get URL from media (handles both string URLs and objects with url property)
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

    // Ensure 3 slots in the grid, filling with placeholders if needed
    const displayViews = views.slice(0, 4);
    const gridViews = [...displayViews, ...Array(4 - displayViews.length).fill({})].slice(0, 4);

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                    <h3 className="text-[22px] font-bold text-[#1E293B]">Windows View & Air Direction</h3>
                </div>

                <button
                    onClick={() => setActiveStep(3)}
                    type="button"
                    className="flex items-center gap-2 text-[#01A3FE]  transition-colors"
                >
                    <IconPencil size={18} />
                    <span className="text-sm font-medium">Edit</span>
                </button>
            </div>

            {/* Main Carousel Section */}
            <div className="relative">
                <Carousel
                    withIndicators
                    loop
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
                    {(activeView.windowViewImages || [placeholderImage]).map((image, index) => {
                        const mediaUrl = getMediaUrl(image);
                        const mediaIsVideo = isVideo(image);
                        return (
                            <Carousel.Slide key={index}>
                                <div className="relative h-[300px] rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
                                    {mediaIsVideo ? (
                                        <video
                                            src={mediaUrl || placeholderImage}
                                            controls
                                            className="w-full h-auto max-h-full object-contain"
                                            onError={(e) => {
                                                e.target.poster = "/icons/video-placeholder.svg";
                                            }}
                                        />
                                    ) : (
                                        <img
                                            src={mediaUrl || placeholderImage}
                                            alt={`${activeView.directions?.[0] || 'N/A'} view ${index + 1}`}
                                            className="w-full h-auto max-h-full object-contain"
                                            onError={(e) => {
                                                e.target.src = "/icons/image-placeholder.svg";
                                            }}
                                        />
                                    )}
                                </div>
                            </Carousel.Slide>
                        );
                    })}
                </Carousel>

                {/* Direction Badge */}
                <div className="absolute top-4 left-4 text-[14px] bg-[#CCFAFF] text-[#01A3FE] px-4 py-1 rounded-[11px] font-medium">
                    {activeView.directions?.[0] || 'N/A'}
                </div>

                <div className="absolute top-4 right-4 flex flex-wrap gap-2 max-w-[50%] justify-end">
                    {(activeView.viewTypes || []).slice(0, 5).map((viewType, index) => (
                        <span
                            key={index}
                            className="text-[14px] bg-[#CCFAFF] text-[#01A3FE] px-4 py-1 rounded-[11px] font-medium whitespace-nowrap"
                        >
                            {viewType}
                        </span>
                    ))}
                </div>
            </div>

            {/* Thumbnail Selector */}
            <div className="grid grid-cols-4 sm:grid-cols-4 gap-2 mt-2">
                {gridViews.map((view, idx) => (
                    <div
                        key={idx}
                        onClick={() => view.directions && setActiveView(view)}
                        className={`relative rounded-lg overflow-hidden cursor-pointer border-2 ${activeView.directions?.[0] === view.directions?.[0]
                            ? "border-[#01A3FE]"
                            : "border-transparent"
                            }`}
                    >
                        {view?.windowViewImages?.[0] ? (() => {
                            const thumbnailMedia = view.windowViewImages[0];
                            const thumbnailUrl = getMediaUrl(thumbnailMedia);
                            const thumbnailIsVideo = isVideo(thumbnailMedia);
                            return (
                                <>
                                    <div className="h-[200px] w-full bg-gray-100 flex items-center justify-center relative">
                                        {thumbnailIsVideo ? (
                                            <>
                                                <video
                                                    src={thumbnailUrl || placeholderImage}
                                                    className="w-full h-auto max-h-full object-contain"
                                                    muted
                                                    onError={(e) => {
                                                        e.target.poster = "/icons/video-placeholder.svg";
                                                    }}
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                    <div className="w-6 h-6 bg-white/80 rounded-full flex items-center justify-center">
                                                        <svg className="w-4 h-4 text-gray-800 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M8 5v14l11-7z"/>
                                                        </svg>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <img
                                                src={thumbnailUrl || placeholderImage}
                                                alt={view.directions?.[0] || 'N/A'}
                                                className="w-full h-auto max-h-full object-contain"
                                                onError={(e) => {
                                                    e.target.src = "/icons/image-placeholder.svg";
                                                }}
                                            />
                                        )}
                                    </div>
                                    <div className="absolute bottom-2 left-2 text-[14px] bg-[#CCFAFF] text-[#01A3FE] px-4 py-1 rounded-[11px] font-medium">
                                        {view.directions?.[0] || 'N/A'}
                                    </div>
                                </>
                            );
                        })() : null}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WindowView;