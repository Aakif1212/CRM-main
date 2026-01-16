import React, { useState, useEffect, useMemo } from 'react';
import { IconEdit, IconChevronUp, IconChevronDown, IconEye, IconTrash } from '@tabler/icons-react';
import { FiFileText } from 'react-icons/fi';

const ProjectDocumentSection = ({ documents = [], setActiveStep }) => {
    const [collapsedSections, setCollapsedSections] = useState({});

    // Ensure documents is an array and handle different data structures
    const documentsArray = useMemo(() => {
        // Handle different possible structures
        if (!documents) return [];
        
        // If it's already an array, use it
        if (Array.isArray(documents)) {
            return documents;
        }
        
        // If it has a data property that's an array
        if (documents?.data && Array.isArray(documents.data)) {
            return documents.data;
        }
        
        // If it's an object with status and data
        if (documents?.status === 200 && Array.isArray(documents.data)) {
            return documents.data;
        }
        
        return [];
    }, [documents]);

    // Debug: Log documents to help identify issues
    useEffect(() => {
        console.log('ProjectDocumentSection - Raw documents prop:', documents);
        console.log('ProjectDocumentSection - Processed documentsArray:', documentsArray);
        console.log('ProjectDocumentSection - Documents count:', documentsArray.length);
        
        if (documentsArray.length > 0) {
            console.log('ProjectDocumentSection - First document sample:', documentsArray[0]);
        }
    }, [documents, documentsArray]);

    // Group documents by category
    const groupedDocuments = {
        'Company Identity Verification Documents': [],
        'Project Verification': []
    };

    // Categorize documents based on their type
    documentsArray.forEach(doc => {
        // Skip invalid documents - check for both documentName and fileUrl
        if (!doc) {
            console.warn('ProjectDocumentSection - Skipping invalid document:', doc);
            return;
        }
        
        // Get document name - try multiple possible property names
        const docName = doc.documentName || doc.name || doc.label || '';
        const docUrl = doc.fileUrl || doc.url || doc.file || '';
        
        // Skip if no name and no URL (completely invalid)
        if (!docName && !docUrl) {
            console.warn('ProjectDocumentSection - Skipping document with no name or URL:', doc);
            return;
        }
        
        // Trim and normalize the document name
        const name = docName.trim().toLowerCase();
        
        // Categorize based on document name
        if (name.includes('land') || name.includes('ownership') ||
            name.includes('planning') || name.includes('approval') ||
            name.includes('approvals')) {
            groupedDocuments['Company Identity Verification Documents'].push({
                ...doc,
                documentName: docName || getFileName(docUrl),
                fileUrl: docUrl
            });
        } else {
            groupedDocuments['Project Verification'].push({
                ...doc,
                documentName: docName || getFileName(docUrl),
                fileUrl: docUrl
            });
        }
    });

    const toggleSection = (section) => {
        setCollapsedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const formatFileSize = (url) => {
        // Mock file size - in real app, you'd get this from the server
        return '28.50 KB';
    };

    const getFileName = (url) => {
        if (!url) return 'Unknown file';
        const parts = url.split('/');
        const fileName = parts[parts.length - 1];
        // Remove timestamp prefix if present (e.g., "1763614799031_")
        return fileName.replace(/^\d+_/, '');
    };

    const handleView = (url) => {
        window.open(url, '_blank');
    };

    const handleDelete = (docId) => {
        // Handle delete logic
        console.log('Delete document:', docId);
    };

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mt-3">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                    <h3 className="text-[22px] font-bold text-[#1E293B]">Documents</h3>
                </div>

                <div className="flex items-center gap-2">
                    {setActiveStep && (
                        <div
                            onClick={() => setActiveStep(7)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                        >
                            <IconEdit className="w-5 h-5 text-[#10D1FC]" />
                        </div>
                    )}
                    {/* <div
                        onClick={() => toggleSection('all')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        {collapsedSections['all'] ? (
                            <IconChevronDown className="w-5 h-5 text-[#334155]" />
                        ) : (
                            <IconChevronUp className="w-5 h-5 text-[#334155]" />
                        )}
                    </div> */}
                </div>
            </div>

            {!collapsedSections['all'] && (
                <div className="space-y-3">
                    {/* Company Identity Verification Documents */}
                    {groupedDocuments['Company Identity Verification Documents'].length > 0 && (
                        <div>
                            <h4 className="text-base font-semibold text-[#334155] mb-3">
                                Company Identity Verification Documents
                            </h4>
                            <div className="space-y-2">
                                {groupedDocuments['Company Identity Verification Documents'].map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="flex items-center justify-between px-4 py-2 border border-[#E2E8F0] rounded-lg hover:border-[#10D1FC] transition-colors"
                                    >
                                        <div className="flex items-center gap-3 flex-1">
                                            <FiFileText className="w-5 h-5 text-[#10D1FC] flex-shrink-0" />
                                            <span className="text-sm text-[#334155] truncate" title={doc.documentName}>
                                                {doc.documentName || getFileName(doc.fileUrl)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            {/* <div className="flex items-center gap-2 text-sm text-[#64748B]">
                                                <FiFileText className="w-4 h-4" />
                                                <span>{formatFileSize(doc.fileUrl)}</span>
                                            </div> */}
                                            <div className="flex items-center gap-2">
                                                <div
                                                    onClick={() => handleView(doc.fileUrl)}
                                                    className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                                                    title="View document"
                                                >
                                                    <IconEye className="w-5 h-5 text-[#64748B]" />
                                                </div>
                                                <div
                                                    onClick={() => handleDelete(doc.id)}
                                                    className="p-1.5 hover:bg-red-50 rounded transition-colors"
                                                    title="Delete document"
                                                >
                                                    <IconTrash className="w-5 h-5 text-[#EF4444]" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Project Verification */}
                    {groupedDocuments['Project Verification'].length > 0 && (
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-base font-semibold text-[#334155]">
                                    Project Verification
                                </h4>
                                {setActiveStep && (
                                    <div
                                        onClick={() => setActiveStep(7)}
                                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                    >
                                        <IconEdit className="w-5 h-5 text-[#10D1FC]" />
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                {groupedDocuments['Project Verification'].map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="flex items-center justify-between px-4 py-2 border border-[#E2E8F0] rounded-lg hover:border-[#10D1FC] transition-colors"
                                    >
                                        <div className="flex items-center gap-3 flex-1">
                                            <FiFileText className="w-5 h-5 text-[#10D1FC] flex-shrink-0" />
                                            <span className="text-sm text-[#334155] truncate" title={doc.documentName}>
                                                {doc.documentName || getFileName(doc.fileUrl)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            {/* <div className="flex items-center gap-2 text-sm text-[#64748B]">
                                                <FiFileText className="w-4 h-4" />
                                                <span>{formatFileSize(doc.fileUrl)}</span>
                                            </div> */}
                                            <div className="flex items-center gap-2">
                                                <div
                                                    onClick={() => handleView(doc.fileUrl)}
                                                    className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                                                    title="View document"
                                                >
                                                    <IconEye className="w-5 h-5 text-[#64748B] cursor-pointer" />
                                                </div>
                                                <div
                                                    onClick={() => handleDelete(doc.id)}
                                                    className="p-1.5 hover:bg-red-50 rounded transition-colors"
                                                    title="Delete document"
                                                >
                                                    <IconTrash className="w-5 h-5 text-[#EF4444] cursor-pointer" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Show uncategorized documents if any */}
                    {documentsArray.length > 0 && 
                     groupedDocuments['Company Identity Verification Documents'].length === 0 &&
                     groupedDocuments['Project Verification'].length === 0 && (
                        <div>
                            <h4 className="text-base font-semibold text-[#334155] mb-3">
                                Documents
                            </h4>
                            <div className="space-y-2">
                                {documentsArray.map((doc, index) => {
                                    const docName = doc.documentName || doc.name || doc.label || getFileName(doc.fileUrl || doc.url || doc.file);
                                    const docUrl = doc.fileUrl || doc.url || doc.file;
                                    
                                    if (!docUrl) return null;
                                    
                                    return (
                                        <div
                                            key={doc.id || doc.documentId || index}
                                            className="flex items-center justify-between px-4 py-2 border border-[#E2E8F0] rounded-lg hover:border-[#10D1FC] transition-colors"
                                        >
                                            <div className="flex items-center gap-3 flex-1">
                                                <FiFileText className="w-5 h-5 text-[#10D1FC] flex-shrink-0" />
                                                <span className="text-sm text-[#334155] truncate" title={docName}>
                                                    {docName}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                {/* <div className="flex items-center gap-2 text-sm text-[#64748B]">
                                                    <FiFileText className="w-4 h-4" />
                                                    <span>{formatFileSize(docUrl)}</span>
                                                </div> */}
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        onClick={() => handleView(docUrl)}
                                                        className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                                                        title="View document"
                                                    >
                                                        <IconEye className="w-5 h-5 text-[#64748B] cursor-pointer" />
                                                    </div>
                                                    <div
                                                        onClick={() => handleDelete(doc.id || doc.documentId)}
                                                        className="p-1.5 hover:bg-red-50 rounded transition-colors"
                                                        title="Delete document"
                                                    >
                                                        <IconTrash className="w-5 h-5 text-[#EF4444] cursor-pointer" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Empty state */}
                    {documentsArray.length === 0 && (
                            <div className="text-center py-8 text-[#64748B]">
                                <FiFileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p className="text-sm">No documents uploaded yet</p>
                            </div>
                        )}
                </div>
            )}
        </div>
    );
};

export default ProjectDocumentSection;