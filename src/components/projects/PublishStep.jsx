import React, { useRef, useEffect, useMemo } from 'react';
import { Button } from '@mantine/core';
import { PiMapPinLineLight } from "react-icons/pi";
import { IconArrowLeft, IconDeviceFloppy } from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { usePublishProperty, useUpdateProperty, useGetPropertyTimeline, useGetPropertyDocuments } from '../../hooks/useProperties';
import { useAuth } from '../../providers/AuthProvider';
import ContactInformation from '../shared/ContactInformation';
import OverviewSection from '../shared/OverviewSection';
import ProjectDescription from './ProjectDescription';
import WindowView from '../shared/WindowView';
import classesBtn from '../../styles/Button.module.css';
import ProjectBuildingSection from './ProjectBuildingSection';
import ProjectTimelineSection from './ProjectTimelineSection';
import ProjectDocumentSection from './ProjectDocumentSection';

const PublishStep = ({ propertyId, onBack, project, mode, isLoading, setActiveStep }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { mutate: publishProperty, isPending: publishing } = usePublishProperty();
  const { mutate: updateProperty, isPending: updating } = useUpdateProperty();
  const initialValuesRef = useRef(null);

  // Fetch timeline and documents separately to ensure we have the latest data
  const { data: timelineData = [], isLoading: isLoadingTimeline } = useGetPropertyTimeline(propertyId);
  const { data: documentsData = [], isLoading: isLoadingDocuments } = useGetPropertyDocuments(propertyId);

  // Merge timeline and documents into project data if they're not already included
  const projectWithData = useMemo(() => {
    if (!project) return project;

    return {
      ...project,
      // Use fetched timeline if project doesn't have it, or if fetched data is more recent
      timeline: timelineData?.length > 0 ? timelineData : (project.timeline || []),
      // Use fetched documents if project doesn't have it, or if fetched data is more recent
      documents: documentsData?.length > 0 ? documentsData : (project.documents || []),
    };
  }, [project, timelineData, documentsData]);

  const form = useForm({
    initialValues: {
      contactNumber: project?.contactNumber || project?.owner?.phoneNumber || '',
      email: project?.email || project?.owner?.email || '',
      whatsappNumber: project?.whatsappNumber || project?.owner?.whatsapp || '',
      whatsappEnabled: true,
    },
    validate: {
      contactNumber: (value) => {
        if (!value) return 'Phone number is required';
        if (value.length < 10) return 'Please enter a valid phone number';
        return null;
      },
      email: (value) => {
        if (!value) return 'Email is required';
        if (!/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email format';
        return null;
      },
      whatsappNumber: (value, values) => {
        if (values.whatsappEnabled && !value) return 'WhatsApp number is required when enabled';
        if (values.whatsappEnabled && value.length < 10) return 'Please enter a valid WhatsApp number';
        return null;
      },
    },
  });

  // Refetch project data when component mounts to ensure we have latest data (timeline, documents, etc.)
  useEffect(() => {
    if (propertyId) {
      // Invalidate and refetch property data to get latest timeline and documents
      queryClient.invalidateQueries({ queryKey: ['property', propertyId] });
      queryClient.refetchQueries({ queryKey: ['property', propertyId] });

      // Also refetch timeline and documents separately to ensure they're loaded
      queryClient.invalidateQueries({ queryKey: ['propertyTimeline', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['propertyDocuments', propertyId] });
      queryClient.refetchQueries({ queryKey: ['propertyTimeline', propertyId] });
      queryClient.refetchQueries({ queryKey: ['propertyDocuments', propertyId] });
    }
  }, [propertyId, queryClient]);

  // Set initial values reference when project data loads or updates
  useEffect(() => {
    if (project) {
      const values = {
        contactNumber: project?.contactNumber || project?.owner?.phoneNumber || '',
        email: project?.email || project?.owner?.email || '',
        whatsappNumber: project?.whatsappNumber || project?.owner?.whatsapp || '',
        whatsappEnabled: true,
      };

      // Update form values if they've changed (handles both initial load and updates)
      if (!initialValuesRef.current ||
        JSON.stringify(values) !== JSON.stringify(initialValuesRef.current)) {
        form.setValues(values);
        initialValuesRef.current = values;
      }
    }
  }, [project, form]);

  // Check if form values have changed from initial values
  const hasChanges = () => {
    if (!initialValuesRef.current) return false;
    const currentValues = {
      contactNumber: form.values.contactNumber,
      email: form.values.email,
      whatsappNumber: form.values.whatsappNumber,
    };
    const initialValues = {
      contactNumber: initialValuesRef.current.contactNumber,
      email: initialValuesRef.current.email,
      whatsappNumber: initialValuesRef.current.whatsappNumber,
    };
    return JSON.stringify(currentValues) !== JSON.stringify(initialValues);
  };

  const handleSubmit = (isDraft) => {
    const validation = form.validate();
    if (Object.keys(validation.errors).length > 0) {
      return;
    }

    const values = form.values;

    // First, update contact information if changed
    if (hasChanges()) {
      updateProperty(
        {
          id: propertyId,
          data: {
            contactNumber: values.contactNumber,
            email: values.email,
            whatsappNumber: values.whatsappNumber,
          },
        },
        {
          onSuccess: () => {
            handlePublishOrDraft(isDraft, values);
          },
          onError: (error) => {
            notifications.show({
              title: 'Error',
              message: error.response?.data?.message || 'Failed to update contact information',
              color: 'red',
            });
          },
        }
      );
    } else {
      // If no changes in contact info, directly publish/draft
      handlePublishOrDraft(isDraft, values);
    }
  };

  const handlePublishOrDraft = (isDraft, values) => {
    const publishData = {
      contactNumber: values.contactNumber,
      email: values.email,
      whatsappNumber: values.whatsappNumber,
      draft: isDraft, // Send draft flag to backend
    };

    publishProperty(
      {
        id: propertyId,
        data: publishData,
      },
      {
        onSuccess: (data) => {
          notifications.show({
            title: 'Success',
            message: isDraft
              ? 'Project saved as draft successfully'
              : 'Project published successfully',
            color: 'green',
          });

          initialValuesRef.current = {
            contactNumber: values.contactNumber,
            email: values.email,
            whatsappNumber: values.whatsappNumber,
            whatsappEnabled: values.whatsappEnabled,
          };

          queryClient.invalidateQueries({ queryKey: ['property', propertyId] });
          queryClient.invalidateQueries({ queryKey: ['properties'] });
          // Navigate to /listings-projects for superadmin, otherwise to developer dashboard
          if (user?.role === 'superadmin') {
            navigate('/superadmin/listings-projects');
          } else {
            navigate('/developer/dashboard');
          }
        },
        onError: (error) => {
          notifications.show({
            title: 'Error',
            message: error.response?.data?.message ||
              (isDraft ? 'Failed to save as draft' : 'Failed to publish project'),
            color: 'red',
          });
        },
      }
    );
  };

  const handlePublish = () => handleSubmit(false);
  const handleSaveAsDraft = () => handleSubmit(true);

  if (isLoading || isLoadingTimeline || isLoadingDocuments) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading project data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto mt-3">
      <form onSubmit={(e) => { e.preventDefault(); handlePublish(); }}>
        {/* Header */}
        <div className="flex items-start gap-4 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mb-3">
          <img
            src={project?.projectLogo || '/placeholder-image.png'}
            alt="Property"
            className="w-[80px] h-[80px] rounded-full object-cover"
          />
          <div>
            <h2 className="text-[22px] font-bold text-[#334155] mb-1">
              {project?.projectName || 'Beautiful Family House'}
            </h2>
            <div className="flex items-center gap-1">
              <PiMapPinLineLight className="size-4 text-[#FF3B30]" />
              <span className="text-[#64748B] font-[400] text-[15px]">
                {(() => {
                    const addressParts = [];
                    if (project?.streetName && project.streetName.trim()) {
                        addressParts.push(project.streetName.trim());
                    }
                    if (project?.city && project.city.trim()) {
                        addressParts.push(project.city.trim());
                    }
                    if (project?.country && project.country.trim()) {
                        addressParts.push(project.country.trim());
                    }
                    return addressParts.join(', ');
                })()}
              </span>
            </div>
          </div>
        </div>

        {/* Contact Information Section */}
        <ContactInformation form={form} project={project} />

        {/* Overview Section */}
        <OverviewSection
          title={"Overview"}
          numberOfRooms={project?.overview?.numberOfRooms}
          numberOfBathrooms={project?.overview?.numberOfBathrooms}
          propertySize={project?.overview?.propertySize}
          floorNumber={project?.overview?.floorNumber}
          images={project?.images?.map(img => img.url) ?? []}
          setActiveStep={setActiveStep}
        />

        <ProjectDescription
          setActiveStep={setActiveStep}
          description={project?.shortDescription}
        />

        <WindowView
          views={project?.propertyViews}
          setActiveStep={setActiveStep}
        />

        <ProjectBuildingSection
          buildings={project?.buildings}
          setActiveStep={setActiveStep}
        />

        <ProjectTimelineSection
          timeline={projectWithData?.timeline}
          setActiveStep={setActiveStep}
        />

        <ProjectDocumentSection
          documents={projectWithData?.documents}
          setActiveStep={setActiveStep}
        />

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-8 border-gray-200">
          <Button
            styles={{
              root: {
                border: "1px solid #CBD5E1",
                background: "white",
                color: "#475569"
              }
            }}
            className={classesBtn.buttonBackDraft}
            leftSection={<IconArrowLeft size={16} />}
            onClick={onBack}
            disabled={publishing || updating}
          >
            Back
          </Button>

          <div className="flex gap-3">
            <Button
              styles={{
                root: {
                  border: "1px solid #CBD5E1",
                  background: "white",
                  color: "#475569"
                }
              }}
              className={classesBtn.buttonBackDraft}
              leftSection={<IconDeviceFloppy size={16} />}
              onClick={handleSaveAsDraft}
              disabled={publishing || updating}
            >
              Save
            </Button>

            <Button
              type="submit"
              styles={{
                root: {
                  border: "1px solid #10D1FC",
                  background: "#10D1FC",
                  color: "#fff"
                }
              }}
              className={classesBtn.buttonNext}
              disabled={publishing || updating}
            >
              Submit
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PublishStep;