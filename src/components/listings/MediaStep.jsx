import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Button, Paper, Text, Group, Modal } from '@mantine/core';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { IconUpload, IconArrowLeft, IconArrowRight, IconDeviceFloppy, IconX } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useUploadPropertyMedia, useGetPropertyMedia, useUpdateProperty, useDeletePropertyMedia } from '../../hooks/useProperties';
import { uploadFilesToAWS } from '../../utils/awsHelper';
import { notifications } from '@mantine/notifications';
import classesBtn from '../../styles/Button.module.css';
import { useAuth } from '../../providers/AuthProvider';
import InfoHeading from '../shared/InfoHeading';
import imageCompression from 'browser-image-compression';
import { useListingsStore } from '../../stores/useListingsStore';

// Allowed file types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime']; // MP4 and MOV
const ALLOWED_MIME_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];

// File size limits (in bytes)
const MIN_IMAGE_SIZE = 10 * 1024; // 10 KB minimum for images
const MAX_IMAGE_SIZE = 50 * 1024 * 1024; // 50 MB maximum for images
const MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500 MB maximum for videos
const MAX_COMPRESSED_SIZE = 2 * 1024 * 1024; // 2 MB target after compression

// File count limits
const MIN_FILES = 3;
const MAX_FILES = 50;

const MediaStep = ({ propertyId, onNext, onBack, listing, activeStep = 0 }) => {
    const [uploadProgress, setUploadProgress] = useState('');
    const [validationError, setValidationError] = useState('');
    const [hoveredMediaIndex, setHoveredMediaIndex] = useState(null);
    const [showReloadModal, setShowReloadModal] = useState(false);
    const { data: mediaList = [], refetch } = useGetPropertyMedia(propertyId);
    const uploadMedia = useUploadPropertyMedia();
    const deleteMedia = useDeletePropertyMedia();
    const updateProperty = useUpdateProperty();
    const navigate = useNavigate();
    const { user } = useAuth();

    /* ================= ZUSTAND ================= */
    const {
        media_items,
        setMedia_items,
        resetMediaData,
    } = useListingsStore();
    const hasCheckedForSavedData = useRef(false);
    const lastSyncedMediaListRef = useRef(null);

    // Get dashboard path based on user role
    const getDashboardPath = () => {
        if (user?.role === 'superadmin') {
            return '/superadmin/listings-projects';
        } else if (user?.role === 'private-owner') {
            return '/private-owner/dashboard';
        } else if (user?.role === 'developer') {
            return '/developer/dashboard';
        }
        return '/agent/dashboard'; // Default to agent
    };

    /* ================= CHECK FOR SAVED DATA ON PAGE LOAD ================= */
    useEffect(() => {
        if (hasCheckedForSavedData.current) return;

        // Check if Zustand store has media data in localStorage
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);

        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                // Zustand persist stores data as { state: {...}, version: 0 }
                const state = parsed.state || parsed || {};
                
                // Check if there's meaningful media data in Zustand store
                const hasMediaData = 
                    state.media_items && 
                    Array.isArray(state.media_items) && 
                    state.media_items.length > 0;

                if (hasMediaData) {
                    setShowReloadModal(true);
                }
            } catch (error) {
                console.error("Error parsing Zustand store data:", error);
            }
        }

        hasCheckedForSavedData.current = true;
    }, []);

    /* ================= SYNC MEDIA LIST → ZUSTAND ================= */
    useEffect(() => {
        if (mediaList && mediaList.length > 0) {
            // Create a unique key for this mediaList to compare
            const mediaListKey = JSON.stringify(
                mediaList.map(m => ({
                    id: m?.id || m?.mediaId || m?._id,
                    fileUrl: m?.fileUrl || m?.imageUrl || m?.url || m?.src
                }))
            );
            
            // Only sync if the mediaList has actually changed
            if (lastSyncedMediaListRef.current !== mediaListKey) {
                // Store media items in Zustand store
                const mediaItems = mediaList.map((media) => ({
                    id: media?.id || media?.mediaId || media?._id,
                    fileUrl: media?.fileUrl || media?.imageUrl || media?.url || media?.src,
                    fileName: media?.fileName || media?.name,
                    type: media?.type,
                }));
                
                setMedia_items(mediaItems);
                lastSyncedMediaListRef.current = mediaListKey;
            }
        }
        // Note: We don't clear Zustand data if API returns empty
        // This allows localStorage data to persist until API loads
    }, [mediaList, setMedia_items]); // Removed media_items from dependencies to prevent infinite loop

    // Combine API media list with Zustand store media items for display
    // Use API data if available, otherwise fall back to Zustand store
    const displayMediaList = useMemo(() => {
        if (mediaList && mediaList.length > 0) {
            return mediaList;
        }
        // Fallback to Zustand store if API hasn't loaded yet
        if (media_items && media_items.length > 0) {
            return media_items.map((item) => ({
                id: item.id,
                fileUrl: item.fileUrl,
                imageUrl: item.fileUrl,
                url: item.fileUrl,
                src: item.fileUrl,
                fileName: item.fileName,
                name: item.fileName,
                type: item.type,
            }));
        }
        return [];
    }, [mediaList, media_items]);

    const handleKeepData = () => {
        // Do nothing, keep Zustand + localStorage
        setShowReloadModal(false);
    };

    const handleDiscardData = () => {
        // Clear Zustand
        resetMediaData();

        // Clear Zustand store's localStorage as well
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);
        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                // Reset only media fields, keep other data if any
                parsed.state = {
                    ...parsed.state,
                    media_items: [],
                };
                localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
            } catch (error) {
                console.error("Error clearing Zustand store:", error);
            }
        }

        setShowReloadModal(false);
    };

    // Validate file before upload
    const validateFile = (file) => {
        const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
        const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

        // Check file type
        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            return { valid: false, error: 'Unsupported file format. Only JPG, PNG, MP4, MOV, AVI, and WEBM are allowed.' };
        }

        const sizeKB = (file.size / 1024).toFixed(2);
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);

        // Check file size based on type
        if (isImage) {
            if (file.size < MIN_IMAGE_SIZE) {
                return {
                    valid: false,
                    error: `Image too small: ${sizeKB} KB (minimum ${(MIN_IMAGE_SIZE / 1024).toFixed(0)} KB)`
                };
            }
            if (file.size > MAX_IMAGE_SIZE) {
                return {
                    valid: false,
                    error: `Image too large: ${sizeMB} MB (maximum ${(MAX_IMAGE_SIZE / (1024 * 1024)).toFixed(0)} MB)`
                };
            }
        } else if (isVideo) {
            if (file.size > MAX_VIDEO_SIZE) {
                return {
                    valid: false,
                    error: `Video too large: ${sizeMB} MB (maximum ${(MAX_VIDEO_SIZE / (1024 * 1024)).toFixed(0)} MB)`
                };
            }
        }

        return { valid: true };
    };

    // Compress image using browser-image-compression
    const compressImage = async (file) => {
        try {
            const originalSizeKB = (file.size / 1024).toFixed(2);
            console.log(`[${file.name}] Before compression: ${originalSizeKB} KB`);

            const options = {
                maxSizeMB: MAX_COMPRESSED_SIZE / (1024 * 1024), // Convert to MB
                maxWidthOrHeight: 1920,
                useWebWorker: true,
                fileType: 'image/jpeg',
                initialQuality: 0.8,
            };

            const compressedFile = await imageCompression(file, options);
            const compressedSizeKB = (compressedFile.size / 1024).toFixed(2);
            console.log(`[${file.name}] After compression: ${compressedSizeKB} KB`);

            return compressedFile;
        } catch (err) {
            console.error('Image compression error:', err);
            throw new Error('Failed to compress image');
        }
    };

    const handleDrop = async (files) => {
        if (files.length === 0) return;

        setValidationError('');

        // Check total file count (current + new files)
        // Use displayMediaList to get accurate count including Zustand data
        const currentMediaCount = displayMediaList.length;
        const totalFiles = currentMediaCount + files.length;
        if (totalFiles > MAX_FILES) {
            const errorMsg = `You cannot upload more than ${MAX_FILES} media files.`;
            setValidationError(errorMsg);
            notifications.show({
                title: 'Upload Failed',
                message: errorMsg,
                color: 'red',
            });
            return;
        }

        // Validate all files before uploading
        const invalidFiles = [];
        for (let i = 0; i < files.length; i++) {
            const validation = validateFile(files[i]);
            if (!validation.valid) {
                invalidFiles.push({ file: files[i].name, error: validation.error });
            }
        }

        if (invalidFiles.length > 0) {
            const errorMsg = invalidFiles.map(f => `${f.file}: ${f.error}`).join('\n');
            setValidationError(errorMsg);
            notifications.show({
                title: 'Upload Failed',
                message: invalidFiles[0].error,
                color: 'red',
            });
            return;
        }

        try {
            const dateTime = new Date().getTime();
            let successCount = 0;
            let failCount = 0;
            const failedFiles = [];

            // Upload all files first
            const uploadedUrls = [];
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
                const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

                try {
                    let fileToUpload = file;

                    // Compress only images
                    if (isImage) {
                        setUploadProgress(`Compressing ${i + 1} of ${files.length}: ${file.name}`);
                        fileToUpload = await compressImage(file);

                        // Validate compressed file size
                        const compressedValidation = validateFile(fileToUpload);
                        if (!compressedValidation.valid) {
                            failedFiles.push({
                                name: file.name,
                                reason: 'Still too large after compression'
                            });
                            failCount++;
                            continue;
                        }
                    } else if (isVideo) {
                        setUploadProgress(`Preparing ${i + 1} of ${files.length}: ${file.name}`);
                    }

                    // Upload to AWS
                    setUploadProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
                    const fileUrl = await uploadFilesToAWS(
                        fileToUpload,
                        dateTime,
                        'listings',
                        `media/${propertyId}`,
                        ''
                    );

                    uploadedUrls.push(fileUrl);
                } catch (error) {
                    console.error(`Error uploading file ${i + 1}:`, error);
                    failedFiles.push({
                        name: file.name,
                        reason: error.message || 'Upload failed'
                    });
                    failCount++;
                }
            }

            // Save all files to backend
            if (uploadedUrls.length > 0) {
                for (let i = 0; i < uploadedUrls.length; i++) {
                    try {
                        setUploadProgress(`Saving ${i + 1} of ${uploadedUrls.length}...`);

                        await uploadMedia.mutateAsync({
                            propertyId,
                            imageUrl: uploadedUrls[i]
                        });
                        successCount++;
                    } catch (error) {
                        console.error(`Error saving file ${i + 1}:`, error);
                        failCount++;
                    }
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

            setUploadProgress('');

            // Clear validation error on successful upload
            if (successCount > 0) {
                setValidationError('');
            }

        } catch (error) {
            console.error('Upload error:', error);
            notifications.show({
                title: 'Upload Failed',
                message: 'An error occurred during upload. Please try again.',
                color: 'red',
            });
            setUploadProgress('');
        }
    };

    const handleSaveAsDraft = async () => {
        // NO VALIDATION for draft - save with whatever data is available
        try {
            if (propertyId) {
                await updateProperty.mutateAsync({
                    id: propertyId,
                    data: {
                        currentStep: activeStep + 1,
                        isDraft: true
                    }
                });
            }

            notifications.show({
                title: 'Saved',
                message: 'Your changes have been saved successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Error saving draft:', error);
            notifications.show({
                title: 'Save Failed',
                message: 'An error occurred while saving the draft. Please try again.',
                color: 'red',
            });
        }
    };

    const handleDeleteMedia = async (mediaId, index) => {
        try {
            await deleteMedia.mutateAsync({
                propertyId,
                mediaId
            });
            await refetch();
            notifications.show({
                title: 'Media Deleted',
                message: 'Media has been removed successfully',
                color: 'green',
            });
        } catch (error) {
            console.error('Error deleting media:', error);
            notifications.show({
                title: 'Delete Failed',
                message: 'Failed to delete media. Please try again.',
                color: 'red',
            });
        }
    };

    const handleNext = () => {
        // Validate minimum files requirement
        // Use displayMediaList to get accurate count including Zustand data
        if (displayMediaList.length < MIN_FILES) {
            const errorMsg = `Please upload at least ${MIN_FILES} media files.`;
            setValidationError(errorMsg);
            notifications.show({
                title: 'Validation Error',
                message: errorMsg,
                color: 'red',
            });
            return;
        }
        onNext();
    };

    const isUploading = !!uploadProgress;

    return (
        <div className="w-full mx-auto mt-5">
            <div className="">
                <div className="mb-6">
                    <InfoHeading>
                        <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Upload Media</h2>
                    </InfoHeading>
                    <p className="text-[#4B5563] text-[16px] font-normal">
                        Upload all your media here
                    </p>


                </div>

                <div className="flex flex-row bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5">
                    <div className="flex-1 mr-6">
                        {validationError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <Text size="sm" c="red" fw={500}>
                                    {validationError}
                                </Text>
                            </div>
                        )}
                        <Dropzone
                            onDrop={handleDrop}
                            onReject={(rejectedFiles) => {
                                const errors = rejectedFiles.map(({ errors }) => errors[0]?.message || 'Unsupported file format.');
                                const errorMsg = errors[0] || 'Unsupported file format.';
                                setValidationError(errorMsg);
                                notifications.show({
                                    title: 'Invalid Files',
                                    message: errorMsg,
                                    color: 'red',
                                });
                            }}
                            accept={ALLOWED_MIME_TYPES}
                            maxSize={MAX_VIDEO_SIZE} // Set to max video size, but we validate per file type in handleDrop
                            disabled={isUploading}
                            className="border-2 border-dashed border-[#94A3B8] rounded-lg p-12 text-center hover:border-[#10D1FC] transition-colors cursor-pointer"
                        >
                            <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
                                {isUploading ? (
                                    <div className="flex flex-col items-center">
                                        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                        <Text size="lg" fw={600} c="#1E293B">
                                            {uploadProgress}
                                        </Text>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="w-[75px] h-[52px] mx-auto mb-4">
                                            <img
                                                src="/icons/upload-icon.svg"
                                                alt="upload icon"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div>
                                            <Text size="lg" fw={600} c="#1E293B" inline>
                                                Add all your media here,
                                            </Text>
                                            <Text size="md" c="#475569" inline mt={7}>
                                                then drag & drop them into the right sections later.
                                            </Text>
                                            <Text size="md" c="#475569" mt={4}>
                                                No need to upload multiple times!
                                            </Text>
                                        </div>
                                    </div>
                                )}
                            </Group>
                        </Dropzone>
                    </div>

                    {/* Instructions */}
                    <div className="flex-1 rounded-lg">
                        <div className="space-y-3 pr-3 text-sm">
                            <div className="flex items-start gap-3">
                                <div className="bg-[#10D1FC] text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    1
                                </div>
                                <div>
                                    <p className="font-semibold text-[14px] text-[#1E293B]">General Property Photos</p>
                                    <p className="text-[#475569] text-[14px] font-normal">
                                        Wide shots showing the entire house or apartment from different angles
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-[#10D1FC] text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    2
                                </div>
                                <div>
                                    <p className="font-semibold text-[14px] text-[#1E293B]">Views from Windows & Balconies</p>
                                    <p className="text-[#475569] text-[14px] font-normal">
                                        What you see when looking out from each main window and outdoor space
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-[#10D1FC] text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    3
                                </div>
                                <div>
                                    <p className="font-semibold text-[14px] text-[#1E293B]">All Interior Rooms</p>
                                    <p className="text-[#475569] text-[14px] font-normal">
                                        Every room in the property including living spaces, bedrooms, kitchen, and bathrooms
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-[#10D1FC] text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    4
                                </div>
                                <div>
                                    <p className="font-semibold text-[14px] text-[#1E293B]">Building Exterior</p>
                                    <p className="text-[#475569] text-[14px] font-normal">
                                        Outside view of your house or building from front, sides, and back
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-[#10D1FC] text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    5
                                </div>
                                <div>
                                    <p className="font-semibold text-[14px] text-[#1E293B]">Surrounding Area</p>
                                    <p className="text-[#475569] text-[14px] font-normal">
                                        Your immediate neighborhood and outdoor spaces
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Uploaded Media Section */}
            {displayMediaList.length > 0 && (
                <div className="mt-8 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5">
                    <h3 className="text-lg font-bold text-[#1E293B] mb-4">Uploaded Media</h3>
                    <div className="grid grid-cols-10 gap-2.5 max-h-[500px] overflow-y-auto pr-2">
                        {displayMediaList.map((media, index) => {
                            // Use fileUrl from API response
                            const imageUrl = media?.fileUrl || media?.imageUrl || media?.url || media?.src || (typeof media === 'string' ? media : '');

                            // Extract filename safely
                            const fileName = (typeof imageUrl === 'string' && imageUrl)
                                ? imageUrl.split('/').pop() || `image-${index + 1}.jpg`
                                : media?.fileName || media?.name || `image-${index + 1}.jpg`;

                            const isVideo = fileName.toLowerCase().endsWith('.mp4') || fileName.toLowerCase().endsWith('.mov') || fileName.toLowerCase().endsWith('.avi');

                            const mediaId = media?.id || media?.mediaId || media?._id;

                            return (
                                <div
                                    key={mediaId || `media-${index}`}
                                    className="flex flex-col w-full"
                                    onMouseEnter={() => setHoveredMediaIndex(index)}
                                    onMouseLeave={() => setHoveredMediaIndex(null)}
                                >
                                    <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-gray-100 border border-[#CBD5E1] group">
                                        {isVideo ? (
                                            <video
                                                src={imageUrl}
                                                controls  // <-- shows play/pause and seek
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.poster = '/icons/video-placeholder.svg'; // fallback thumbnail
                                                }}
                                            />
                                        ) : (
                                            <img
                                                src={imageUrl}
                                                alt={fileName}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.src = '/icons/image-placeholder.svg';
                                                }}
                                            />
                                        )}

                                        {hoveredMediaIndex === index && mediaId && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteMedia(mediaId, index);
                                                }}
                                                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-all z-10"
                                                title="Remove media"
                                            >
                                                <IconX size={16} stroke={2.5} />
                                            </button>
                                        )}
                                    </div>
                                    <div className="mt-2">
                                        <p className="text-xs text-[#475569] font-medium truncate" title={fileName}>
                                            {fileName}
                                        </p>
                                        <div className="flex items-center gap-1 mt-1">
                                            <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            <span className="text-xs text-green-600 font-medium">Uploaded</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between mt-8 border-gray-200">
                <Button
                    styles={{
                        root: {
                            border: "1px solid #CBD5E1",
                            background: "white",
                            color: "#475569"
                        }
                    }}
                    leftSection={<IconArrowLeft size={16} />}
                    onClick={onBack}
                    disabled={isUploading}
                    className={classesBtn.buttonBackDraft}
                >
                    Back
                </Button>
                <div className=' flex items-center gap-3'>
                    <Button
                        styles={{
                            root: {
                                border: "1px solid #CBD5E1",
                                background: "white",
                                color: "#475569"
                            }
                        }}
                        leftSection={<IconDeviceFloppy size={16} />}
                        onClick={handleSaveAsDraft}
                        className={classesBtn.buttonBackDraft}
                        disabled={isUploading}
                    >
                        Save
                    </Button>
                    <Button
                        styles={{
                            root: {
                                border: "1px solid #10D1FC",
                                background: "#10D1FC",
                                color: "#fff"
                            }
                        }}
                        rightSection={<IconArrowRight size={16} />}
                        onClick={handleNext}
                        className={classesBtn.buttonNext}
                        disabled={isUploading || displayMediaList.length === 0}
                    >
                        Next
                    </Button>
                </div>
            </div>

            <Modal
                opened={showReloadModal}
                onClose={() => { }}
                closeOnClickOutside={false}
                closeOnEscape={false}
                centered
                radius="lg"
                size="sm"
                withCloseButton={false}
            >
                <div className="text-center px-2">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        Media Changes
                    </h3>

                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                        You have previous media data in the cache.
                        <br />
                       Do you want to continue with that?
                    </p>

                    <div className="flex justify-center gap-4">
                        <Button
                            variant="outline"
                            color="gray"
                            radius="xl"
                            onClick={handleDiscardData}
                        >
                           No, Reset
                        </Button>

                        <Button
                            color="blue"
                            radius="xl"
                            onClick={handleKeepData}
                        >
                            Yes, keep
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default MediaStep;