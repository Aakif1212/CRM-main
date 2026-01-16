import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { GoDotFill } from "react-icons/go";
import { HiOutlinePhoto } from "react-icons/hi2";
import { FaRegBuilding } from "react-icons/fa6";
import { PiEyeBold } from "react-icons/pi";
import { LuGrid2X2 } from "react-icons/lu";
import { FaRegCircleCheck } from "react-icons/fa6";
import TimeLine from "./TimeLineStep";
import BasicStep from "./BasicStep";
import MediaStep from "./MediaStep";
import OverviewStep from "./OverviewStep";
import TheBuildingStep from "./TheBuildingStep";
import ViewStep from "./ViewStep";
import UnitsStep from "./UnitsStep";
import DocumentsStep from "./DocumentsStep";
import PublishStep from "./PublishStep";
import { useGetProperty } from "../../hooks/useProperties";
import { useAuth } from "../../providers/AuthProvider";

const UploadProject = ({ userId: propUserId }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const id = searchParams.get("id");
  const mode = searchParams.get("mode") || "create";
  const userId = propUserId || searchParams.get("userId");
  const stepParam = searchParams.get("step");

  const steps = [
    {
      label: "Basic",
      icon: GoDotFill,
      component: BasicStep,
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
      label: "The Building",
      icon: FaRegBuilding,
      component: TheBuildingStep,
    },
    {
      label: "View",
      icon: PiEyeBold,
      component: ViewStep,
    },
    {
      label: "Units",
      icon: LuGrid2X2,
      component: UnitsStep,
    },
    {
      label: "Timeline",
      icon: FaRegBuilding,
      component: TimeLine,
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

  const [activeStep, setActiveStep] = useState(0);
  const [propertyId, setPropertyId] = useState(id || null);
  const hasInitializedStep = useRef(false);

  const { data: project, isLoading } = useGetProperty(propertyId);

  // Sync step from URL parameter, backend, or default
  useEffect(() => {
    if (project?.data && !hasInitializedStep.current) {
      // Priority: URL step parameter > backend currentStep > default (0)
      let stepToSet = 0;
      
      if (stepParam !== null) {
        // URL parameter takes highest priority
        const stepIndex = parseInt(stepParam, 10);
        if (!isNaN(stepIndex) && stepIndex >= 0 && stepIndex < steps.length) {
          stepToSet = stepIndex;
        }
      } else {
        // Fall back to backend step
        const backendStep = project.data.currentStep || 1;
        stepToSet = backendStep - 1; // Convert 1-indexed to 0-indexed
      }
      
      setActiveStep(stepToSet);
      hasInitializedStep.current = true;
    }
  }, [project, stepParam, steps.length]);

  const progressPercentage = (activeStep / (steps.length - 1)) * 100;
  const CurrentStepComponent = steps[activeStep].component;

  const isEditMode = mode === 'edit';

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const handleStepClick = (stepIndex) => {
    // Allow clicking on completed steps
    if (project?.data?.completedSteps?.includes(stepIndex + 1)) {
      setActiveStep(stepIndex);
    }
  };

  if (isLoading && propertyId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading project...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7FAFC] py-4 px-6 h-[calc(100vh-64px)] overflow-y-auto">
      {/* Header - Show Edit or Create */}
      {isEditMode && (
        <div className="mb-4">
          <h1 className="text-[20px] font-bold text-[#111827]">Edit Project</h1>
          <p className="text-[14px] text-[#6B7280]">Update your project information</p>
        </div>
      )}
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
            style={{ width: `${progressPercentage}%` }}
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
          const isCompleted = project?.data?.completedSteps?.includes(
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

      {/* Step Content */}
      <div  className="max-w-[1200px] mx-auto">
      <CurrentStepComponent
        propertyId={propertyId}
        setPropertyId={setPropertyId}
        onNext={handleNext}
        onBack={handleBack}
        project={project?.data}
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

export default UploadProject;