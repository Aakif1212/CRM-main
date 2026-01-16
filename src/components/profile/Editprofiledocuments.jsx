import React, { useState } from 'react';
import { Button } from '@mantine/core';
import { IconUpload, IconArrowRight, IconX } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { uploadFilesToAWS, validateFile } from '../../utils/awsHelper';
import { useAuth } from '../../providers/AuthProvider';
import classesBtn from '../../styles/Button.module.css';

const EditProfileDocuments = ({ onDiscard, onNext, userData, updateOnboarding, userId: propUserId, isAdminView = false }) => {
    const { user: authUser } = useAuth();
    const user = userData || authUser;
    
    // Determine if we're in admin view and get userId
    const userId = propUserId || (isAdminView && user?.id);
    
    // Get user role - for admin view, use the viewed user's role, otherwise use auth user's role
    const userRole = (isAdminView && user?.role) ? user.role : (authUser?.role || user?.role);
    const isPrivateOwner = userRole === 'private-owner';
    
    // Helper function to extract clean document name from URL
    const getCleanDocumentName = (url) => {
        if (!url) return 'Document';
        
        try {
            // Remove query parameters and hash
            const urlWithoutParams = url.split('?')[0].split('#')[0];
            // Get the filename from the path
            const filename = urlWithoutParams.split('/').pop();
            // Decode URL encoding (e.g., %20 -> space)
            const decodedName = decodeURIComponent(filename);
            
            // Remove timestamp prefix pattern (e.g., "1765518310872_" or "1765518310872")
            // Pattern: one or more digits followed by an underscore at the start
            const nameWithoutTimestamp = decodedName.replace(/^\d+_/, '');
            
            // Return the clean filename (or original if no timestamp found)
            return nameWithoutTimestamp || decodedName || 'Document';
        } catch (error) {
            // Fallback: just get the last part of the URL and try to remove timestamp
            const fallbackName = url.split('/').pop() || 'Document';
            return fallbackName.replace(/^\d+_/, '') || fallbackName;
        }
    };
    
    // Build existing documents from onboarding data
    const buildExistingDocuments = (userData) => {
        const docs = [];
        if (userData?.personalDocumentUrl) {
            docs.push({
                id: 'personal-doc',
                documentType: 'property_registration',
                documentUrl: userData.personalDocumentUrl,
                documentName: getCleanDocumentName(userData.personalDocumentUrl),
            });
        }
        if (userData?.licenseDocumentUrl) {
            docs.push({
                id: 'license-doc',
                documentType: 'license',
                documentUrl: userData.licenseDocumentUrl,
                documentName: getCleanDocumentName(userData.licenseDocumentUrl),
            });
        }
        return docs;
    };
    
    const existingDocuments = buildExistingDocuments(user);
    
    // State for new files to upload
    const [newDocuments, setNewDocuments] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [isUploadingReg, setIsUploadingReg] = useState(false);
    const [isUploadingLic, setIsUploadingLic] = useState(false);
    const [isDraggingReg, setIsDraggingReg] = useState(false);
    const [isDraggingLic, setIsDraggingLic] = useState(false);
    
    // Combine existing and new documents for display
    // If a new document of a type exists, hide existing documents of that type (replace them)
    const documentTypesWithNewDocs = new Set(newDocuments.map(doc => doc.documentType));
    const filteredExistingDocuments = existingDocuments.filter(
        doc => !documentTypesWithNewDocs.has(doc.documentType)
    );
    const allDocuments = [...filteredExistingDocuments, ...newDocuments];

    const handleFileChange = async (file, documentType) => {
        if (!file) return;

        const validation = validateFile(file, {
            maxSize: 10 * 1024 * 1024, // 10MB
            allowedTypes: ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'],
            allowedExtensions: ['.pdf', '.png', '.jpg', '.jpeg'],
        });

        if (!validation.valid) {
            notifications.show({
                title: 'Invalid File',
                message: validation.error,
                color: 'red',
            });
            return;
        }

        // Set uploading state for specific document type
        if (documentType === 'registration') {
            setIsUploadingReg(true);
        } else {
            setIsUploadingLic(true);
        }

        // Create preview URL for images
        let previewUrl = null;
        if (file.type.startsWith('image/')) {
            previewUrl = URL.createObjectURL(file);
        }

        // Upload file to AWS
        try {
            const dateTime = new Date().getTime();
            const documentUrl = await uploadFilesToAWS(
                file,
                dateTime,
                'documents',
                documentType.toLowerCase().replace(/\s+/g, '-'),
                ''
            );

            // Add to new documents array
            // If a document of this type already exists in newDocuments, remove it first (replace it)
            const docType = documentType === 'registration' ? 'property_registration' : 'license';
            const newDoc = {
                id: `temp-${Date.now()}-${Math.random()}`,
                documentType: docType,
                documentUrl: documentUrl,
                documentName: file.name,
                file: file, // Keep file reference for potential removal
                previewUrl: previewUrl, // Local preview URL for images
                isNew: true, // Flag to identify new documents
            };

            // Remove any existing new document of the same type and add the new one
            setNewDocuments(prev => {
                // Clean up preview URLs of documents being replaced
                const docsToRemove = prev.filter(doc => doc.documentType === docType);
                docsToRemove.forEach(doc => {
                    if (doc.previewUrl) {
                        URL.revokeObjectURL(doc.previewUrl);
                    }
                });
                // Remove old documents of this type and add the new one
                return [...prev.filter(doc => doc.documentType !== docType), newDoc];
            });
            
            if (documentType === 'registration') {
                setIsUploadingReg(false);
            } else {
                setIsUploadingLic(false);
            }
        } catch (error) {
            console.error('File upload failed:', error);
            // Clean up preview URL if upload fails
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
            notifications.show({
                title: 'Upload Failed',
                message: 'Failed to upload file. Please try again.',
                color: 'red',
            });
            if (documentType === 'registration') {
                setIsUploadingReg(false);
            } else {
                setIsUploadingLic(false);
            }
        }
    };

    const handleRemoveDocument = (docId) => {
        // Only remove new documents (not existing ones from API)
        // Existing documents have numeric IDs, new ones have temp IDs
        const docToRemove = newDocuments.find(doc => doc.id === docId);
        if (docToRemove && docToRemove.isNew) {
            // Clean up preview URL if it exists
            if (docToRemove.previewUrl) {
                URL.revokeObjectURL(docToRemove.previewUrl);
            }
            setNewDocuments(prev => prev.filter(doc => doc.id !== docId));
        }
    };

    const handleDragOver = (e, type) => {
        e.preventDefault();
        if (type === 'registration') {
            setIsDraggingReg(true);
        } else {
            setIsDraggingLic(true);
        }
    };

    const handleDragLeave = (e, type) => {
        e.preventDefault();
        if (type === 'registration') {
            setIsDraggingReg(false);
        } else {
            setIsDraggingLic(false);
        }
    };

    const handleDrop = (e, type) => {
        e.preventDefault();
        if (type === 'registration') {
            setIsDraggingReg(false);
        } else {
            setIsDraggingLic(false);
        }

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileChange(file, type);
        }
    };

    // Check if there are changes
    const hasChanges = () => {
        return newDocuments.length > 0;
    };

    const handleSave = async () => {
        // Check if there are any changes
        if (!hasChanges()) {
            return;
        }

        // Prepare onboarding update data
        // Map document types to onboarding fields
        let personalDocumentUrl = user?.personalDocumentUrl || null;
        let licenseDocumentUrl = user?.licenseDocumentUrl || null;
        
        // Update URLs from new documents
        newDocuments.forEach(doc => {
            if (doc.documentType === 'property_registration') {
                personalDocumentUrl = doc.documentUrl;
            } else if (doc.documentType === 'license' && !isPrivateOwner) {
                licenseDocumentUrl = doc.documentUrl;
            }
        });

        // Only call API if there are documents to save
        setIsUploading(true);

        try {
            // Prepare onboarding update data
            const updateData = {};
            
            // Only include fields that have values or are being updated
            if (personalDocumentUrl !== null) {
                updateData.personalDocumentUrl = personalDocumentUrl;
            }
            if (licenseDocumentUrl !== null && !isPrivateOwner) {
                updateData.licenseDocumentUrl = licenseDocumentUrl;
            }

            // Update onboarding data
            await updateOnboarding.mutateAsync(updateData);

            // Clear new documents after successful save
            setNewDocuments([]);
            setIsUploading(false);
            
            // Show success toast instead of navigating
            notifications.show({
                title: 'Profile Updated',
                message: 'Your documents have been updated successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Document save failed:', error);
            // Error notification is already handled by the mutation hook
            setIsUploading(false);
        }
    };

    return (
        <div className="">
            {/* Upload Sections Grid */}
            <div className="w-full mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 ">
                {/* Upload Personal Identification Document */}
                <div className="bg-white rounded-[16px] border border-[#CBD5E1] shadow-sm px-3 py-4 min-h-[221px] flex flex-col">
                    <h3 className="text-[16px] font-semibold text-[#1E293B] mb-3 truncate" title={allDocuments.filter(doc => doc.documentType === 'property_registration').length > 0 ? "Personal identification document" : "Upload your personal identification document"}>
                        {allDocuments.filter(doc => doc.documentType === 'property_registration').length > 0 
                            ? "Personal identification document"
                            : "Upload your personal identification document"
                        }
                    </h3>

                    <div
                        onDragOver={(e) => handleDragOver(e, 'registration')}
                        onDragLeave={(e) => handleDragLeave(e, 'registration')}
                        onDrop={(e) => handleDrop(e, 'registration')}
                        className={`border-2 border-dashed rounded-[20px] p-2 text-center transition-all mb-6 relative flex-1 flex flex-col ${isDraggingReg
                            ? 'border-[#10D1FC] '
                            : 'border-[#CBD5E1] '
                            }`}
                    >
                        {/* Loading Indicator */}
                        {isUploadingReg && (
                            <div className="absolute inset-0 bg-white/80  backdrop-blur-sm rounded-[20px] flex items-center justify-center z-10">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-2"></div>
                                    <div className="text-sm text-gray-600">Uploading...</div>
                                </div>
                            </div>
                        )}
                        {/* Show uploaded documents for registration inside the drag area */}
                        {allDocuments.filter(doc => doc.documentType === 'property_registration').length > 0 ? (
                            <div className="space-y-3 overflow-hidden">
                                {allDocuments
                                    .filter(doc => doc.documentType === 'property_registration')
                                    .map((doc) => (
                                        <div key={doc.id} className="relative h-[150px] flex flex-col flex-shrink-0">
                                            {/* Full Document Preview */}
                                            {(doc.previewUrl || (doc.documentUrl && (doc.documentUrl.match(/\.(jpg|jpeg|png|gif)$/i) || doc.documentName?.match(/\.(jpg|jpeg|png|gif)$/i)))) ? (
                                                <div className="relative w-full h-[120px] rounded-lg overflow-hidden border border-[#CBD5E1] bg-white flex-shrink-0 flex items-center justify-center">
                                                    <img 
                                                        src={doc.previewUrl || doc.documentUrl} 
                                                        alt={doc.documentName || 'Document preview'}
                                                        className="max-w-full max-h-full object-contain"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            if (e.target.nextSibling) {
                                                                e.target.nextSibling.style.display = 'flex';
                                                            }
                                                        }}
                                                    />
                                                    <div className="w-full h-full hidden items-center justify-center bg-gray-100">
                                                        <svg className="w-16 h-16 text-[#10D1FC]" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                                                            <path d="M14 2v6h6" fill="white" />
                                                        </svg>
                                                    </div>
                                                    {/* X icon overlay for new documents */}
                                                    {doc.isNew && (
                                                        <button
                                                            onClick={() => handleRemoveDocument(doc.id)}
                                                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors shadow-md"
                                                            disabled={isUploading}
                                                        >
                                                            <IconX size={18} className="text-white" />
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="relative w-full h-[120px] rounded-lg border border-[#CBD5E1] bg-white flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                    <svg className="w-20 h-20 text-[#10D1FC]" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                                                        <path d="M14 2v6h6" fill="white" />
                                                        <path d="M12 18v-6m-3 3l3 3 3-3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                                    </svg>
                                                    {/* X icon overlay for new documents */}
                                                    {doc.isNew && (
                                                        <button
                                                            onClick={() => handleRemoveDocument(doc.id)}
                                                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors shadow-md"
                                                            disabled={isUploading}
                                                        >
                                                            <IconX size={18} className="text-white" />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            {/* Document Name Below Preview */}
                                            <div className="mt-1 text-center flex-shrink-0 ">
                                                <div className="text-xs font-medium text-[#1E293B] truncate px-1 ">
                                                    {doc.documentName || getCleanDocumentName(doc.documentUrl)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        ) : (
                            <>
                        <div className="w-14 h-14 bg-[#10D1FC] rounded-full flex items-center justify-center mx-auto mb-3">
                            <IconUpload size={22} className="text-white" stroke={2.5} />
                        </div>
                        <h4 className="text-[14px] font-normal text-[#4B5563] ">
                            Drag files here or browse
                        </h4>
                        <p className="text-[13px] font-normal text-[#4B5563]">
                            PDF, PNG, JPG (Max 10MB)
                        </p>
                            </>
                        )}
                    </div>

                    <label htmlFor="registration-upload">
                        <div className={`w-full ${allDocuments.filter(doc => doc.documentType === 'property_registration').length > 0 ? 'bg-[#10D1FC] hover:bg-[#0DB8D9]' : 'bg-[#10D1FC] hover:bg-[#0DB8D9]'} text-white font-semibold py-2.5 px-6 rounded-full cursor-pointer flex items-center justify-center gap-2 transition-colors ${isUploadingReg ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            <IconUpload size={18} stroke={2.5} />
                            <span className='text-[15px] text-white font-bold'>
                                {allDocuments.filter(doc => doc.documentType === 'property_registration').length > 0 ? 'Replace' : 'Upload'}
                            </span>
                        </div>
                    </label>
                    <input
                        id="registration-upload"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        style={{ display: 'none' }}
                        onChange={(e) => handleFileChange(e.target.files?.[0], 'registration')}
                        disabled={isUploadingReg || isUploading}
                    />
                </div>

                {/* Upload License Document - Only show for non-private-owner users */}
                {!isPrivateOwner && (
                <div className="bg-white rounded-[16px] border border-[#CBD5E1] shadow-sm px-3 py-4 min-h-[221px] flex flex-col">
                    <h3 className="text-[16px] font-semibold text-[#1E293B] mb-3 truncate" title={allDocuments.filter(doc => doc.documentType === 'license').length > 0 ? "License document" : "Upload your license document"}>
                        {allDocuments.filter(doc => doc.documentType === 'license').length > 0 
                            ? "License document"
                            : "Upload your license document"
                        }
                    </h3>

                    <div
                        onDragOver={(e) => handleDragOver(e, 'licence')}
                        onDragLeave={(e) => handleDragLeave(e, 'licence')}
                        onDrop={(e) => handleDrop(e, 'licence')}
                        className={`border-2 border-dashed rounded-[20px] p-2 text-center transition-all mb-6 relative flex-1 flex flex-col ${isDraggingLic
                            ? 'border-[#10D1FC] '
                            : 'border-[#CBD5E1] '
                            }`}
                    >
                        {/* Loading Indicator */}
                        {isUploadingLic && (
                            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-[20px] flex items-center justify-center z-10">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-2"></div>
                                    <div className="text-sm text-gray-600">Uploading...</div>
                                </div>
                            </div>
                        )}
                        {/* Show uploaded documents for license inside the drag area */}
                        {allDocuments.filter(doc => doc.documentType === 'license').length > 0 ? (
                            <div className="space-y-3 overflow-hidden">
                                {allDocuments
                                    .filter(doc => doc.documentType === 'license')
                                    .map((doc) => (
                                        <div key={doc.id} className="relative h-[150px] flex flex-col flex-shrink-0">
                                            {/* Full Document Preview */}
                                            {(doc.previewUrl || (doc.documentUrl && (doc.documentUrl.match(/\.(jpg|jpeg|png|gif)$/i) || doc.documentName?.match(/\.(jpg|jpeg|png|gif)$/i)))) ? (
                                                <div className="relative w-full h-[120px] rounded-lg overflow-hidden border border-[#CBD5E1] bg-white flex-shrink-0 flex items-center justify-center">
                                                    <img 
                                                        src={doc.previewUrl || doc.documentUrl} 
                                                        alt={doc.documentName || 'Document preview'}
                                                        className="max-w-full max-h-full object-contain"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            if (e.target.nextSibling) {
                                                                e.target.nextSibling.style.display = 'flex';
                                                            }
                                                        }}
                                                    />
                                                    <div className="w-full h-full hidden items-center justify-center bg-gray-100">
                                                        <svg className="w-16 h-16 text-[#10D1FC]" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                                                            <path d="M14 2v6h6" fill="white" />
                                                        </svg>
                                                    </div>
                                                    {/* X icon overlay for new documents */}
                                                    {doc.isNew && (
                                                        <button
                                                            onClick={() => handleRemoveDocument(doc.id)}
                                                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors shadow-md"
                                                            disabled={isUploading}
                                                        >
                                                            <IconX size={18} className="text-white" />
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="relative w-full h-[120px] rounded-lg border border-[#CBD5E1] bg-white flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                    <svg className="w-20 h-20 text-[#10D1FC]" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                                                        <path d="M14 2v6h6" fill="white" />
                                                        <path d="M12 18v-6m-3 3l3 3 3-3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                                    </svg>
                                                    {/* X icon overlay for new documents */}
                                                    {doc.isNew && (
                                                        <button
                                                            onClick={() => handleRemoveDocument(doc.id)}
                                                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors shadow-md"
                                                            disabled={isUploading}
                                                        >
                                                            <IconX size={18} className="text-white" />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            {/* Document Name Below Preview */}
                                            <div className="mt-1 text-center flex-shrink-0 min-h-[30px]">
                                                <div className="text-xs font-medium text-[#1E293B] truncate px-1 ">
                                                    {doc.documentName || getCleanDocumentName(doc.documentUrl)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        ) : (
                            <>
                        <div className="w-14 h-14 bg-[#10D1FC] rounded-full flex items-center justify-center mx-auto mb-3">
                            <IconUpload size={22} className="text-white" stroke={2.5} />
                        </div>
                        <h4 className="text-[14px] font-normal text-[#4B5563] ">
                            Drag files here or browse
                        </h4>
                        <p className="text-[13px] font-normal text-[#4B5563]">
                            PDF, PNG, JPG (Max 10MB)
                        </p>
                            </>
                        )}
                    </div>

                    <label htmlFor="licence-upload">
                        <div className={`w-full ${allDocuments.filter(doc => doc.documentType === 'license').length > 0 ? 'bg-[#10D1FC] hover:bg-[#0DB8D9]' : 'bg-[#10D1FC] hover:bg-[#0DB8D9]'} text-white font-semibold py-2.5 px-6 rounded-full cursor-pointer flex items-center justify-center gap-2 transition-colors ${isUploadingLic ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            <IconUpload size={18} stroke={2.5} />
                            <span className='text-[15px] text-white font-bold'>
                                {allDocuments.filter(doc => doc.documentType === 'license').length > 0 ? 'Replace' : 'Upload'}
                            </span>
                        </div>
                    </label>
                    <input
                        id="licence-upload"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        style={{ display: 'none' }}
                        onChange={(e) => handleFileChange(e.target.files?.[0], 'license')}
                        disabled={isUploadingLic || isUploading}
                    />
                </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="max-w-[1400px] mx-auto flex justify-end gap-4">
                <Button
                    onClick={onDiscard}
                    disabled={isUploading}
                    variant="subtle"
                    styles={{
                        root: {
                            border: "1px solid #CBD5E1",
                            background: "white",
                            color: "#475569"
                        }
                    }}
                    className={classesBtn.buttonBackDraft}
                >
                    Discard
                </Button>

                <Button
                    onClick={handleSave}
                    disabled={isUploading || !hasChanges()}
                    loading={isUploading}
                    styles={{
                        root: {
                            border: "1px solid #10D1FC",
                            background: "#10D1FC",
                            color: "#fff",
                            '&:disabled': {
                                backgroundColor: '#E2E8F0',
                                borderColor: '#E2E8F0',
                                color: '#94A3B8',
                                cursor: 'not-allowed'
                            }
                        }
                    }}
                    className={classesBtn.buttonNext}
                    rightSection={<IconArrowRight size={18} />}
                >
                    Save
                </Button>
            </div>
        </div>
    );
};

export default EditProfileDocuments;