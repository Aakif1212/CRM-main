import { useEffect, useRef } from "react";
import { MdOutlinePinDrop } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { useQueryClient } from "@tanstack/react-query";

const DraftCard = ({ listing, onDiscard, onRefetch }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const role = user?.role || 'superadmin';
    const typeLabel = listing.listingType === "project" ? "Project" : "Listing";
    const typeColor = listing.listingType === "project" ? "bg-orange-500" : "bg-green-500";
    
    // Define steps based on listing type (matching CreateListing.jsx and UploadProject.jsx)
    const listingSteps = [
        { label: "Location", stepNumber: 1 },
        { label: "Media", stepNumber: 2 },
        { label: "Overview", stepNumber: 3 },
        { label: "View", stepNumber: 4 },
        { label: "Rooms", stepNumber: 5 },
        { label: "The building", stepNumber: 6 },
        { label: "Stay types", stepNumber: 7 },
        { label: "Documents", stepNumber: 8 },
        { label: "Publish", stepNumber: 9 },
    ];
    
    const projectSteps = [
        { label: "Basic", stepNumber: 1 },
        { label: "Media", stepNumber: 2 },
        { label: "Overview", stepNumber: 3 },
        { label: "The Building", stepNumber: 4 },
        { label: "View", stepNumber: 5 },
        { label: "Units", stepNumber: 6 },
        { label: "Timeline", stepNumber: 7 },
        { label: "Documents", stepNumber: 8 },
        { label: "Publish", stepNumber: 9 },
    ];
    
    const steps = listing.listingType === "project" ? projectSteps : listingSteps;
    const totalSteps = steps.length;
    
    // Get current step (1-indexed) from listing, default to 1 if not set
    const currentStep = listing.currentStep || 1;
    
    // Calculate progress using the same formula as CreateListing/UploadProject
    // activeStep is 0-indexed, so convert currentStep (1-indexed) to 0-indexed
    const currentStepIndex = currentStep - 1;
    const progress = Math.round((currentStepIndex / (totalSteps - 1)) * 100);
    
    // Get completed steps
    const completedSteps = listing.completedSteps || [];
    
    // Find next step - first incomplete step or current step if not completed
    const getNextStep = () => {
        // If current step is not completed, that's the next step
        if (!completedSteps.includes(currentStep) && currentStep <= totalSteps) {
            return steps[currentStep - 1]?.label || "Continue";
        }
        
        // Otherwise, find the first incomplete step after current step
        for (let i = currentStep; i <= totalSteps; i++) {
            if (!completedSteps.includes(i)) {
                return steps[i - 1]?.label || "Continue";
            }
        }
        
        // If all steps are completed, show "Publish" or "Complete"
        return "Publish";
    };
    
    const nextStep = getNextStep();
    
    // Check if a step is completed (steps are 1-9)
    const isStepCompleted = (stepNumber) => {
        return completedSteps.includes(stepNumber);
    };
    
    // Check if a step is the current step
    const isCurrentStep = (stepNumber) => {
        return stepNumber === currentStep;
    };

    // Track completedSteps and currentStep changes and trigger refetch
    const queryClient = useQueryClient();
    const prevCompletedStepsRef = useRef(JSON.stringify(completedSteps.sort()));
    const prevCurrentStepRef = useRef(currentStep);
    const listingIdRef = useRef(listing?.id);
    const isMountedRef = useRef(false);

    // REMOVED: Don't invalidate on mount - this causes multiple API calls
    // Each DraftCard was invalidating queries on mount, causing 12 calls for 12 cards
    // useEffect(() => {
    //     if (!isMountedRef.current) {
    //         isMountedRef.current = true;
    //         queryClient.invalidateQueries({ 
    //             queryKey: ['properties'],
    //             exact: false 
    //         });
    //         if (onRefetch) {
    //             onRefetch();
    //         }
    //     }
    // }, []); // Only run on mount

    // Track changes in completedSteps and currentStep
    useEffect(() => {
        // Only track changes if this is the same listing
        if (listingIdRef.current !== listing?.id) {
            // New listing, reset refs
            listingIdRef.current = listing?.id;
            prevCompletedStepsRef.current = JSON.stringify(completedSteps.sort());
            prevCurrentStepRef.current = currentStep;
            return;
        }

        // Sort completedSteps for consistent comparison
        const sortedCompletedSteps = [...completedSteps].sort();
        const currentCompletedStepsStr = JSON.stringify(sortedCompletedSteps);
        const completedStepsChanged = prevCompletedStepsRef.current !== currentCompletedStepsStr;
        const currentStepChanged = prevCurrentStepRef.current !== currentStep;

        if (completedStepsChanged || currentStepChanged) {
            // Update refs
            prevCompletedStepsRef.current = currentCompletedStepsStr;
            prevCurrentStepRef.current = currentStep;

            // Only invalidate if data actually changed (not on mount)
            queryClient.invalidateQueries({ 
                queryKey: ['properties'],
                exact: false 
            });

            // Also call onRefetch callback if provided
            if (onRefetch) {
                onRefetch();
            }
        }
    }, [listing?.id, completedSteps, currentStep, queryClient, onRefetch]);

    // Handle Continue Uploading - Navigate to edit page
    const handleContinueUploading = () => {
        const listingId = listing.id;
        const isProject = listing.listingType === 'project' || listing.developer;
        
        if (role === 'superadmin') {
            const userId = listing.userId || listing.owner?.id;
            if (isProject) {
                if (userId) {
                    navigate(`/superadmin/users/${userId}/upload-project?id=${listingId}&mode=edit`);
                } else {
                    navigate(`/superadmin/edit-project?id=${listingId}&mode=edit`);
                }
            } else {
                if (userId) {
                    navigate(`/superadmin/users/${userId}/create-listing?id=${listingId}&mode=edit`);
                } else {
                    navigate(`/superadmin/edit-listing?id=${listingId}&mode=edit`);
                }
            }
        } else {
            // For individual users
            if (isProject) {
                if (role === 'developer') {
                    navigate(`/developer/upload-project?id=${listingId}&mode=edit`);
                } else if (role === 'agent') {
                    navigate(`/agent/add-project?id=${listingId}&mode=edit`);
                }
                else if (role === 'marketer') {
                    navigate(`/marketer/upload-project?id=${listingId}&mode=edit`);
                }
            } else {
                if (role === 'agent') {
                    navigate(`/agent/create-listing?id=${listingId}&mode=edit`);
                } else if (role === 'owner' || role === 'private-owner') {
                    navigate(`/private-owner/create-listing?id=${listingId}&mode=edit`);
                }
                // else if (role === 'marketer') {
                //     // Add marketer route for listings if it exists, otherwise use agent route
                //     navigate(`/marketer/create-listing?id=${listingId}&mode=edit`);
                // }
            }
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="flex">
                {/* Left Section - Image Placeholder */}
                <div className="relative w-[280px] h-[260px] flex-shrink-0 bg-gray-200 flex items-center justify-center">
                    {/* Type Badge - Top Left of Gray Section */}
                    <div className={`absolute top-3 left-3 px-2.5 py-1.5 rounded-full ${typeColor} text-white text-xs font-semibold`}>
                        {typeLabel}
                    </div>

                    {/* Icon - House for listing, Building for project */}
                    {listing.listingType === "project" ? (
                        <svg className="w-20 h-20 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    ) : (
                        <svg className="w-20 h-20 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                    )}
                </div>

                {/* Right Section - Details */}
                <div className="relative flex-1 p-4 flex flex-col justify-between">
                    {/* Draft Status Badge - Top Right of White Section */}
                    <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                        Draft
                    </div>

                    <div className="pr-20">
                        {/* Title */}
                        <h3 className="text-[18px] font-bold text-[#1E293B] mb-2">
                            {listing.title || `Untitled ${typeLabel}`}
                        </h3>

                        {/* Location */}
                        <div className="flex items-center gap-1.5 text-[#94A3B8] mb-4">
                            <MdOutlinePinDrop className="w-4 h-4 text-[#10D1FC]" />
                            <span className="text-sm">{listing.location}</span>
                        </div>

                        
                    </div>
{/* Progress Section - Boxed */}
<div className="border border-gray-200 rounded-lg p-3 bg-white mb-4">
                        {/* Header with Upload Icon */}
                        <div className="flex items-center gap-2 mb-3">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <span className="text-sm font-semibold text-gray-700">Listing Progress</span>
                        </div>

                        {/* Segmented Progress Bar - 9 divisions for 9 steps */}
                        <div className="flex items-center gap-1 mb-2 w-full">
                            <div className="flex-1 flex gap-1">
                                {steps.map((step, index) => {
                                    const stepNumber = step.stepNumber;
                                    const isCompleted = isStepCompleted(stepNumber);
                                    const isCurrent = isCurrentStep(stepNumber);
                                    
                                    return (
                                        <div
                                            key={stepNumber}
                                            className={`flex-1 h-2.5 rounded ${
                                                isCompleted
                                                    ? 'bg-[#10D1FC]'
                                                    : isCurrent
                                                    ? 'bg-[#10D1FC] opacity-60' // Current step but not completed
                                                    : 'bg-gray-200'
                                            }`}
                                            title={step.label}
                                        />
                                    );
                                })}
                            </div>
                            <span className="text-xs font-semibold text-gray-700 ml-2">{progress}%</span>
                        </div>

                        {/* Next Step */}
                        <div className="text-xs text-gray-600">
                            Next Step: <span className="font-semibold text-[#10D1FC]">{nextStep}</span>
                        </div>
                    </div>
                    {/* Action Buttons - Bottom Right */}
                    <div className="flex items-center gap-3 justify-end mt-auto">
                        <button 
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (onDiscard) {
                                    onDiscard(listing.id, listing.listingType);
                                }
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors border border-red-400"
                        >
                            <span className="text-sm font-medium">Discard</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <button 
                            onClick={handleContinueUploading}
                            className="flex items-center gap-2 px-4 py-2 bg-[#10D1FC] text-white rounded-full hover:bg-[#0EBDE5] transition-colors"
                        >
                            <span className="text-sm font-medium">Continue Uploading</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DraftCard;

