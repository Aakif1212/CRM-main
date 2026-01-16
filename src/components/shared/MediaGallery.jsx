import { X } from "lucide-react";
import React, { useState } from "react";
import { notifications } from "@mantine/notifications";

const MediaGallery = ({ images = [], onImagesChange, onMediaDrawerOpen, error }) => {
    const [draggedIndex, setDraggedIndex] = useState(null);
    const [dragOverIndex, setDragOverIndex] = useState(null);

    const isVideo = (url = "") => typeof url === "string" && /\.(mp4|webm|ogg)$/i.test(url);

    const toggleCover = (index) => {
        const image = images[index];
        
        // Prevent videos from being set as cover
        if (image && isVideo(image.url)) {
            notifications.show({
                title: "Cannot Set Video as Cover",
                message: "Videos cannot be used as cover images. Please select an image instead.",
                color: "orange",
                autoClose: 3000,
            });
            return;
        }
        
        const updatedImages = images.map((img, i) => ({
            ...img,
            isCover: i === index,
        }));
        onImagesChange(updatedImages);
    };

    const removeImage = (index) => {
        const newImages = images.filter((_, i) => i !== index);
        if (images[index]?.isCover && newImages.length > 0) {
            // Set first image as cover
            newImages[0].isCover = true;
        }
        onImagesChange(newImages);
    };

    const handleDragStart = (e, index) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e, index) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setDragOverIndex(index);
    };

    const handleDragLeave = () => {
        setDragOverIndex(null);
    };

    const handleDrop = (e, dropIndex) => {
        e.preventDefault();
        e.stopPropagation();
        
        // Check for multiple items first
        const mediaItemsString = e.dataTransfer.getData("mediaItems");
        const mediaString = e.dataTransfer.getData("mediaItem");

        if (mediaItemsString) {
            // Handle multiple selected images
            try {
                const mediaItems = JSON.parse(mediaItemsString);
                
                
                
                if (images.length >= 20) {
                    notifications.show({
                        title: "Maximum Limit Reached",
                        message: "You can only upload up to 20 images.",
                        color: "orange",
                        autoClose: 3000,
                    });
                    setDragOverIndex(null);
                    return;
                }
                
                const remainingSlots = 20 - images.length;
                const itemsToAdd = mediaItems.slice(0, remainingSlots);
                
                // Find the first non-video item in the batch to set as cover
                const firstNonVideoIndex = itemsToAdd.findIndex(media => !/\.(mp4|webm|ogg)$/i.test(media.fileUrl));
                
                const newImages = itemsToAdd.map((media, idx) => {
                    const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                    // Only set as cover if: no existing images, this is the first non-video item in the batch
                    const shouldBeCover = images.length === 0 && firstNonVideoIndex !== -1 && idx === firstNonVideoIndex;
                    return {
                        url: media.fileUrl,
                        isCover: shouldBeCover,
                        mediaId: media.id,
                        type: isMediaVideo ? "video" : "image",
                    };
                });
                
                const updatedImages = [...images];
                const insertIndex = Math.min(dropIndex, updatedImages.length);
                updatedImages.splice(insertIndex, 0, ...newImages);
                onImagesChange(updatedImages.slice(0, 20));
            } catch (err) {
                console.error("Error parsing dragged media items:", err);
            }
        } else if (mediaString) {
            // Handle single image (backward compatibility)
            try {
                const media = JSON.parse(mediaString);
                
               
                
                if (images.length >= 20) {
                    notifications.show({
                        title: "Maximum Limit Reached",
                        message: "You can only upload up to 20 images.",
                        color: "orange",
                        autoClose: 3000,
                    });
                    setDragOverIndex(null);
                    return;
                }
                const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                const newImage = {
                    url: media.fileUrl,
                    isCover: images.length === 0 && !isMediaVideo, // Only set as cover if not a video
                    mediaId: media.id,
                    type: isMediaVideo ? "video" : "image",
                };
                const newImages = [...images];
                const insertIndex = Math.min(dropIndex, newImages.length);
                newImages.splice(insertIndex, 0, newImage);
                onImagesChange(newImages.slice(0, 20));
            } catch (err) {
                console.error("Error parsing dragged media:", err);
            }
        } else {
            if (draggedIndex === null || draggedIndex === dropIndex) {
                setDraggedIndex(null);
                setDragOverIndex(null);
                return;
            }
            const newImages = [...images];
            const [draggedImage] = newImages.splice(draggedIndex, 1);
            const adjustedDropIndex = draggedIndex < dropIndex ? dropIndex - 1 : dropIndex;
            newImages.splice(adjustedDropIndex, 0, draggedImage);
            onImagesChange(newImages);
        }

        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    const renderImageSlot = (index, className = "") => {
        const image = images?.[index] || null;
        const isDraggingOver = dragOverIndex === index;
        const isAutoHeight = className?.includes('h-auto');

        return (
            <div
                key={index}
                className={`relative group ${className} ${isDraggingOver ? "ring-2 ring-[#10D1FC]" : ""}`}
                onDragOver={image ? (e) => handleDragOver(e, index) : undefined}
                onDragLeave={image ? handleDragLeave : undefined}
                onDrop={image ? (e) => handleDrop(e, index) : undefined}
            >
                {image ? (
                    <>
                        <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragEnd={handleDragEnd}
                            onClick={() => toggleCover(index)}
                            className={`w-full rounded-lg overflow-hidden border-2 transition-all cursor-move bg-gray-100 flex items-center justify-center ${isAutoHeight ? 'h-auto' : 'h-full'} ${draggedIndex === index ? "opacity-50 border-[#10D1FC]" : "border-gray-200 hover:border-[#10D1FC]"
                                }`}
                        >
                            {isVideo(image.url) ? (
                                <video
                                    src={image.url || "/placeholder.svg"}
                                    className={`w-full ${isAutoHeight ? 'h-auto max-h-full' : 'h-full'} object-contain`}
                                    muted
                                    playsInline
                                    onError={(e) => (e.target.poster = '/icons/video-placeholder.svg')}
                                />
                            ) : (
                                <img
                                    src={image.url || "/placeholder.svg"}
                                    alt={`Property ${index + 1}`}
                                    className={`w-full ${isAutoHeight ? 'h-auto max-h-full' : 'h-full'} object-contain`}
                                    onError={(e) => (e.target.src = '/icons/image-placeholder.svg')}
                                />
                            )}
                           
                            {image.isCover && (
                                <div className="absolute top-2 left-2 bg-[#10D1FC] text-white text-xs px-2 py-0.5 rounded z-10">
                                    Cover
                                </div>
                            )}
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index);
                            }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </>
                ) : (
                    <div
                        className={`w-full h-full rounded-lg overflow-hidden border-2 border-dashed transition-all cursor-pointer flex items-center justify-center ${
                            isDraggingOver 
                                ? "border-[#10D1FC] bg-[#10D1FC]/10 ring-2 ring-[#10D1FC]" 
                                : "border-gray-300 bg-gray-100 hover:border-[#10D1FC] hover:bg-gray-50"
                        }`}
                        onClick={onMediaDrawerOpen}
                        onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            e.dataTransfer.dropEffect = "copy";
                            setDragOverIndex(index);
                        }}
                        onDragLeave={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const x = e.clientX;
                            const y = e.clientY;
                            if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
                                setDragOverIndex(null);
                            }
                        }}
                        onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            
                            const mediaItemsString = e.dataTransfer.getData("mediaItems");
                            const mediaString = e.dataTransfer.getData("mediaItem");
                            
                            if (mediaItemsString) {
                                try {
                                    const mediaItems = JSON.parse(mediaItemsString);
                                    
                                    if (images.length >= 20) {
                                        notifications.show({
                                            title: "Maximum Limit Reached",
                                            message: "You can only upload up to 20 images.",
                                            color: "orange",
                                            autoClose: 3000,
                                        });
                                        setDragOverIndex(null);
                                        return;
                                    }
                                    
                                    const remainingSlots = 20 - images.length;
                                    const itemsToAdd = mediaItems.slice(0, remainingSlots);
                                    
                                    // Find the first non-video item in the batch to set as cover
                                    const firstNonVideoIndex = itemsToAdd.findIndex(media => !/\.(mp4|webm|ogg)$/i.test(media.fileUrl));
                                    
                                    const newImages = itemsToAdd.map((media, idx) => {
                                        const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                                        // Only set as cover if: no existing images, this is the first non-video item in the batch
                                        const shouldBeCover = images.length === 0 && firstNonVideoIndex !== -1 && idx === firstNonVideoIndex;
                                        return {
                                            url: media.fileUrl,
                                            isCover: shouldBeCover,
                                            mediaId: media.id,
                                            type: isMediaVideo ? "video" : "image",
                                        };
                                    });
                                    
                                    const updatedImages = [...images];
                                    const insertIndex = Math.min(index, updatedImages.length);
                                    updatedImages.splice(insertIndex, 0, ...newImages);
                                    onImagesChange(updatedImages.slice(0, 20));
                                } catch (err) {
                                    console.error("Error parsing dragged media items:", err);
                                }
                            } else if (mediaString) {
                                try {
                                    const media = JSON.parse(mediaString);
                                    
                                    if (images.length >= 20) {
                                        notifications.show({
                                            title: "Maximum Limit Reached",
                                            message: "You can only upload up to 20 images.",
                                            color: "orange",
                                            autoClose: 3000,
                                        });
                                        setDragOverIndex(null);
                                        return;
                                    }
                                    const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                                    const newImage = {
                                        url: media.fileUrl,
                                        isCover: images.length === 0 && !isMediaVideo, // Only set as cover if not a video
                                        mediaId: media.id,
                                        type: isMediaVideo ? "video" : "image",
                                    };
                                    const newImages = [...images];
                                    const insertIndex = Math.min(index, newImages.length);
                                    newImages.splice(insertIndex, 0, newImage);
                                    onImagesChange(newImages.slice(0, 20));
                                } catch (err) {
                                    console.error("Error parsing dragged media:", err);
                                }
                            }
                            setDragOverIndex(null);
                        }}
                    >
                        <div className="flex flex-col items-center justify-center p-2">
                            <div className="w-8 h-8 mb-1 opacity-60">
                                <img src="/icons/upload-icon.svg" alt="upload icon" className="w-full h-full object-cover" />
                            </div>
                            <p className="text-xs text-gray-500 text-center">Drop or click to add</p>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const coverImage = images.find((img) => img.isCover);

    return (
        <>
            {/* Main Layout */}
            <div className="grid grid-cols-12 gap-4">
                {/* Left Thumbnails */}
                <div className="col-span-3">
                    <div className="h-[55vh] overflow-y-auto overflow-x-hidden pr-3">
                        <div className="flex gap-2">
                            {/* Left column (2 images per group) */}
                            <div className="flex flex-col gap-1 w-1/2">
                                {images.map((_, index) => {
                                    if (index % 5 === 0 || index % 5 === 1) {
                                        return (
                                            <div key={index} className="w-full" style={{ maxHeight: 'calc(27.5vh-4px)' }}>
                                                {renderImageSlot(index, "w-full h-auto max-h-full")}
                                            </div>
                                        );
                                    }
                                    return null;
                                })}
                                {images.length === 0 && (
                                    <>
                                        <div className="w-full" style={{ maxHeight: 'calc(27.5vh-4px)' }}>
                                            {renderImageSlot(0, "w-full h-auto max-h-full")}
                                        </div>
                                        <div className="w-full" style={{ maxHeight: 'calc(27.5vh-4px)' }}>
                                            {renderImageSlot(1, "w-full h-auto max-h-full")}
                                        </div>
                                    </>
                                )}
                                {images.length === 1 && (
                                    <div className="w-full" style={{ maxHeight: 'calc(27.5vh-4px)' }}>
                                        {renderImageSlot(1, "w-full h-auto max-h-full")}
                                    </div>
                                )}
                            </div>

                            {/* Right column (3 stacked per group) */}
                            <div className="flex flex-col gap-1 w-1/2">
                                {images.map((_, index) => {
                                    if (index % 5 === 2 || index % 5 === 3 || index % 5 === 4) {
                                        return (
                                            <div key={index} className="w-full" style={{ maxHeight: 'calc(18.33vh-5.33px)' }}>
                                                {renderImageSlot(index, "w-full h-auto max-h-full")}
                                            </div>
                                        );
                                    }
                                    return null;
                                })}
                                {images.length < 3 && (
                                    <div className="w-full" style={{ maxHeight: 'calc(18.33vh-5.33px)' }}>
                                        {renderImageSlot(2, "w-full h-auto max-h-full")}
                                    </div>
                                )}
                                {images.length < 4 && (
                                    <div className="w-full" style={{ maxHeight: 'calc(18.33vh-5.33px)' }}>
                                        {renderImageSlot(3, "w-full h-auto max-h-full")}
                                    </div>
                                )}
                                {images.length < 5 && (
                                    <div className="w-full" style={{ maxHeight: 'calc(18.33vh-5.33px)' }}>
                                        {renderImageSlot(4, "w-full h-auto max-h-full")}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Cover Section with Video Prevention */}
                <div className="col-span-9">
                    {coverImage ? (
                        <div
                            className="relative h-[55vh] rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center"
                            onDragOver={(e) => {
                                e.preventDefault();
                                e.dataTransfer.dropEffect = "copy";
                            }}
                            onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                
                                const mediaItemsString = e.dataTransfer.getData("mediaItems");
                                const mediaString = e.dataTransfer.getData("mediaItem");
                                
                                if (mediaItemsString) {
                                    try {
                                        const mediaItems = JSON.parse(mediaItemsString);
                                        
                                        if (images.length >= 20) {
                                            notifications.show({
                                                title: "Maximum Limit Reached",
                                                message: "You can only upload up to 20 images.",
                                                color: "orange",
                                                autoClose: 3000,
                                            });
                                            return;
                                        }
                                        
                                        const remainingSlots = 20 - images.length;
                                        const itemsToAdd = mediaItems.slice(0, remainingSlots);
                                        
                                        // Find the first non-video item in the batch to set as cover
                                        const firstNonVideoIndex = itemsToAdd.findIndex(media => !/\.(mp4|webm|ogg)$/i.test(media.fileUrl));
                                        
                                        const newImages = itemsToAdd.map((media, idx) => {
                                            const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                                            return {
                                                url: media.fileUrl,
                                                isCover: images.length === 0 && firstNonVideoIndex !== -1 && idx === firstNonVideoIndex,
                                                mediaId: media.id,
                                                type: isMediaVideo ? "video" : "image",
                                            };
                                        });
                                        
                                        onImagesChange([...images, ...newImages].slice(0, 20));
                                    } catch (err) {
                                        console.error("Error parsing dragged media items:", err);
                                    }
                                } else if (mediaString) {
                                    try {
                                        const media = JSON.parse(mediaString);
                                        
                                        if (images.length >= 20) {
                                            notifications.show({
                                                title: "Maximum Limit Reached",
                                                message: "You can only upload up to 20 images.",
                                                color: "orange",
                                                autoClose: 3000,
                                            });
                                            return;
                                        }
                                        
                                        const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                                        const newImage = {
                                            url: media.fileUrl,
                                            isCover: images.length === 0 && !isMediaVideo,
                                            mediaId: media.id,
                                            type: isMediaVideo ? "video" : "image",
                                        };
                                        
                                        onImagesChange([...images, newImage].slice(0, 20));
                                    } catch (err) {
                                        console.error("Error parsing dragged media:", err);
                                    }
                                }
                            }}
                        >
                            <img 
                                src={coverImage.url || "/placeholder.svg"} 
                                alt="Cover" 
                                className="w-full h-full object-contain cursor-pointer hover:opacity-95 transition-opacity" 
                                onClick={onMediaDrawerOpen}
                                onError={(e) => (e.target.src = '/icons/image-placeholder.svg')}
                            />

                            <div className="absolute top-4 left-4 bg-[#10D1FC] text-white px-3 py-1 rounded-lg font-semibold text-sm z-10">
                                Cover Image
                            </div>
                        </div>
                    ) : (
                        <div
                            className="h-[55vh] border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#10D1FC] transition-colors bg-gray-50"
                            onClick={onMediaDrawerOpen}
                            onDragOver={(e) => {
                                e.preventDefault();
                                e.dataTransfer.dropEffect = "copy";
                            }}
                            onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                
                                const mediaItemsString = e.dataTransfer.getData("mediaItems");
                                const mediaString = e.dataTransfer.getData("mediaItem");
                                
                                if (mediaItemsString) {
                                    try {
                                        const mediaItems = JSON.parse(mediaItemsString);
                                        
                                        // Find the first non-video item in the batch to set as cover
                                        const firstNonVideoIndex = mediaItems.findIndex(media => !/\.(mp4|webm|ogg)$/i.test(media.fileUrl));
                                        
                                        const newImages = mediaItems.slice(0, 20).map((media, idx) => {
                                            const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                                            return {
                                                url: media.fileUrl,
                                                isCover: firstNonVideoIndex !== -1 && idx === firstNonVideoIndex,
                                                mediaId: media.id,
                                                type: isMediaVideo ? "video" : "image",
                                            };
                                        });
                                        
                                        onImagesChange(newImages);
                                    } catch (err) {
                                        console.error("Error parsing dragged media items:", err);
                                    }
                                } else if (mediaString) {
                                    try {
                                        const media = JSON.parse(mediaString);
                                        
                                        const isMediaVideo = /\.(mp4|webm|ogg)$/i.test(media.fileUrl);
                                        const newImage = {
                                            url: media.fileUrl,
                                            isCover: !isMediaVideo, // Only set as cover if not a video
                                            mediaId: media.id,
                                            type: isMediaVideo ? "video" : "image",
                                        };
                                        
                                        onImagesChange([newImage]);
                                    } catch (err) {
                                        console.error("Error parsing dragged media:", err);
                                    }
                                }
                            }}
                        >
                            <div className="flex flex-col items-center justify-center">
                                <div className="w-[60px] h-[42px] mb-3">
                                    <img src="/icons/upload-icon.svg" alt="upload icon" className="w-full h-full object-cover" />
                                </div>
                                <p className="text-[18px] font-semibold text-[#374151]">Attach the cover image here</p>
                                <p className="text-sm text-gray-500 mt-2">Click to select from media bank</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Status messages */}
            {error && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm font-medium">{error}</p>
                </div>
            )}
            {images.length > 0 && images.length < 5 && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-700 text-sm">
                        You need to add {5 - images.length} more image{5 - images.length > 1 ? "s" : ""}. At least 5 are required (maximum 20).
                    </p>
                </div>
            )}
        </>
    );
};

export default MediaGallery;