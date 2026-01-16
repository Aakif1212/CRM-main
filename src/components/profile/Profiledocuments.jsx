import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoDownloadOutline } from 'react-icons/io5';
import { useAuth } from '../../providers/AuthProvider';
import pandaImage from '../../assets/image.png';

const ProfileDocuments = ({ user: propUser, userId: propUserId, isAdminView = false }) => {
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    
    const userRole = propUser?.role || authUser?.role;
    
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
    
    // Build documents array from onboarding data
    // Map onboarding fields to document structure
    const buildDocumentsFromOnboarding = (userData) => {
        const documents = [];
        
        // Personal Document (Property Registration)
        if (userData?.personalDocumentUrl) {
            documents.push({
                id: 'personal-doc',
                documentType: 'property_registration',
                documentUrl: userData.personalDocumentUrl,
                documentName: getCleanDocumentName(userData.personalDocumentUrl),
            });
        }
        
        // License Document
        if (userData?.licenseDocumentUrl) {
            documents.push({
                id: 'license-doc',
                documentType: 'license',
                documentUrl: userData.licenseDocumentUrl,
                documentName: getCleanDocumentName(userData.licenseDocumentUrl),
            });
        }
        
        // Company Logo (if needed)
     
        
        return documents;
    };
    
    // Get documents from onboarding data
    const documents = buildDocumentsFromOnboarding(propUser);

    // Check if there are any documents
    const hasDocuments = documents && documents.length > 0;
    
    // No loading/error states needed since we're using prop data
    const isLoading = false;
    const error = null;

    // Get edit profile route based on user role
    const getEditProfileRoute = () => {
        switch (userRole) {
            case 'agent':
                return '/agent/edit-profile';
            case 'developer':
                return '/developer/edit-profile';
            case 'private-owner':
                return '/private-owner/edit-profile';
            default:
                return '/agent/edit-profile';
        }
    };

    const handleAddDocuments = () => {
        // Navigate to edit profile with documents tab active using location state
        if (isAdminView && userId) {
            navigate(`/superadmin/users/${userId}/edit-profile`, {
                state: { activeTab: 'documents' }
            });
        } else {
            navigate(getEditProfileRoute(), {
                state: { activeTab: 'documents' }
            });
        }
    };

    const handlePreview = (url) => {
        // Open document in new tab for preview
        if (url) {
            window.open(url, '_blank');
        }
    };

    const handleDownload = async (url, documentName) => {
        // Actually download the document file
        if (!url) return;

        try {
            // Fetch the file
            const response = await fetch(url);
            const blob = await response.blob();
            
            // Create a temporary URL for the blob
            const blobUrl = window.URL.createObjectURL(blob);
            
            // Create a temporary anchor element
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = documentName || getFileNameFromUrl(url);
            
            // Append to body, click, and remove
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Clean up the blob URL
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Download failed:', error);
            // Fallback to opening in new tab if download fails
            window.open(url, '_blank');
        }
    };

    const getFileNameFromUrl = (url) => {
        if (!url) return 'Document';
        return getCleanDocumentName(url);
    };

    const getDocumentTypeLabel = (documentType) => {
        const typeMap = {
            'property_registration': 'Personal Identification Document',
            'license': 'License Document',
            'company_logo': 'Company Logo',
            'license_document': 'License Document',
        };
        return typeMap[documentType] || documentType || 'Document';
    };

    // Format file size helper
    const formatFileSize = (bytes) => {
        if (!bytes) return '2.4 MB';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    // Get file size from URL
    const [fileSizes, setFileSizes] = useState({});
    
    useEffect(() => {
        const fetchFileSizes = async () => {
            const sizes = {};
            for (const doc of documents) {
                if (doc.documentUrl) {
                    try {
                        const response = await fetch(doc.documentUrl, { method: 'HEAD' });
                        const contentLength = response.headers.get('content-length');
                        if (contentLength) {
                            sizes[doc.id] = formatFileSize(parseInt(contentLength));
                        } else {
                            sizes[doc.id] = '2.4 MB'; // Default
                        }
                    } catch (error) {
                        sizes[doc.id] = '2.4 MB'; // Default on error
                    }
                }
            }
            setFileSizes(sizes);
        };
        
        if (documents.length > 0) {
            fetchFileSizes();
        }
    }, [documents]);

    // Format date
    const formatDate = (date) => {
        if (!date) {
            // Default to current date or a placeholder
            const now = new Date();
            return now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
        if (date instanceof Date) {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
        return date;
    };

    // Show loading state
    if (isLoading) {
        return (
            <div className="flex pt-10 justify-center h-screen">
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
                <div className="text-lg text-gray-600">Loading Buildings...</div>
            </div>
        </div>
        );
    }


    // Empty state - show panda image and Add Documents button
    if (!hasDocuments) {
        return (
            <div className="flex flex-col items-center justify-center bg-white rounded-[16px] border border-[#CBD5E1] shadow-sm px-3 py-20">
                <img 
                    src={pandaImage} 
                    alt="Add Documents" 
                    className="w-30 h-40 mb-4"
                />
                <p className=' text-[15px] font-bold'>"Oops! No Documents found."</p>
                <button
                    onClick={handleAddDocuments}
                    className="bg-[#10D1FC] text-white mt-4 px-6 py-3 rounded-full flex items-center gap-2 hover:bg-[#0DB8D9] transition-colors"
                >
                    <span className="text-xl font-bold">+</span>
                    <span className="text-[15px] font-semibold">Add Documents</span>
                </button>
            </div>
        );
    }

    // Show documents if they exist
    return (
        <div className="">
            {/* Documents Grid */}
            <div className="w-full mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
                {documents.map((document) => {
                    const fileName = document.documentName || getFileNameFromUrl(document.documentUrl);
                    const fileSize = fileSizes[document.id] || '2.4 MB';
                    const fileDate = formatDate();
                    
                    return (
                        <div key={document.id} className="bg-white rounded-xl shadow-md px-4 py-4 flex flex-col">
                            {/* Title */}
                            <h3 className="text-md font-bold text-[#1F2937] mb-4 ">
                            {getDocumentTypeLabel(document.documentType)}
                        </h3>

                            {/* File Info Section - Light Blue Background */}
                            <div className="bg-[#EBFEFF] border border-[#5DE8FF] rounded-lg px-6 py-6 mb-4">
                                <div className="flex items-center gap-3">
                                    {/* PDF Icon */}
                                    <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                                        <div className="relative w-8 h-8">
                                            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
                                                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" fill="#10D1FC" />
                                                <path d="M14 2v6h6" fill="#0DB8D9" />
                                        </svg>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span className="text-white text-[6px] font-bold leading-none">PDF</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* File Name and Metadata */}
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-[#1E293B] text-[12px] leading-tight truncate mb-1">
                                            {fileName}
                                        </div>
                                        <div className="text-[10px] text-[#64748B]">
                                            {fileSize} • {fileDate}
                                        </div>
                                    </div>
                                </div>
                                        </div>

                            {/* Download Button */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownload(document.documentUrl, document.documentName);
                                }}
                                className="w-full bg-white border border-[#D1D5DB] rounded-lg py-3 px-4 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                            >
                                <IoDownloadOutline className="w-5 h-5 text-[#374151]" />
                                <span className='text-[#374151] font-bold text-[15px]'>Download</span>
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProfileDocuments;
