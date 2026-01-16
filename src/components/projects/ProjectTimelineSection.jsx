import React, { useMemo } from 'react';
import { IconCheck, IconClock, IconCircle, IconEdit, IconBolt } from '@tabler/icons-react';
import { FiFileText } from 'react-icons/fi';
import { Check } from 'lucide-react';

const ProjectTimelineSection = ({ timeline = [], setActiveStep }) => {
    // Merge milestones with same type and displayOrder (same logic as TimeLineStep)
    const mergedTimeline = useMemo(() => {
        if (!timeline?.length) return [];

        // Group milestones by milestoneType (merge ALL milestones of same type regardless of displayOrder)
        const groupedMilestones = {};
        
        timeline.forEach((milestone) => {
            const key = milestone.milestoneType;
            
            if (!groupedMilestones[key]) {
                groupedMilestones[key] = [];
            }
            
            groupedMilestones[key].push(milestone);
        });
        
        // Merge milestones with same type
        const mergedMilestones = {};
        Object.keys(groupedMilestones).forEach((key) => {
            const milestonesToMerge = groupedMilestones[key];
            
            // Find the highest displayOrder for sorting purposes
            const displayOrders = milestonesToMerge.map(m => m.displayOrder ?? 0);
            const latestDisplayOrder = Math.max(...displayOrders);
            
            // Merge all documents (avoid duplicates by URL)
            const allDocuments = [];
            const seenUrls = new Set();
            milestonesToMerge.forEach((m) => {
                if (Array.isArray(m.documents)) {
                    m.documents.forEach((doc) => {
                        const url = doc.url || doc.fileUrl || doc.documentUrl || '';
                        if (url && !seenUrls.has(url)) {
                            seenUrls.add(url);
                            allDocuments.push({
                                label: doc.label || doc.documentName || '',
                                url: url
                            });
                        }
                    });
                }
            });
            
            // Merge all fields (prefer non-empty values, then most recent)
            const mergedFields = {};
            [...milestonesToMerge].reverse().forEach((m) => {
                if (m.fields && typeof m.fields === 'object') {
                    Object.keys(m.fields).forEach((fieldKey) => {
                        const value = m.fields[fieldKey];
                        // Only set if not already set, or if current value is empty/null and new value is not
                        if (!(fieldKey in mergedFields)) {
                            mergedFields[fieldKey] = value;
                        } else if ((mergedFields[fieldKey] === null || mergedFields[fieldKey] === undefined || mergedFields[fieldKey] === '') 
                                 && value !== null && value !== undefined && value !== '') {
                            mergedFields[fieldKey] = value;
                        } else if (value !== null && value !== undefined && value !== '') {
                            // Prefer non-empty values
                            mergedFields[fieldKey] = value;
                        }
                    });
                }
            });
            
            // Use the milestone with the most complete data (most documents, or latest)
            const bestMilestone = milestonesToMerge.reduce((best, current) => {
                const bestDocCount = Array.isArray(best.documents) ? best.documents.length : 0;
                const currentDocCount = Array.isArray(current.documents) ? current.documents.length : 0;
                return currentDocCount > bestDocCount ? current : best;
            });
            
            mergedMilestones[key] = {
                id: bestMilestone.id,
                milestoneType: bestMilestone.milestoneType,
                milestoneName: bestMilestone.milestoneName,
                status: bestMilestone.status || "Pending",
                // Prefer fields.progressPercentage if available, otherwise use milestone.progressPercentage
                progressPercentage: mergedFields.progressPercentage ?? bestMilestone.progressPercentage,
                fields: mergedFields,
                documents: allDocuments.filter(doc => doc.url && doc.label),
                displayOrder: latestDisplayOrder,
            };
        });
        
        // Define the expected order of milestones (same as TimeLineStep)
        const milestoneOrder = [
            'Land Acquisition',
            'Designing & Planning',
            'Permits & Approval',
            'Construction Start',
            'Construction Progress',
            'Completion/Handover'
        ];
        
        // Convert to array and sort by displayOrder first, then by template order
        const timelineArray = Object.values(mergedMilestones);
        timelineArray.sort((a, b) => {
            // First sort by displayOrder
            const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
            if (orderDiff !== 0) return orderDiff;
            
            // If displayOrder is same, sort by template order
            const aIndex = milestoneOrder.indexOf(a.milestoneType);
            const bIndex = milestoneOrder.indexOf(b.milestoneType);
            return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
        });
        
        return timelineArray;
    }, [timeline]);
    const getStatusIcon = (status) => {
        if (status === 'Completed') {
            return <IconCheck className="w-5 h-5 text-green-500" strokeWidth={3} />;
        } else if (status === 'In Progress') {
            return <IconClock className="w-5 h-5 text-yellow-500" strokeWidth={2} />;
        } else {
            // Empty circle for pending/not started
            return null;
        }
    };

    const getStatusColor = (status) => {
        if (status === 'Completed') return 'border-green-500 bg-green-50';
        if (status === 'In Progress') return 'border-yellow-500 bg-yellow-50';
        return 'border-gray-300 bg-white';
    };

    const getLineColor = (status) => {
        if (status === 'Completed') return 'bg-green-500';
        if (status === 'In Progress') return 'bg-yellow-500';
        return 'bg-gray-300';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).replace(/\//g, '/');
    };

    const getDateRange = (milestone) => {
        const startDate = milestone.fields?.startDate;
        const completionDate = milestone.fields?.completionDate;

        if (startDate && completionDate) {
            return `${formatDate(startDate)} - ${formatDate(completionDate)}`;
        } else if (completionDate) {
            return formatDate(completionDate);
        }
        return '';
    };

    const getDisplayInfo = (milestone) => {
        const { milestoneType, fields } = milestone;

        switch (milestoneType) {
            case 'Land Acquisition':
                return fields?.plotNumber ? `#${fields.plotNumber}` : '';
            case 'Permits & Approval':
                return fields?.permitNumber ? `#${fields.permitNumber}` : '';
            case 'Construction Start':
            case 'Completion/Handover':
                return fields?.plannedBudget || fields?.finalCostReport
                    ? `$${fields.plannedBudget || fields.finalCostReport}`
                    : '';
            // case 'Construction Progress':
            //     return fields?.stageName || '';
            default:
                return '';
        }
    };

    const getAdditionalInfo = (milestone) => {
        const { milestoneType, fields } = milestone;

        if (milestoneType === 'Designing & Planning' && fields?.architectName) {
            return fields.architectName;
        }
        if (milestoneType === 'Permits & Approval' && fields?.approvalAuthorityName) {
            return fields.approvalAuthorityName;
        }
        if ((milestoneType === 'Construction Start' || milestoneType === 'Completion/Handover') && fields?.contractorName) {
            return fields.contractorName;
        }
        if (milestoneType === 'Construction Progress' && fields?.stageName) {
            return fields.stageName;
        }
        return '';
    };

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mt-3">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                    <h3 className="text-[22px] font-bold text-[#1E293B]">Timeline</h3>
                </div>

                {setActiveStep && (
                    <button
                        onClick={() => setActiveStep(6)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <IconEdit className="w-5 h-5 text-[#10D1FC]" />
                    </button>
                )}
            </div>

            {/* Timeline Items */}
            <div className="space-y-3">
                {mergedTimeline.map((milestone, index) => {
                    const isLast = index === mergedTimeline.length - 1;
                    const dateRange = getDateRange(milestone);
                    const displayInfo = getDisplayInfo(milestone);
                    const additionalInfo = getAdditionalInfo(milestone);
                    const isInProgress = milestone.status === 'In Progress';
                    const lineColor = getLineColor(milestone.status);
                    
                    // Get progress value from both possible locations
                    // Check fields.progressPercentage first since that's where it's stored in the API
                    // Also check milestone.progressPercentage as fallback
                    const progressValue = milestone.fields?.progressPercentage ?? milestone.progressPercentage;
                    // Convert to number, ensuring it's a valid number and not NaN
                    let progressNum = null;
                    if (progressValue != null && progressValue !== '' && progressValue !== undefined) {
                        // Handle both string and number values
                        const num = typeof progressValue === 'string' ? parseFloat(progressValue) : Number(progressValue);
                        if (!isNaN(num) && isFinite(num) && num >= 0 && num <= 100) {
                            progressNum = num;
                        }
                    }
                    // Check milestone type with case-insensitive comparison and handle variations
                    const isConstructionProgress = milestone.milestoneType === 'Construction Progress' || 
                                                   milestone.milestoneType === 'ConstructionProgress' ||
                                                   milestone.milestoneName?.includes('Construction Progress');

                    return (
                        <div key={milestone.id} className="flex gap-4 relative">
                            {/* Icon and Line */}
                            <div className="flex flex-col items-center flex-shrink-0">
                                <div className={`w-6 h-6 rounded-full border-2 ${getStatusColor(milestone.status)} flex items-center justify-center z-10`}>
                                    {getStatusIcon(milestone.status)}
                                </div>
                                {!isLast && (
                                    <div 
                                        className={`w-0.5 flex-1 mt-2 ${lineColor}`} 
                                        style={{ minHeight: '80px' }}
                                    ></div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 bg-gray-50 border border-gray-200 p-4 rounded-lg mb-4">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex-1">
                                        <h4 className="text-base font-semibold text-[#1A1D23] mb-1">
                                            {milestone.milestoneName}
                                        </h4>
                                        {displayInfo && (
                                            <p className="text-sm text-[#666778] font-normal mt-1">{displayInfo}</p>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end text-right ml-4">
                                        {dateRange && (
                                            <span className="text-sm text-[#1E293B] font-normal whitespace-nowrap mb-1">
                                                {dateRange}
                                            </span>
                                        )}
                                        {additionalInfo && (
                                            <p className="text-sm text-[#1E293B] font-normal">{additionalInfo}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Documents */}
                                {milestone.documents && milestone.documents.length > 0 && (
                                    <div className="flex flex-wrap gap-3 mb-3">
                                        {milestone.documents.map((doc, docIndex) => (
                                            <div key={docIndex} className="flex items-center gap-1.5">
                                                <FiFileText className="w-4 h-4 text-[#334155]" />
                                                <span className="text-sm text-[#334155] font-medium">{doc.label}</span>
                                                <div className="w-3 h-3 flex items-center justify-center text-white rounded-full bg-green-500">
                                                    <Check size={10} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Progress Bar for Construction Progress */}
                                {isConstructionProgress && (
                                    <div className="mt-3">
                                        {progressNum != null ? (
                                            <>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-xs font-medium text-[#64748B]">Progress</span>
                                                    <span className="text-xs font-semibold text-[#334155]">
                                                        {progressNum}%
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-300 ${
                                                            isInProgress ? 'bg-yellow-500' : 'bg-green-500'
                                                        }`}
                                                        style={{ 
                                                            width: `${Math.max(0, Math.min(100, progressNum || 0))}%`,
                                                            minWidth: (progressNum || 0) > 0 ? '2px' : '0px'
                                                        }}
                                                    ></div>
                                                </div>
                                                {isInProgress && (
                                                    <div className="flex items-center gap-1.5 mt-2">
                                                        <IconBolt className="w-3 h-3 text-yellow-500" strokeWidth={2.5} />
                                                        <span className="text-xs text-yellow-600 font-medium bg-yellow-100 px-2 py-0.5 rounded-full">
                                                            In Progress
                                                        </span>
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <div className="text-xs text-gray-400 italic">Progress not set</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProjectTimelineSection;