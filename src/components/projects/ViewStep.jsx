import React, { useState, useEffect, useRef } from 'react';
import { Button, Checkbox, TextInput } from '@mantine/core';
import { IconArrowLeft, IconArrowRight, IconPlus, IconX, IconDeviceFloppy } from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { useNavigate } from 'react-router-dom';
import { useGetPropertyViews, useCreatePropertyViews, useUpdatePropertyViews } from '../../hooks/useProperties';
import { notifications } from '@mantine/notifications';
import classesBtn from '../../styles/Button.module.css';
import ProjectMediaBank from '../shared/ProjectMediaBank';

const ViewStep = ({ propertyId, onNext, onBack, project }) => {
  const navigate = useNavigate();
  const { data: existingViews, isLoading } = useGetPropertyViews(propertyId);
  const createViews = useCreatePropertyViews();
  const updateViews = useUpdatePropertyViews();
  const initialValuesRef = useRef(null);

  const [mediaDrawerOpened, setMediaDrawerOpened] = useState(false);
  const [selectedDirection, setSelectedDirection] = useState(null);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [isDraggingOverContainer, setIsDraggingOverContainer] = useState(false);
  const [hasFormErrors, setHasFormErrors] = useState(false);

  const directions = ['North', 'East', 'South', 'West'];
  const viewOptions = [
    'Sea view', 'City view/Skyline', 'Blocked', 'Park/Green view',
    'Mountain view', 'Desert view', 'Street view', 'Other'
  ];

  // Map view options to their corresponding SVG file paths
  const viewIcons = {
    'Sea view': '/icons/sea.svg',
    'City view/Skyline': '/icons/city.svg',
    'Blocked': '/icons/mountain.svg',
    'Park/Green view': '/icons/park.svg',
    'Mountain view': '/icons/mountain.svg',
    'Desert view': '/icons/mountain.svg',
    'Street view': '/icons/street.svg',
    'Other': '/icons/other.svg',
  };

  const form = useForm({
    initialValues: {
      views: []
    },
    validate: {
      views: (value) => {
        if (!value || value.length === 0) return 'At least one direction with its view and image is required';

        for (let i = 0; i < value.length; i++) {
          const view = value[i];
          if (!view.directions || view.directions.length === 0) {
            return `View ${i + 1}: At least one direction is required`;
          }
          if (!view.viewTypes || view.viewTypes.length === 0) {
            return `View ${i + 1}: At least one view type is required`;
          }
          if (!view.windowViewImages || view.windowViewImages.length === 0) {
            return `View ${i + 1}: At least one image is required`;
          }
        }
        return null;
      }
    }
  });

  useEffect(() => {
    if (existingViews && existingViews.length > 0) {
      const values = { views: existingViews };
      form.setValues(values);
      initialValuesRef.current = values;
    } else {
      form.setValues({ views: [] });
      initialValuesRef.current = { views: [] };
    }
    const initialDirection = directions.find(d => existingViews?.some(v => v.directions.includes(d))) || directions[0];
    setSelectedDirection(initialDirection);
  }, [existingViews]);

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
    return JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current);
  };

  const getCurrentView = () => {
    if (!selectedDirection) return { directions: [], viewTypes: [], windowViewImages: [], otherViewText: "" };
    const view = form.values.views.find(v => v.directions.includes(selectedDirection)) || { directions: [selectedDirection], viewTypes: [], windowViewImages: [], otherViewText: "" };
    return {
      directions: Array.isArray(view.directions) ? view.directions : [selectedDirection],
      viewTypes: Array.isArray(view.viewTypes) ? view.viewTypes : [],
      windowViewImages: Array.isArray(view.windowViewImages) ? view.windowViewImages : [],
      otherViewText: view.otherViewText || "",
    };
  };

  const updateCurrentView = (updatedView) => {
    if (!selectedDirection) return;
    const viewIndex = form.values.views.findIndex(v => v.directions.includes(selectedDirection));
    if (viewIndex !== -1) {
      form.setFieldValue(`views.${viewIndex}`, updatedView);
    } else {
      form.setFieldValue('views', [...form.values.views, updatedView]);
    }
  };

  const handleDirectionToggle = (direction) => {
    const isActive = !!form.values.views.find(v => v.directions.includes(direction));
    if (isActive) {
      // Remove
      const newViews = form.values.views.filter(v => !v.directions.includes(direction));
      form.setFieldValue('views', newViews);
      if (selectedDirection === direction) {
        const remainingDirection = directions.find(d => newViews.some(v => v.directions.includes(d))) || null;
        setSelectedDirection(remainingDirection);
      }
    } else {
      // Add
      const newView = { directions: [direction], viewTypes: [], windowViewImages: [], otherViewText: "" };
      form.setFieldValue('views', [...form.values.views, newView]);
      setSelectedDirection(direction);
    }
  };

  const handleSelectDirection = (direction) => {
    // Always navigate to the direction tab when clicking the name
    setSelectedDirection(direction);
  };

  const handleViewToggle = (viewType) => {
    const currentView = getCurrentView();
    const isSelected = currentView.viewTypes.includes(viewType);

    const updatedViewTypes = isSelected
      ? currentView.viewTypes.filter(v => v !== viewType)
      : [...currentView.viewTypes, viewType];

    updateCurrentView({
      ...currentView,
      viewTypes: updatedViewTypes,
      // Clear otherViewText when "Other" is unchecked
      otherViewText: viewType === "Other" && !updatedViewTypes.includes("Other") ? "" : currentView.otherViewText,
    });
  };

  const handleRemoveImage = (index) => {
    const currentView = getCurrentView();
    const updatedImages = currentView.windowViewImages.filter((_, idx) => idx !== index);

    updateCurrentView({
      ...currentView,
      windowViewImages: updatedImages
    });
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    // Check for multiple items first
    const mediaItemsString = e.dataTransfer.getData('mediaItems');
    const mediaString = e.dataTransfer.getData('mediaItem');
    const currentView = getCurrentView();
    let updatedImages = [...(currentView.windowViewImages || [])];

    if (mediaItemsString) {
      // Handle multiple selected images
      try {
        const mediaItems = JSON.parse(mediaItemsString);

        // Get all image URLs from other directions for duplicate checking
        const allImageUrls = form.values.views
          .filter(view => !view.directions.includes(selectedDirection))
          .flatMap(view => view.windowViewImages || []);

        // Filter valid images (not duplicates, within limit)
        const validImages = [];
        const duplicateUrls = [];
        const maxReached = updatedImages.length >= 5;

        for (const media of mediaItems) {
          const imageUrl = media.fileUrl || media.url || media.src;

          // Check if we've reached the limit
          if (updatedImages.length + validImages.length >= 5) {
            break;
          }

          // Check for duplicates in current direction
          if (updatedImages.includes(imageUrl) || validImages.includes(imageUrl)) {
            duplicateUrls.push(imageUrl);
            continue;
          }

          // Check for duplicates in other directions
          if (allImageUrls.includes(imageUrl)) {
            duplicateUrls.push(imageUrl);
            continue;
          }

          validImages.push(imageUrl);
        }

        // Show notifications for any issues
        if (maxReached && mediaItems.length > 0) {
          notifications.show({
            title: 'Maximum Images Reached',
            message: 'Maximum 5 images allowed per direction.',
            color: 'red',
          });
        } else if (duplicateUrls.length > 0 && validImages.length === 0) {
          notifications.show({
            title: 'Duplicate Images',
            message: 'All selected images are already used.',
            color: 'red',
          });
        } else if (duplicateUrls.length > 0) {
          notifications.show({
            title: 'Some Images Skipped',
            message: `Added ${validImages.length} image(s). ${duplicateUrls.length} skipped (duplicates).`,
            color: 'yellow',
          });
        }

        // Add valid images
        if (validImages.length > 0) {
          updatedImages.splice(dropIndex, 0, ...validImages);
          // Ensure we don't exceed 5 images
          updatedImages = updatedImages.slice(0, 5);

          updateCurrentView({
            ...currentView,
            windowViewImages: updatedImages
          });
        }
      } catch (error) {
        console.error('Error parsing dragged media items:', error);
      }
    } else if (mediaString) {
      // Handle single image (backward compatibility)
      try {
        const media = JSON.parse(mediaString);
        const imageUrl = media.fileUrl || media.url || media.src;

        // Check max 5 images per direction
        if (updatedImages.length >= 5) {
          notifications.show({
            title: 'Maximum Images Reached',
            message: 'Maximum 5 images allowed per direction.',
            color: 'red',
          });
          setDraggedIndex(null);
          setDragOverIndex(null);
          return;
        }

        // Check for duplicates: first check current direction, then other directions
        if (updatedImages.includes(imageUrl)) {
          notifications.show({
            title: 'Duplicate Image',
            message: 'This image is already used for this direction.',
            color: 'red',
          });
          setDraggedIndex(null);
          setDragOverIndex(null);
          return;
        }

        // Check for duplicates across all other directions
        const allImageUrls = form.values.views
          .filter(view => !view.directions.includes(selectedDirection))
          .flatMap(view => view.windowViewImages || []);
        const isDuplicate = allImageUrls.includes(imageUrl);

        if (isDuplicate) {
          notifications.show({
            title: 'Duplicate Image',
            message: 'This image is already used for another direction.',
            color: 'red',
          });
          setDraggedIndex(null);
          setDragOverIndex(null);
          return;
        }

        updatedImages.splice(dropIndex, 0, imageUrl);
        updateCurrentView({
          ...currentView,
          windowViewImages: updatedImages
        });
      } catch (error) {
        console.error('Error parsing dragged media:', error);
      }
    } else {
      // Handle reordering existing images
      if (draggedIndex === null || draggedIndex === dropIndex) {
        setDraggedIndex(null);
        setDragOverIndex(null);
        return;
      }
      const [dragged] = updatedImages.splice(draggedIndex, 1);
      updatedImages.splice(dropIndex, 0, dragged);
      updateCurrentView({
        ...currentView,
        windowViewImages: updatedImages
      });
    }

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleSaveAsDraft = async () => {
    // NO VALIDATION for draft
    try {
      const hasData = form.values.views && form.values.views.length > 0;
      const hasExistingData = existingViews && existingViews.length > 0;

      // If NO views created yet and NO data entered, show message
      if (!hasData && !hasExistingData) {
        notifications.show({
          title: 'No Changes',
          message: 'No changes detected to save.',
          color: 'yellow',
        });
        return;
      }

      if (hasExistingData) {
        await updateViews.mutateAsync({ propertyId: propertyId, views: form.values.views, isDraft: true });
      } else {
        await createViews.mutateAsync({ propertyId: propertyId, views: form.values.views, isDraft: true });
      }

      initialValuesRef.current = { ...form.values };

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

  const handleSubmit = async () => {
    // VALIDATE when going to next step
    const validation = form.validate();
    setHasFormErrors(validation.hasErrors);
    if (validation.hasErrors) {
      return;
    }

    try {
      if (existingViews && existingViews.length > 0) {
        // Only call API if there are changes
        if (hasChanges()) {
          await updateViews.mutateAsync({ propertyId: propertyId, views: form.values.views, isDraft: false });
          initialValuesRef.current = { ...form.values };
          notifications.show({
            title: 'Success',
            message: 'Views updated successfully.',
            color: 'green',
          });
        }
      } else {
        // Create new views
        await createViews.mutateAsync({ propertyId: propertyId, views: form.values.views, isDraft: false });
        initialValuesRef.current = { ...form.values };
        notifications.show({
          title: 'Success',
          message: 'Views created successfully.',
          color: 'green',
        });
      }

      onNext();
    } catch (error) {
      console.error('Error submitting views:', error);
      notifications.show({
        title: 'Submission Failed',
        message: 'An error occurred while saving the views. Please try again.',
        color: 'red',
      });
    }
  };

  const currentView = getCurrentView();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading Views...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto mt-5 ">
      <div className="">
        {/* Header */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-[#1E293B] mb-1">View</h2>
          <p className="text-[#4B5563] text-[16px] font-normal">See all your media view here</p>
        </div>

        {/* Main Card */}
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-30">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
            <h3 className="text-[24px] font-bold text-[#1E293B]">
              Select Directions & their views
            </h3>
          </div>

          {form.errors.views && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {form.errors.views}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] ">
            {/* Left Column - Direction Selection */}
            <div className="space-y-3 mr-3">
              {directions.map((direction) => {
                const isActive = !!form.values.views.find(v => v.directions.includes(direction));
                const isCurrentSelection = selectedDirection === direction;
                return (
                  <div
                    key={direction}
                    className={`p-2 rounded-md transition 
                                            ${isCurrentSelection ? "bg-gray-100 drop-shadow-md" : "bg-white"}
                                        `}
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={isActive}
                        onChange={() => handleDirectionToggle(direction)}
                        radius={6}
                        color="#10D1FC"
                        styles={{
                          root: {
                            cursor: "pointer",
                          },
                        }}
                      />
                      <span
                        onClick={() => handleSelectDirection(direction)}
                        className="flex-1 text-[14px] text-[#475569] font-medium cursor-pointer"
                      >
                        {direction}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Middle Column - View Selection */}
            <div className="bg-[#F7FAFC] p-4 rounded-l-lg drop-shadow-md">
              <h3 className="text-[16px] font-medium text-[#334155] leading-[24px] mb-4">
                Select the views for {selectedDirection || 'selected direction'}
              </h3>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                {viewOptions.map((option) => (
                  <div key={option}>
                    <Checkbox
                      label={
                        <div className="flex items-center">
                          <img src={viewIcons[option]} alt={option} className="w-5 h-5 mr-2" />
                          {option}
                        </div>
                      }
                      labelPosition="right"
                      radius={6}
                      checked={currentView.viewTypes.includes(option)}
                      onChange={() => handleViewToggle(option)}
                      color="#10D1FC"
                      styles={{
                        root: {
                          display: "flex",
                          justifyContent: "space-between", // label left, box right
                          width: "100%",
                        },
                        label: {
                          fontSize: "14px",
                          color: "#475569",
                          fontWeight: "500",
                          cursor: "pointer",
                          marginRight: "auto"
                        },
                      }}
                      disabled={!selectedDirection}
                    />
                    {option === "Other" && currentView.viewTypes.includes("Other") && (
                      <div className="mt-2 ml-7">
                        <TextInput
                          placeholder="Please specify..."
                          value={currentView.otherViewText || ""}
                          onChange={(e) => {
                            const view = getCurrentView();
                            updateCurrentView({
                              ...view,
                              otherViewText: e.target.value
                            });
                          }}
                          radius="xl"
                          styles={{
                            input: {
                              padding: "8px 12px",
                              fontSize: "13px",
                              height: "36px",
                              width: "70%",
                            },
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Image Upload */}
            <div className="bg-[#F7FAFC] p-4 rounded-tr-xl rounded-br-xl drop-shadow-md border-l border-[#CBD5E1]">
              <h3 className="text-[16px] font-medium text-[#334155] mb-4">
                Attach the view images for the selected view
              </h3>
              <div
                className={`flex flex-row flex-wrap overflow-x-auto gap-3 pb-2 min-h-[100px] transition-colors ${isDraggingOverContainer && selectedDirection ? 'bg-cyan-50 border-2 border-dashed border-cyan-300 rounded-lg' : ''}`}
                onDragOver={(e) => {
                  if (selectedDirection) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.dataTransfer.dropEffect = 'copy';
                    setIsDraggingOverContainer(true);
                  }
                }}
                onDragLeave={(e) => {
                  // Only clear if we're actually leaving the container
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX;
                  const y = e.clientY;
                  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
                    setIsDraggingOverContainer(false);
                  }
                }}
                onDrop={(e) => {
                  if (selectedDirection) {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDraggingOverContainer(false);
                    // Add to the end of the list
                    const dropIndex = currentView.windowViewImages?.length || 0;
                    handleDrop(e, dropIndex);
                  }
                }}
              >
                <div
                  className={`flex-shrink-0 w-20 aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer ${dragOverIndex === currentView.windowViewImages?.length ? 'ring-2 ring-cyan-500' : ''}`}
                  onClick={() => selectedDirection && setMediaDrawerOpened(true)}
                  onDragOver={(e) => {
                    if (selectedDirection) {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDragOver(e, currentView.windowViewImages?.length || 0);
                    }
                  }}
                  onDragLeave={(e) => {
                    e.stopPropagation();
                    handleDragLeave();
                  }}
                  onDrop={(e) => {
                    if (selectedDirection) {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDrop(e, currentView.windowViewImages?.length || 0);
                    }
                  }}
                >
                  <IconPlus className="w-6 h-6 text-gray-400" />
                </div>

                {currentView.windowViewImages?.map((fileUrl, idx) => {
                  const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // detect video

                  return (
                    <div
                      key={idx}
                      className={`flex-shrink-0 w-20 aspect-square bg-gray-900 rounded-lg overflow-hidden relative group ${dragOverIndex === idx ? 'ring-2 ring-cyan-500' : ''
                        }`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDragOver(e, idx);
                      }}
                      onDragLeave={(e) => {
                        e.stopPropagation();
                        handleDragLeave();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDrop(e, idx);
                      }}
                    >
                      {isVideo ? (
                        <video
                          src={fileUrl}
                          controls
                          className="w-full h-full object-cover"
                          onError={(e) => (e.target.poster = "/icons/video-placeholder.svg")}
                        />
                      ) : (
                        <img
                          src={fileUrl}
                          alt={`View ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => (e.target.src = "/icons/image-placeholder.svg")}
                        />
                      )}

                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          onClick={() => handleRemoveImage(idx)}
                          className="bg-red-500 text-white p-1 rounded-full"
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}

              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-64">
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
            disabled={createViews.isPending || updateViews.isPending}
            className={classesBtn.buttonBackDraft} // Added consistent styling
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

          <div className="flex items-center gap-3">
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
              disabled={(!hasChanges() && existingViews && existingViews.length > 0) || createViews.isPending || updateViews.isPending}
              className={classesBtn.buttonBackDraft}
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
              onClick={handleSubmit}
              disabled={createViews.isPending || updateViews.isPending}
              className={classesBtn.buttonNext}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <ProjectMediaBank
        opened={mediaDrawerOpened}
        onClose={() => setMediaDrawerOpened(false)}
        propertyId={propertyId}
      />
    </div>
  );
};

export default ViewStep;