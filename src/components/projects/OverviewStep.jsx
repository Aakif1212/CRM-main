import { useState, useEffect, useRef } from "react";
import { Textarea, Button } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useNavigate } from "react-router-dom";
import MediaGallery from "../shared/MediaGallery";
import { useUpdateProperty } from '../../hooks/useProperties';
import classes from "../../styles/Demo.module.css";
import classesBtn from '../../styles/Button.module.css';
import { IconArrowLeft, IconArrowRight, IconDeviceFloppy } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import ProjectMediaBank from "../shared/ProjectMediaBank";
import InfoHeading from "../shared/InfoHeading";
import BasicHeading from "../shared/BasicHeading";

const OverviewStep = ({ propertyId, onNext, onBack, project, mode, activeStep }) => {
  const navigate = useNavigate();
  const updateProperty = useUpdateProperty();
  const initialValuesRef = useRef(null);
  const loadedProjectIdRef = useRef(null);

  const [mediaDrawerOpened, setMediaDrawerOpened] = useState(false);
  const [hasFormErrors, setHasFormErrors] = useState(false);

  const form = useForm({
    mode: "controlled",
    initialValues: {
      images: [],
      shortDescription: "",
    },
    validate: {
      images: (value) => {
        if (!value || value.length < 5) return "At least 5 images are required";
        if (value.length > 20) return "Maximum 20 images allowed";
        const coverImages = value.filter((img) => img.isCover);
        if (coverImages.length !== 1) return "Exactly one image must be marked as cover";
        return null;
      },
      shortDescription: (value) => {
        if (!value || !value.trim()) return "Description is required";
        if (value.length > 1000) return "Description cannot exceed 1000 characters";
        return null;
      },
    },
  });

  // Load project data when component mounts or project changes
  useEffect(() => {
    if (project && project.id) {
      console.log('Loading project data:', project);
      // Only update form if project ID changed (different project) or if it's the first load
      const isFirstLoad = loadedProjectIdRef.current === null;
      const projectIdChanged = loadedProjectIdRef.current !== project.id;
      
      // Only set values on initial load or if project ID changed (different project)
      if (isFirstLoad || projectIdChanged) {
        const values = {
          images: project.images || [],
          shortDescription: project.shortDescription || "",
        };
        form.setValues(values);
        initialValuesRef.current = values;
        loadedProjectIdRef.current = project.id;
      }
      // If project ID hasn't changed, don't update form values - preserve user's current work
    }
  }, [project?.id]); // Only depend on project.id, not the entire project object

  // Validate form on value changes and update error state
  useEffect(() => {
    if (hasFormErrors) {
      const validation = form.validate();
      if (!validation.hasErrors) {
        setHasFormErrors(false);
      }
    }
  }, [form.values]);

  const hasChanges = () => {
    if (!initialValuesRef.current) return true;
    return JSON.stringify(form.getValues()) !== JSON.stringify(initialValuesRef.current);
  };

  const handleImageSelect = (selectedImages) => {
    const currentImages = form.getValues().images;
    const remainingSlots = 20 - currentImages.length;

    if (remainingSlots <= 0) {
      notifications.show({
        title: 'Maximum Images Reached',
        message: 'You can only add 20 images maximum. Remove some images first.',
        color: 'orange',
      });
      return;
    }

    const isVideo = (url = "") => typeof url === "string" && /\.(mp4|webm|ogg)$/i.test(url);

    const imagesToAdd = selectedImages.slice(0, remainingSlots);
    
    // Find the first non-video image to set as cover (if no existing images)
    const firstNonVideoIndex = imagesToAdd.findIndex(media => !isVideo(media.fileUrl));
    
    const newImages = imagesToAdd.map((media, index) => ({
      url: media.fileUrl,
      // Only set as cover if: no existing images, this is the first non-video image, and it's not a video
      isCover: currentImages.length === 0 && firstNonVideoIndex !== -1 && index === firstNonVideoIndex && !isVideo(media.fileUrl),
      mediaId: media.id
    }));

    form.setFieldValue("images", [...currentImages, ...newImages]);

    if (imagesToAdd.length < selectedImages.length) {
      notifications.show({
        title: 'Some Images Skipped',
        message: `Added ${imagesToAdd.length} image(s). ${selectedImages.length - imagesToAdd.length} skipped (maximum 20 allowed)`,
        color: 'yellow',
      });
    }
  };


  const handleSaveAsDraft = async () => {
    // NO VALIDATION for draft - save with whatever data is available
    try {
      const formValues = form.getValues();

      // Sort images so cover image (isCover: true) comes first
      const sortedImages = [...(formValues.images || [])].sort((a, b) => {
        const aIsCover = a && typeof a === 'object' && (a.isCover === true || a.isCover === 'true');
        const bIsCover = b && typeof b === 'object' && (b.isCover === true || b.isCover === 'true');
        if (aIsCover && !bIsCover) return -1;
        if (!aIsCover && bIsCover) return 1;
        return 0;
      });

      const stepData = {
        images: sortedImages, // Use sorted images
        shortDescription: formValues.shortDescription || null,
        currentStep: activeStep + 1,
        isDraft: true
      };

      await updateProperty.mutateAsync({ id: propertyId, data: stepData });

      notifications.show({
        title: 'Saved',
        message: 'Your changes have been saved successfully.',
        color: 'green',
      });
    } catch (error) {
      console.error('Error saving draft:', error);
      notifications.show({
        title: 'Save Failed',
        message: error?.response?.data?.message || 'An error occurred while saving the draft. Please try again.',
        color: 'red',
      });
    }
  };

  const handleSubmit = async (values) => {
    const validation = form.validate();
    setHasFormErrors(validation.hasErrors);
    if (validation.hasErrors) {
      notifications.show({
        title: 'Validation Error',
        message: 'Please fix all errors before proceeding.',
        color: 'red',
      });
      return;
    }

    try {
      // Sort images so cover image (isCover: true) comes first
      const sortedImages = [...(values.images || [])].sort((a, b) => {
        const aIsCover = a && typeof a === 'object' && (a.isCover === true || a.isCover === 'true');
        const bIsCover = b && typeof b === 'object' && (b.isCover === true || b.isCover === 'true');
        if (aIsCover && !bIsCover) return -1;
        if (!aIsCover && bIsCover) return 1;
        return 0;
      });

      const stepData = {
        images: sortedImages, // Use sorted images
        shortDescription: values.shortDescription,
        currentStep: 3, // Update to next step (The Building) when moving forward
      };

      await updateProperty.mutateAsync({ id: propertyId, data: stepData });

      notifications.show({
        title: 'Success',
        message: 'Overview updated successfully.',
        color: 'green',
      });

      initialValuesRef.current = { ...values };

      onNext();
    } catch (error) {
      console.error('Error submitting overview:', error);
      notifications.show({
        title: 'Submission Failed',
        message: error?.response?.data?.message || 'Failed to save overview. Please try again.',
        color: 'red',
      });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    // Check for multiple items first
    const mediaItemsString = e.dataTransfer.getData('mediaItems');
    const mediaString = e.dataTransfer.getData('mediaItem');
    
    if (mediaItemsString) {
      try {
        const mediaItems = JSON.parse(mediaItemsString);
        handleImageSelect(mediaItems);
      } catch (error) {
        console.error('Error parsing dragged media items:', error);
      }
    } else if (mediaString) {
      try {
        const media = JSON.parse(mediaString);
        handleImageSelect([media]);
      } catch (error) {
        console.error('Error parsing dragged media:', error);
      }
    }
  };

  return (
    <div className="w-full mx-auto mt-5">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Overview</h2>
          <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
            {mode === 'edit' ? 'Edit your project overview' : 'Upload your main media here'}
          </p>
        </div>

        {/* Main Photos Section */}
        <div
          className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
            <h3 className="text-[24px] font-bold text-[#1E293B]">Main Photos</h3>
          </div>

          <MediaGallery
            images={form.getValues().images}
            onImagesChange={(images) => form.setFieldValue("images", images)}
            onMediaDrawerOpen={() => setMediaDrawerOpened(true)}
            error={form.errors.images}
          />
          {form.errors.images && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {form.errors.images}
            </div>
          )}
        </div>

        {/* Description Section */}
        <div className="mb-6 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5">
          <BasicHeading>
            <span className="font-semibold">Write a description with AI enhancement</span>
          </BasicHeading>
          <div className="flex-1 mt-4">

            <Textarea
              classNames={classes}
              radius="25px"
              styles={{
                label: { fontWeight: 700, marginBottom: 6, color: "#475569", fontSize: 16 },
                input: {
                  padding: "10px 12px",
                  paddingLeft: 20,
                  height: "auto",
                  minHeight: "130px",
                  lineHeight: "1.5",
                },
              }}
              placeholder="Describe your project in your own words then format with AI..."
              minRows={8}
              maxRows={6}
              maxLength={1000}
              error={form.errors.shortDescription}
              {...form.getInputProps("shortDescription")}
            />
            <div className="flex items-center justify-end mt-2 gap-2">
              <div className="text-[14px] font-normal text-[#94A3B8]">
                {(form.values.shortDescription || "").length}/1000 characters
              </div>
              {/* <button
                type="button"
                className="rounded-full p-2 cursor-pointer bg-gradient-to-r from-[#8A82FA] to-[#E571B1] text-white flex items-center gap-2"
              >
                <div className="w-[14px] h-[14px]">
                  <img src="/icons/star-icon.svg" alt="stars" className="w-full h-full object-cover" />
                </div>
                <span className="text-[12px] font-bold">AI Enhancement</span>
              </button> */}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between border-gray-200">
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
            disabled={updateProperty.isPending}
            className={classesBtn.buttonBackDraft}
          >
            Back
          </Button>

          {/* Error message in center */}
          {hasFormErrors && (
            <div className="flex-1 flex justify-center">
              <span className="text-red-500 text-sm font-medium">
                Please fill all the fields with valid input
              </span>
            </div>
          )}

          <div className="flex gap-3">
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
              disabled={updateProperty.isPending}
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
              type="submit"
              className={classesBtn.buttonNext}
              disabled={updateProperty.isPending}
            >
              Next
            </Button>
          </div>
        </div>
      </form>

      {/* Media Bank Drawer */}
      <ProjectMediaBank
        opened={mediaDrawerOpened}
        onClose={() => setMediaDrawerOpened(false)}
        propertyId={propertyId}
        onSelect={handleImageSelect}
      />
    </div>
  );
};

export default OverviewStep;