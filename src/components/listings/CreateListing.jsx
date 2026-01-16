import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { GoDotFill } from "react-icons/go";
import { HiOutlinePhoto } from "react-icons/hi2";
import { FaRegBuilding } from "react-icons/fa6";
import { PiEyeBold } from "react-icons/pi";
import { LuGrid2X2 } from "react-icons/lu";
import { FaRegCircleCheck } from "react-icons/fa6";
import LocationStep from "./LocationStep";
import MediaStep from "./MediaStep";
import OverviewStep from "./OverviewStep";
import ViewStep from "./ViewStep";
import RoomsStep from "./RoomsStep";
import BuildingStep from "./BuildingStep";
import StayTypesStep from "./StayTypesStep";
import PublishStep from "./PublishStep";
import { useGetProperty } from "../../hooks/useProperties";
import DocumentsStep from "./DocumentsStep";
import { useAuth } from "../../providers/AuthProvider";
import { useListingsStore } from "../../stores/useListingsStore";

const CreateListing = ({ userId: propUserId }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const id = searchParams.get("id");
  const mode = searchParams.get("mode") || "create";
  const userId = propUserId || searchParams.get("userId");

  /* ================= ZUSTAND ================= */
  const {
    current_step,
    setCurrent_step,
    current_propertyId,
    setCurrent_propertyId,
    resetAllData,
  } = useListingsStore();

  const [activeStep, setActiveStep] = useState(0);
  const [propertyId, setPropertyId] = useState(id || current_propertyId || null);
  const hasInitializedStep = useRef(false);
  const hasCheckedForFreshListing = useRef(false);

  // Check if this is a fresh listing creation (no ID in URL)
  // If so, ensure store is clean for new listing
  useEffect(() => {
    if (!hasCheckedForFreshListing.current && !id) {
      // Fresh listing creation - ensure store is clean
      if (current_propertyId) {
        // If store has old propertyId but URL doesn't, clear it
        setCurrent_propertyId(null);
      }
      // Reset step to 0 for fresh listing
      if (current_step > 0) {
        setCurrent_step(0);
      }
      hasCheckedForFreshListing.current = true;
    }
  }, [id, current_propertyId, current_step, setCurrent_propertyId, setCurrent_step]);

  const { data: listing, isLoading } = useGetProperty(propertyId);

  // Initialize step from Zustand store, backend, or default
  useEffect(() => {
    if (!hasInitializedStep.current) {
      let stepToSet = 0;

      // Priority: Backend step (if listing exists) > Zustand store > default (0)
      if (listing?.data && listing.data.currentStep) {
        // If listing exists, use backend step
        const backendStep = listing.data.currentStep || 1;
        stepToSet = backendStep - 1;
      } else if (current_step > 0) {
        // Otherwise, use Zustand store step
        stepToSet = current_step;
      }

      setActiveStep(stepToSet);
      hasInitializedStep.current = true;
    }
  }, [listing, current_step]);

  // Save step to Zustand store whenever it changes
  useEffect(() => {
    if (hasInitializedStep.current) {
      setCurrent_step(activeStep);
    }
  }, [activeStep, setCurrent_step]);

  const steps = [
    {
      label: "Location",
      icon: GoDotFill,
      component: LocationStep,
    },
    {
      label: "Media",
      icon: HiOutlinePhoto,
      component: MediaStep,
    },
    {
      label: "Overview",
      icon: LuGrid2X2,
      component: OverviewStep,
    },
    {
      label: "View",
      icon: PiEyeBold,
      component: ViewStep,
    },
    {
      label: "Rooms",
      icon: FaRegBuilding,
      component: RoomsStep,
    },
    {
      label: "The building",
      icon: FaRegBuilding,
      component: BuildingStep,
    },
    {
      label: "Stay types",
      icon: FaRegBuilding,
      component: StayTypesStep,
    },
    {
      label: "Documents",
      icon: FaRegBuilding,
      component: DocumentsStep,
    },
    {
      label: "Publish",
      icon: FaRegCircleCheck,
      component: PublishStep,
    },
  ];

  const progressPercentage = (activeStep / (steps.length - 1)) * 100;
  const CurrentStepComponent = steps[activeStep].component;

  

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      const nextStep = activeStep + 1;
      setActiveStep(nextStep);
      // Save to Zustand store immediately
      setCurrent_step(nextStep);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      const prevStep = activeStep - 1;
      setActiveStep(prevStep);
      // Save to Zustand store immediately
      setCurrent_step(prevStep);
    }
  };

  const handleStepClick = (stepIndex) => {
    // Allow clicking on completed steps
    if (listing?.data?.completedSteps?.includes(stepIndex + 1)) {
      setActiveStep(stepIndex);
      // Save to Zustand store immediately
      setCurrent_step(stepIndex);
    }
  };

  if (isLoading && propertyId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading listing...</div>
        </div>
      </div>
    );
  }

  const isEditMode = mode === 'edit';

  return (
    <div className="bg-[#F7FAFC] py-4 px-6 h-[calc(100vh-64px)] overflow-y-auto ">

      {/* Progress Bar Section */}
      <div className="">
        {/* Header */}
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-[14px] font-semibold text-[#495057]">
            Overall Progress
          </h1>
          <span className="text-[12px] text-[#ADB5BD] font-medium">
            Step {activeStep + 1} of {steps.length}
          </span>
        </div>

        {/* Custom Progress Bar with Dots */}
        <div className="relative">
          {/* Background Line */}
          <div className="absolute top-1/2 left-0 right-0 h-[8px] bg-[#E5E7EB] -translate-y-1/2 rounded-full" />

          {/* Progress Line */}
          <div
            className="absolute top-1/2 left-0 h-[8px] bg-[#10D1FC] -translate-y-1/2 transition-all duration-300 rounded-full"
            style={{
      width: `${progressPercentage}%`,
      insetInlineStart: 0, // ✅ THIS IS THE KEY
    }}
          />

          {/* Dots */}
          <div className="relative flex justify-between">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ${index <= activeStep
                  ? "bg-[#10D1FC] border-2 border-white"
                  : "bg-[#E5E7EB] border-2 border-white"
                  }`}
              />
            ))}
          </div>
        </div>

        {/* Percentage Text */}
        <div className="flex justify-end mt-2 mb-1">
          <span className="text-[12px] font-medium text-[#10D1FC]">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>
      </div>

      {/* Custom Stepper */}
      <div className="flex justify-between gap-2 overflow-x-auto pb-2">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isActive = index === activeStep;
          const isCompleted = listing?.data?.completedSteps?.includes(
            index + 1
          );
          const isClickable = isCompleted;

          return (
            <button
              key={index}
              onClick={() => isClickable && handleStepClick(index)}
              disabled={!isClickable}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-full 
                border transition-all duration-200 whitespace-nowrap flex-shrink-0
                ${isActive
                  ? "bg-[#10D1FC] text-white border-[#10D1FC] shadow-lg"
                  : isCompleted
                    ? "bg-[#F3F4F6] text-[#374151] font-bold border-[#E5E7EB]"
                    : "bg-white text-[#374151] font-bold border-[#E5E7EB] shadow-sm"
                }
                ${isClickable && !isActive
                  ? "hover:border-[#10D1FC] hover:shadow-md cursor-pointer"
                  : ""
                }
                ${!isClickable ? "cursor-not-allowed opacity-60" : ""}
              `}
            >
              {isActive ? (
                <GoDotFill size={18} className="text-white" />
              ) : isCompleted ? (
                <GoDotFill size={18} className="text-[#10D1FC]" />
              ) : (
                <StepIcon size={18} />
              )}
              <span className="text-[14px]">{step.label}</span>
            </button>
          );
        })}
      </div>
<div  className="max-w-[1200px] mx-auto">
      {/* Step Content */}
      <CurrentStepComponent
        propertyId={id || propertyId || current_propertyId}
        setPropertyId={(newId) => {
          setPropertyId(newId);
          if (newId) {
            setCurrent_propertyId(newId);
          } else {
            // If propertyId is cleared, also clear from store
            setCurrent_propertyId(null);
          }
        }}
        onNext={handleNext}
        onBack={handleBack}
        listing={listing?.data}
        mode={mode}
        activeStep={activeStep}
        setActiveStep={setActiveStep}
        totalSteps={steps.length}
        userId={userId}
      />
      </div>
    </div>
  );
};

export default CreateListing;