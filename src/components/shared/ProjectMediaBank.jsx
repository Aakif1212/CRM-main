import React, { useState, useEffect, useRef } from 'react';
import { IconX, IconCheck, IconLoader, IconPhotoOff, IconUpload } from '@tabler/icons-react';
import { useGetPropertyMedia, useDeletePropertyMedia, useUploadPropertyMedia } from '../../hooks/useProperties';
import { notifications } from '@mantine/notifications';
import { uploadFilesToAWS } from '../../utils/awsHelper';
import { Checkbox } from '@mantine/core';
import imageCompression from 'browser-image-compression';


const ProjectMediaBank = ({ opened, onClose, propertyId, enableDragAndDrop = true }) => {
    const { data: mediaList = [], isLoading, error, refetch } = useGetPropertyMedia(propertyId);
    const deleteMedia = useDeletePropertyMedia();
    const uploadMedia = useUploadPropertyMedia();
    const [deletingIds, setDeletingIds] = useState(new Set());
    const [uploadProgress, setUploadProgress] = useState('');
    const [selectedIds, setSelectedIds] = useState(new Set());
    const fileInputRef = useRef(null);

    // Add state for resizable height
    const [height, setHeight] = useState(50); // Default 50vh
    const [isResizing, setIsResizing] = useState(false);
    const resizeRef = useRef(null);
    const drawerRef = useRef(null);

    // File size limits (in bytes)
    const MIN_IMAGE_SIZE = 10 * 1024; // 10 KB minimum for images
    const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB maximum for images
    const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB maximum for videos
    const MAX_COMPRESSED_SIZE = 2 * 1024 * 1024; // 2 MB target after compression
    const MAX_UPLOAD_COUNT = 50; // Maximum 50 files at once

    console.log(mediaList, error);

    // Refresh media list when drawer opens
    useEffect(() => {
        if (opened && propertyId) {
            refetch();
        }
    }, [opened, propertyId, refetch]);

    // Close drawer when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (drawerRef.current && !drawerRef.current.contains(event.target)) {
                onClose();
            }
        };
        if (opened) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [opened, onClose]);

    // Add resize handlers
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isResizing) return;

            const windowHeight = window.innerHeight;
            const mouseY = e.clientY;
            const newHeightVh = ((windowHeight - mouseY) / windowHeight) * 100;

            const constrainedHeight = Math.max(20, Math.min(80, newHeightVh));
            setHeight(constrainedHeight);
        };

        const handleMouseUp = () => {
            setIsResizing(false);
        };

        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'ns-resize';
            document.body.style.userSelect = 'none';
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing]);

    // Reset height when drawer closes
    useEffect(() => {
        if (!opened) {
            setHeight(50);
            setSelectedIds(new Set());
        }
    }, [opened]);

    const handleDelete = async (media, e) => {
        e.stopPropagation();

        if (window.confirm('Are you sure you want to delete this media?')) {
            setDeletingIds(prev => new Set(prev).add(media.id));

            try {
                await deleteMedia.mutateAsync({
                    propertyId: propertyId,
                    mediaId: media.id
                });

                notifications.show({
                    title: 'Media Deleted',
                    message: 'Media has been removed successfully',
                    color: 'green',
                });
            } catch (error) {
                notifications.show({
                    title: 'Delete Failed',
                    message: 'Failed to delete media. Please try again.',
                    color: 'red',
                });
            } finally {
                setDeletingIds(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(media.id);
                    return newSet;
                });
            }
        }
    };

    const handleToggleSelect = (mediaId) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(mediaId)) {
                newSet.delete(mediaId);
            } else {
                newSet.add(mediaId);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => {
        if (selectedIds.size === mediaList.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(mediaList.map(m => m.id)));
        }
    };

    const handleDragStart = (e, media) => {
        const itemsToDrag = selectedIds.size > 0
            ? mediaList.filter(m => selectedIds.has(m.id))
            : [media];

        e.dataTransfer.setData('mediaItems', JSON.stringify(itemsToDrag));
        e.dataTransfer.setData('mediaItem', JSON.stringify(media));
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const validateFileSize = (file, isVideo = false) => {
        const sizeKB = (file.size / 1024).toFixed(2);
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);

        if (isVideo) {
            // Video validation - no minimum, only maximum
            if (file.size > MAX_VIDEO_SIZE) {
                return {
                    valid: false,
                    message: `Video too large: ${sizeMB} MB (max ${(MAX_VIDEO_SIZE / (1024 * 1024)).toFixed(0)} MB)`
                };
            }
        } else {
            // Image validation - both minimum and maximum
            if (file.size < MIN_IMAGE_SIZE) {
                return {
                    valid: false,
                    message: `Image too small: ${sizeKB} KB (min ${(MIN_IMAGE_SIZE / 1024).toFixed(0)} KB)`
                };
            }
            if (file.size > MAX_IMAGE_SIZE) {
                return {
                    valid: false,
                    message: `Image too large: ${sizeMB} MB (max ${(MAX_IMAGE_SIZE / (1024 * 1024)).toFixed(0)} MB)`
                };
            }
        }

        return { valid: true };
    };

    const compressImage = async (file) => {
        const originalSizeKB = (file.size / 1024).toFixed(2);
        console.log(`[${file.name}] Before compression: ${originalSizeKB} KB`);

        const options = {
            maxSizeMB: MAX_COMPRESSED_SIZE / (1024 * 1024), // Convert to MB
            maxWidthOrHeight: 1920,
            useWebWorker: true,
            fileType: 'image/jpeg',
            initialQuality: 0.8,
        };

        try {
            const compressedFile = await imageCompression(file, options);
            const compressedSizeKB = (compressedFile.size / 1024).toFixed(2);
            console.log(`[${file.name}] After compression: ${compressedSizeKB} KB`);

            return compressedFile;
        } catch (error) {
            console.error('Compression error:', error);
            throw new Error('Failed to compress image');
        }
    };

    const handleFileSelect = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        // Separate images and videos
        const imageFiles = files.filter(file => file.type.startsWith('image/'));
        const videoFiles = files.filter(file => file.type.startsWith('video/'));
        const rejectedFiles = files.filter(file =>
            !file.type.startsWith('image/') && !file.type.startsWith('video/')
        );

        if (rejectedFiles.length > 0) {
            notifications.show({
                title: 'Invalid Files',
                message: `${rejectedFiles.length} invalid file(s) rejected (only images and videos allowed)`,
                color: 'orange',
            });
        }

        const validFiles = [...imageFiles, ...videoFiles];

        if (validFiles.length === 0) {
            notifications.show({
                title: 'No Valid Files',
                message: 'Only image and video files are allowed',
                color: 'red',
            });
            return;
        }

        // Check maximum upload count
        if (validFiles.length > MAX_UPLOAD_COUNT) {
            notifications.show({
                title: 'Limit Exceeded',
                message: `You can upload maximum ${MAX_UPLOAD_COUNT} files at once`,
                color: 'red',
            });
            return;
        }

        let successCount = 0;
        let failCount = 0;
        const failedFiles = [];

        try {
            const dateTime = new Date().getTime();
            const uploadedUrls = [];

            for (let i = 0; i < validFiles.length; i++) {
                const file = validFiles[i];
                const isVideo = file.type.startsWith('video/');
                const isImage = file.type.startsWith('image/');

                try {
                    // Validate file size before processing
                    const sizeValidation = validateFileSize(file, isVideo);
                    if (!sizeValidation.valid) {
                        failedFiles.push({ name: file.name, reason: sizeValidation.message });
                        failCount++;
                        continue;
                    }

                    let uploadFile = file;

                    // Compress images only (not videos)
                    if (isImage) {
                        setUploadProgress(`Compressing ${i + 1}/${validFiles.length}: ${file.name}`);
                        uploadFile = await compressImage(file);

                        // Validate compressed file size
                        const compressedValidation = validateFileSize(uploadFile, false);
                        if (!compressedValidation.valid) {
                            failedFiles.push({
                                name: file.name,
                                reason: 'Still too large after compression'
                            });
                            failCount++;
                            continue;
                        }
                    } else {
                        // For videos, just show preparing message
                        setUploadProgress(`Preparing ${i + 1}/${validFiles.length}: ${file.name}`);
                    }

                    // Upload to AWS
                    setUploadProgress(`Uploading ${i + 1}/${validFiles.length}: ${file.name}`);
                    const fileUrl = await uploadFilesToAWS(
                        uploadFile,
                        dateTime,
                        'projects',
                        `media/${propertyId}`,
                        ''
                    );

                    uploadedUrls.push(fileUrl);
                } catch (err) {
                    console.error(`Error processing ${file.name}:`, err);
                    failedFiles.push({
                        name: file.name,
                        reason: err.message || 'Processing failed'
                    });
                    failCount++;
                }
            }

            // Save all uploaded files to backend
            for (let i = 0; i < uploadedUrls.length; i++) {
                try {
                    setUploadProgress(`Saving ${i + 1}/${uploadedUrls.length}...`);
                    await uploadMedia.mutateAsync({
                        propertyId,
                        imageUrl: uploadedUrls[i],
                    });
                    successCount++;
                } catch (err) {
                    console.error('Save failed:', err);
                    failCount++;
                }
            }

            // Refetch media list
            await refetch();

            // Show success notification
            if (successCount > 0) {
                notifications.show({
                    title: 'Upload Complete',
                    message: `Successfully uploaded ${successCount} file(s)${failCount > 0 ? `, ${failCount} failed` : ''}`,
                    color: 'green',
                    autoClose: 5000,
                });
            }

            // Show detailed failure notification
            if (failedFiles.length > 0) {
                const failureMessage = failedFiles
                    .slice(0, 3)
                    .map(f => `• ${f.name}: ${f.reason}`)
                    .join('\n');

                notifications.show({
                    title: `${failCount} Upload(s) Failed`,
                    message: failureMessage + (failedFiles.length > 3 ? '\n...and more' : ''),
                    color: 'red',
                    autoClose: 8000,
                });
            }

        } catch (error) {
            console.error('Upload error:', error);
            notifications.show({
                title: 'Upload Failed',
                message: 'An unexpected error occurred',
                color: 'red',
            });
        } finally {
            setUploadProgress('');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const isUploading = !!uploadProgress;

    if (!opened) return null;

    return (
        <div
            ref={drawerRef}
            className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 flex flex-col"
            style={{ height: `${height}vh`, minHeight: '20vh', maxHeight: '80vh' }}
        >
            {/* Resize Handle */}
            <div
                ref={resizeRef}
                onMouseDown={(e) => {
                    e.preventDefault();
                    setIsResizing(true);
                }}
                className="absolute top-0 left-0 right-0 h-2 cursor-ns-resize hover:bg-cyan-100 transition-colors flex items-center justify-center group z-10"
            >
                <div className="w-12 h-1 bg-gray-300 rounded-full group-hover:bg-cyan-400 transition-colors"></div>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0 mt-2">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg font-semibold text-[#1E293B]">Uploaded Media</h2>
                    {mediaList.length > 0 && (
                        <>
                            <span className="text-sm text-gray-500">
                                {mediaList.length} total
                            </span>
                            {enableDragAndDrop && (
                                <span className="text-sm text-blue-500">
                                    Drag images to add them
                                </span>
                            )}
                        </>
                    )}
                    {/* <span className="text-xs text-gray-400">
                        (Images: {(MIN_IMAGE_SIZE / 1024).toFixed(0)}KB-{(MAX_IMAGE_SIZE / (1024 * 1024)).toFixed(0)}MB | Videos: max {(MAX_VIDEO_SIZE / (1024 * 1024)).toFixed(0)}MB)
                    </span> */}
                </div>
                <div className="flex items-center gap-2">
                    {mediaList.length > 0 && (
                        <button
                            onClick={handleSelectAll}
                            className="flex items-center px-4 py-1.5 text-sm font-medium text-white rounded-md 
                                   bg-gradient-to-b from-[#1BF1FB] to-[#01A3FE] 
                                   hover:opacity-90 transition"
                        >
                            {selectedIds.size === mediaList.length ? 'Deselect All' : 'Select All'}
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="text-gray-600 cursor-pointer hover:text-gray-900 p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <IconX size={20} />
                    </button>
                </div>
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
            />

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex flex-col items-center">
                            <IconLoader className="animate-spin text-cyan-500" size={48} />
                            <p className="mt-4 text-gray-500">Loading media...</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-10 gap-2.5 max-h-[500px] overflow-y-auto pr-2">
                        {/* Upload Box - Always first */}
                        <div
                            onClick={isUploading ? undefined : handleUploadClick}
                            className={`flex flex-col gap-1.5 border-2 border-dashed border-[#CBD5E1] hover:border-cyan-300 p-2 rounded-xl transition-all w-full ${isUploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'
                                }`}
                        >
                            <div className="relative w-full h-32 rounded-lg bg-gray-50 border border-gray-200 flex flex-col items-center justify-center">
                                {isUploading ? (
                                    <div className="flex flex-col items-center px-2">
                                        <IconLoader className="animate-spin text-cyan-500" size={24} />
                                        <p className="text-[10px] text-gray-600 mt-1 text-center break-words">
                                            {uploadProgress}
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center mb-1">
                                            <IconUpload className="text-cyan-500" size={20} />
                                        </div>
                                        <p className="text-[13px] font-medium text-gray-700 text-center">
                                            Upload here
                                        </p>

                                    </>
                                )}
                            </div>
                        </div>

                        {/* Uploaded Media */}
                        {mediaList.length === 0 ? (
                            <div className="col-span-9 flex flex-col items-center justify-center h-full text-gray-400 py-12">
                                <IconPhotoOff size={48} className="mb-3" stroke={1.5} />
                                <p className="text-sm font-semibold text-gray-600 mb-1">No media added yet</p>
                                <p className="text-xs text-gray-500">Click upload box to add images or videos</p>
                            </div>
                        ) : (
                            mediaList.map((media, i) => {
                                const isDeleting = deletingIds.has(media.id);
                                const fileUrl = media.fileUrl || media.imageUrl || media.url || '';
                                const fileName = (fileUrl.split('/').pop() || `media-${i + 1}`).toLowerCase();
                                const isVideo = fileName.endsWith('.mp4') ||
                                    fileName.endsWith('.mov') ||
                                    fileName.endsWith('.avi') ||
                                    fileName.endsWith('.webm') ||
                                    fileName.endsWith('.mkv');

                                const isSelected = selectedIds.has(media.id);

                                return (
                                    <div
                                        key={media.id}
                                        className={`flex flex-col gap-1.5 border-2 ${isSelected ? 'border-cyan-500 bg-cyan-50' : 'border-[#E5E7EB]'
                                            } hover:border-cyan-300 p-2 rounded-xl cursor-pointer transition-all w-full ${isDeleting ? 'opacity-50 pointer-events-none' : ''
                                            }`}
                                        draggable={enableDragAndDrop && !isDeleting}
                                        onDragStart={(e) => enableDragAndDrop && handleDragStart(e, media)}
                                    >
                                        <div className="relative z-[3] w-full h-24 rounded-lg bg-gray-100 border border-gray-200">
                                            {/* Checkbox overlay */}
                                            <div
                                                className="absolute top-1 left-1 z-10"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <Checkbox
                                                    checked={isSelected}
                                                    onChange={(e) => {
                                                        e.stopPropagation();
                                                        handleToggleSelect(media.id);
                                                    }}
                                                    onClick={(e) => e.stopPropagation()}
                                                    size="sm"
                                                    color="cyan"
                                                    styles={{
                                                        input: {
                                                            backgroundColor: isSelected ? '#10D1FC' : 'white',
                                                            borderColor: isSelected ? '#10D1FC' : '#CBD5E1',
                                                        }
                                                    }}
                                                />
                                            </div>
                                            {isVideo ? (
                                                <video
                                                    src={fileUrl}
                                                    controls
                                                    className="w-full h-full object-cover rounded-lg"
                                                    onError={(e) => {
                                                        e.target.poster = '/icons/video-placeholder.svg';
                                                    }}
                                                />
                                            ) : (
                                                <img
                                                    src={fileUrl}
                                                    alt={`Media ${i + 1}`}
                                                    className="w-full h-full object-cover rounded-lg"
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        e.target.src = '/icons/image-placeholder.svg';
                                                    }}
                                                />
                                            )}
                                            <button
                                                onClick={(e) => handleDelete(media, e)}
                                                className="absolute z-[9999] cursor-pointer -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-colors disabled:opacity-50"
                                                disabled={isDeleting}
                                            >
                                                {isDeleting ? (
                                                    <IconLoader size={14} className="animate-spin" />
                                                ) : (
                                                    <IconX size={14} stroke={2.5} />
                                                )}
                                            </button>
                                            {enableDragAndDrop && (
                                                <div className="absolute bottom-0.5 left-0.5 right-0.5 bg-black/60 text-white text-[10px] py-0.5 rounded text-center">
                                                    Drag to add
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <p className="text-[10px] text-gray-700 truncate" title={fileName}>
                                                {fileName}
                                            </p>
                                            <p className="text-[10px] text-green-600 flex items-center gap-1">
                                                <IconCheck size={10} stroke={2.5} />
                                                {isVideo ? 'Video' : 'Image'}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectMediaBank;