import React, { useEffect, useRef, useState } from "react";
import { Button, Checkbox, Switch, Collapse, TextInput, Modal } from "@mantine/core";
import { IconArrowLeft, IconArrowRight, IconDeviceFloppy, IconPlus, IconX } from "@tabler/icons-react";
import { useForm } from "@mantine/form";
import { useNavigate } from "react-router-dom";
import { useModal } from "../../hooks/useModal";
import MediaBank from "../shared/MediaBank";
import { useGetPropertyRooms, useCreatePropertyRooms, useUpdatePropertyRooms, useDeletePropertyRoom } from '../../hooks/useProperties';
import { notifications } from "@mantine/notifications";
import InfoHeading from "../shared/InfoHeading";
import AmenitiesSelector from "./AmenitiesSelector";
import classesBtn from '../../styles/Button.module.css';
import classes from '../../styles/Demo.module.css';
import { useAuth } from '../../providers/AuthProvider';
import BasicHeading from "../shared/BasicHeading";
import { useListingsStore } from '../../stores/useListingsStore';

const RoomsStep = ({ propertyId, onNext, onBack, listing }) => {
  const { openCreateListingModal } = useModal();
  const navigate = useNavigate();
  const { user } = useAuth();

  /* ================= ZUSTAND ================= */
  const {
    rooms_rooms,
    setRooms_rooms,
    resetRoomsData,
  } = useListingsStore();
  const hasCheckedForSavedData = useRef(false);
  const hasHydrated = useRef(false);
  const isRestoringRef = useRef(false);
  const notificationShownRef = useRef(false);

  /* ================= LOCALSTORAGE KEY ================= */
  const LOCALSTORAGE_KEY = propertyId ? `property-${propertyId}-rooms` : 'property-temp-rooms';

  // Allowed room types
  const allowedRoomTypes = [
    "Master Bedroom",
    "Guest Room",
    "Child Room",
    "Bedroom",
    "Bathroom",
    "Kitchen",
    "Dining Room",
    "Living Room",
    "Study",
    "Garage",
    "Laundry Room",
    "Basement",
    "Storage Room",
    "Nursery",
  ];

  // Allowed image formats for room media
  const ALLOWED_IMAGE_TYPES = [".jpg", ".jpeg", ".png", ".svg"];
  const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png"];

  // Get total rooms from Step 3 (OverviewStep)
  const totalRoomsRequired = listing?.numberOfRooms || 0;

  // Get dashboard path based on user role
  const getDashboardPath = () => {
    if (user?.role === 'superadmin') {
      return '/superadmin/listings-projects';
    } else if (user?.role === 'private-owner') {
      return '/private-owner/dashboard';
    } else if (user?.role === 'developer') {
      return '/developer/dashboard';
    }
    return '/agent/dashboard'; // Default to agent
  };
  const { data: existingRooms, isLoading } = useGetPropertyRooms(propertyId);
  const createRooms = useCreatePropertyRooms();
  const updateRooms = useUpdatePropertyRooms();
  const deleteRoom = useDeletePropertyRoom();
  const initialValuesRef = useRef(null);

  const [mediaDrawerOpened, setMediaDrawerOpened] = useState(false);
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(null);
  const [selectedWindowDirection, setSelectedWindowDirection] = useState(null);
  const [selectedBalconyDirection, setSelectedBalconyDirection] = useState(null);
  const [roomDraggedIndex, setRoomDraggedIndex] = useState(null);
  const [roomDragOverIndex, setRoomDragOverIndex] = useState(null);
  const [windowDraggedIndex, setWindowDraggedIndex] = useState(null);
  const [windowDragOverIndex, setWindowDragOverIndex] = useState(null);
  const [isDraggingOverContainer, setIsDraggingOverContainer] = useState(false);
  const [balconyDraggedIndex, setBalconyDraggedIndex] = useState(null);
  const [balconyDragOverIndex, setBalconyDragOverIndex] = useState(null);
  const [hasFormErrors, setHasFormErrors] = useState(false);
  const [showReloadModal, setShowReloadModal] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Reset hydration flag on mount to allow re-hydration when navigating back
  useEffect(() => {
    // Reset on mount to allow re-hydration
    hasHydrated.current = false;
    isRestoringRef.current = false;
    notificationShownRef.current = false;
  }, []);

  const directions = ["North", "East", "South", "West"];
  const viewOptions = [
    "Sea view",
    "City view/Skyline",
    "Blocked",
    "Park/Green view",
    "Mountain view",
    "Desert view",
    "Street view",
    "Other",
  ];

  const viewIcons = {
    "Sea view": "/icons/sea.svg",
    "City view/Skyline": "/icons/city.svg",
    "Blocked": "/icons/mountain.svg",
    "Park/Green view": "/icons/park.svg",
    "Mountain view": "/icons/mountain.svg",
    "Desert view": "/icons/mountain.svg",
    "Street view": "/icons/street.svg",
    "Other": "/icons/other.svg",
  };

  const form = useForm({
    initialValues: {
      rooms: [],
    },
    validate: {
      rooms: (value) => {
        // Check max 30 rooms
        if (value.length > 30) {
          return "Maximum 30 rooms allowed";
        }

        // Check if number of rooms matches total rooms from Step 3
        if (totalRoomsRequired > 0 && value.length !== totalRoomsRequired) {
          return "You have not added all required rooms.";
        }

        if (value.length === 0) {
          if (totalRoomsRequired > 0) {
            return "You have not added all required rooms.";
          }
          return "At least one room is required";
        }

        const errors = value.map((room, i) => {
          const roomErrors = {};

          // Room Name validation
          if (!room.roomName?.trim()) {
            roomErrors.roomName = `Room ${i + 1}: Name is required`;
          }

          // Room Type validation - mandatory and must be from allowed list
          if (!room.roomType?.trim()) {
            roomErrors.roomType = `Room ${i + 1}: Type is required`;
          } else if (!allowedRoomTypes.includes(room.roomType)) {
            roomErrors.roomType = `Room ${i + 1}: Invalid room type. Please select from allowed types.`;
          }

          // Room Media validation - min 3, max 10
          if (!room.roomImages || room.roomImages.length < 3) {
            roomErrors.roomImages = "Each room must have at least 3 images.";
          } else if (room.roomImages.length > 10) {
            roomErrors.roomImages = `Room ${i + 1}: Maximum 10 images allowed per room`;
          }

          // Room Amenities validation - mandatory, min 1
          if (!room.roomAmenities || room.roomAmenities.length === 0) {
            roomErrors.roomAmenities = `Room ${i + 1}: At least one amenity is required`;
          }

          // Window validation - if hasWindow, then each direction must have at least 1 image, max 5 per direction
          if (room.hasWindow) {
            if (!room.dav || room.dav.length === 0) {
              roomErrors.dav = `Room ${i + 1}: At least one window view is required if room has a window`;
            } else {
              for (let j = 0; j < room.dav.length; j++) {
                const v = room.dav[j];
                if (!v.directions || v.directions.length === 0) {
                  roomErrors.dav = `Room ${i + 1} Window view ${j + 1}: At least one direction is required`;
                  break;
                }
                if (!v.viewTypes || v.viewTypes.length === 0) {
                  roomErrors.dav = `Room ${i + 1} Window view ${j + 1}: At least one view type is required`;
                  break;
                }
                if (!v.windowViewImages || v.windowViewImages.length === 0) {
                  const directionNames = v.directions.join(", ");
                  roomErrors.dav = `Room ${i + 1}: Please attach at least one image per direction selected. (${directionNames})`;
                  break;
                }
                if (v.windowViewImages.length > 5) {
                  const directionNames = v.directions.join(", ");
                  roomErrors.dav = `Room ${i + 1}: Maximum 5 images allowed per direction. (${directionNames})`;
                  break;
                }
              }
            }
          }

          // Balcony validation - same as window
          if (room.hasBalcony) {
            if (!room.balconyDav || room.balconyDav.length === 0) {
              roomErrors.balconyDav = `Room ${i + 1}: At least one balcony view is required if room has a balcony`;
            } else {
              for (let j = 0; j < room.balconyDav.length; j++) {
                const v = room.balconyDav[j];
                if (!v.directions || v.directions.length === 0) {
                  roomErrors.balconyDav = `Room ${i + 1} Balcony view ${j + 1}: At least one direction is required`;
                  break;
                }
                if (!v.viewTypes || v.viewTypes.length === 0) {
                  roomErrors.balconyDav = `Room ${i + 1} Balcony view ${j + 1}: At least one view type is required`;
                  break;
                }
                if (!v.windowViewImages || v.windowViewImages.length === 0) {
                  const directionNames = v.directions.join(", ");
                  roomErrors.balconyDav = `Room ${i + 1}: Please attach at least one image per direction selected. (${directionNames})`;
                  break;
                }
                if (v.windowViewImages.length > 5) {
                  const directionNames = v.directions.join(", ");
                  roomErrors.balconyDav = `Room ${i + 1}: Maximum 5 images allowed per direction. (${directionNames})`;
                  break;
                }
              }
            }
          }

          return Object.keys(roomErrors).length > 0 ? roomErrors : null;
        });
        return errors.some((e) => e) ? errors : null;
      },
    },
  });

  /* ================= CHECK FOR SAVED DATA ON PAGE LOAD ================= */
  useEffect(() => {
    if (hasCheckedForSavedData.current) return;

    // Check if Zustand store has data in localStorage
    const zustandStoreKey = "user-listings-store";
    const zustandStoreData = localStorage.getItem(zustandStoreKey);

    if (zustandStoreData) {
      try {
        const parsed = JSON.parse(zustandStoreData);
        const state = parsed.state || parsed || {};
        
        // Check if there's meaningful rooms data in Zustand store
        const hasRoomsData = 
          (Array.isArray(state.rooms_rooms) && state.rooms_rooms.length > 0);

        if (hasRoomsData) {
          setShowReloadModal(true);
        }
      } catch (error) {
        console.error("Error parsing Zustand store data:", error);
      }
    }

    hasCheckedForSavedData.current = true;
  }, []);

  /* ================= RESTORE FROM ZUSTAND ON MOUNT/NAVIGATION ================= */
  useEffect(() => {
    // Prevent multiple restore attempts
    if (isRestoringRef.current || hasHydrated.current) return;

    // Check if Zustand has rooms data
    if (Array.isArray(rooms_rooms) && rooms_rooms.length > 0) {
      const restoredValues = {
        rooms: rooms_rooms
      };

      isRestoringRef.current = true;
      
      setTimeout(() => {
        form.setValues(restoredValues);
        initialValuesRef.current = restoredValues;
        setSelectedRoomIndex(0);

        // Show notification only once
        if (!notificationShownRef.current) {
          notifications.show({
            title: 'Data Restored',
            message: 'Your rooms data has been restored from saved cache.',
            color: 'blue',
            autoClose: 3000,
          });
          notificationShownRef.current = true;
        }

        hasHydrated.current = true;
        isRestoringRef.current = false;
      }, 0);
    } else {
      // If Zustand is empty, also check localStorage directly as fallback
      const zustandStoreKey = "user-listings-store";
      const zustandStoreData = localStorage.getItem(zustandStoreKey);
      
      if (zustandStoreData) {
        try {
          const parsed = JSON.parse(zustandStoreData);
          const state = parsed.state || parsed || {};
          
          if (Array.isArray(state.rooms_rooms) && state.rooms_rooms.length > 0) {
            const restoredValues = {
              rooms: state.rooms_rooms
            };

            isRestoringRef.current = true;
            
            setTimeout(() => {
              form.setValues(restoredValues);
              initialValuesRef.current = restoredValues;
              setSelectedRoomIndex(0);

              // Sync back to Zustand store
              setRooms_rooms(state.rooms_rooms);

              // Show notification only once
              if (!notificationShownRef.current) {
                notifications.show({
                  title: 'Data Restored',
                  message: 'Your rooms data has been restored from saved cache.',
                  color: 'blue',
                  autoClose: 3000,
                });
                notificationShownRef.current = true;
              }

              hasHydrated.current = true;
              isRestoringRef.current = false;
            }, 0);
          }
        } catch (error) {
          console.error("Error parsing Zustand store data for restore:", error);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps to run only once on mount

  /* ================= HYDRATE FROM EXISTING ROOMS ================= */
  useEffect(() => {
    // Priority: 1. Existing rooms from API, 2. Zustand (already handled above), 3. LocalStorage
    if (hasHydrated.current || isRestoringRef.current) return;

    if (existingRooms && existingRooms.length > 0) {
      const formatted = existingRooms.map((room) => ({
        ...room,
        roomImages: room.roomImages || [],
        roomAmenities: room.roomAmenities || [],
        hasWindow: room.hasWindow || false,
        dav: room.windowDetails || [],
        hasBalcony: room.hasBalcony || false,
        balconyDav: room.balconyDetails || [],
      }));
      
      isRestoringRef.current = true;
      
      setTimeout(() => {
        form.setValues({ rooms: formatted });
        initialValuesRef.current = { rooms: formatted };
        setSelectedRoomIndex(0);
        
        // Sync to Zustand
        setRooms_rooms(formatted);
        
        hasHydrated.current = true;
        isRestoringRef.current = false;
      }, 0);
    } else {
      // Check localStorage as fallback
      const savedData = localStorage.getItem(LOCALSTORAGE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          if (parsed.values && Array.isArray(parsed.values.rooms) && parsed.values.rooms.length > 0) {
            isRestoringRef.current = true;
            
            setTimeout(() => {
              form.setValues(parsed.values);
              initialValuesRef.current = parsed.values;
              setSelectedRoomIndex(0);
              
              // Sync to Zustand
              setRooms_rooms(parsed.values.rooms);
              
              hasHydrated.current = true;
              isRestoringRef.current = false;
            }, 0);
          }
        } catch (error) {
          console.error("Error parsing localStorage data:", error);
        }
      } else {
        // No data anywhere, set empty
        form.setValues({ rooms: [] });
        initialValuesRef.current = { rooms: [] };
        setSelectedRoomIndex(null);
        hasHydrated.current = true;
      }
    }
  }, [existingRooms, setRooms_rooms]);

  /* ================= SYNC FORM → ZUSTAND + LOCALSTORAGE ================= */
  useEffect(() => {
    // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
    // Also skip if we're currently restoring data
    if (!hasHydrated.current || isRestoringRef.current) return;

    // Only sync if there's actual data to prevent overwriting with empty values
    const hasFormData = 
      Array.isArray(form.values.rooms) && form.values.rooms.length > 0;
    
    if (!hasFormData) return;

    // Sync to Zustand store
    setRooms_rooms(form.values.rooms);

    // Save to localStorage as backup
    localStorage.setItem(
      LOCALSTORAGE_KEY,
      JSON.stringify({ values: form.values })
    );

    // Track unsaved changes
    setHasUnsavedChanges(true);
  }, [form.values, setRooms_rooms]);

  // Validate form on value changes and update error state
  useEffect(() => {
    if (hasFormErrors) {
      const validation = form.validate();
      if (!validation.hasErrors) {
        setHasFormErrors(false);
      }
    }
  }, [form.values]);

  useEffect(() => {
    if (selectedRoomIndex !== null && form.values.rooms.length > 0 && form.values.rooms[selectedRoomIndex]) {
      const currentDav = form.values.rooms[selectedRoomIndex]?.dav || [];
      const initialWindowDir = directions.find((d) => currentDav.some((v) => v.directions.includes(d))) || directions[0];
      setSelectedWindowDirection(initialWindowDir);

      const currentBalconyDav = form.values.rooms[selectedRoomIndex]?.balconyDav || [];
      const initialBalconyDir = directions.find((d) => currentBalconyDav.some((v) => v.directions.includes(d))) || directions[0];
      setSelectedBalconyDirection(initialBalconyDir);
    } else {
      setSelectedWindowDirection(null);
      setSelectedBalconyDirection(null);
    }
  }, [selectedRoomIndex]);

  const hasChanges = () => {
    if (!initialValuesRef.current) return true;
    return JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current);
  };

  const handleAddRoom = (room) => {
    // Check max 30 rooms
    if (form.values.rooms.length >= 30) {
      notifications.show({
        title: "Maximum Rooms Reached",
        message: "Maximum 30 rooms allowed.",
        color: "orange",
      });
      return;
    }

    // If total rooms required is set, don't allow adding more than required
    if (totalRoomsRequired > 0 && form.values.rooms.length >= totalRoomsRequired) {
      notifications.show({
        title: "Required Rooms Reached",
        message: `You have added all ${totalRoomsRequired} required rooms.`,
        color: "blue",
      });
      return;
    }

    const newRoom = {
      roomName: room.roomName || `Room ${form.values.rooms.length + 1}`,
      roomType: room.roomType,
      roomImages: [],
      roomAmenities: [],
      hasWindow: false,
      dav: [],
      hasBalcony: false,
      balconyDav: [],
    };
    form.insertListItem("rooms", newRoom);
    setSelectedRoomIndex(form.values.rooms.length);
  };



  const handleRoomRemoveImage = (index) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const path = `rooms.${selectedRoomIndex}.roomImages`;
    const currentImages = form.values.rooms[selectedRoomIndex]?.roomImages || [];
    const updated = currentImages.filter((_, idx) => idx !== index);
    form.setFieldValue(path, updated);
  };

  const handleRoomDragStart = (e, index) => {
    setRoomDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleRoomDragOver = (e, index) => {
    e.preventDefault();
    setRoomDragOverIndex(index);
  };

  const handleRoomDragLeave = () => {
    setRoomDragOverIndex(null);
  };

  // const validateImageFormat = (fileUrl, fileName) => {
  //   // Check file extension
  //   const fileExtension = fileName?.toLowerCase().substring(fileName.lastIndexOf("."));
  //   if (fileExtension && !ALLOWED_IMAGE_TYPES.includes(fileExtension)) {
  //     return false;
  //   }
  //   // If we have the file type from media object, check MIME type
  //   // For now, we'll rely on extension check since we're working with URLs
  //   return true;
  // };
  // Helper function to validate image/video formats
  const validateMediaFormat = (fileUrl, fileName) => {
    const allowedImageExtensions = [".jpg", ".jpeg", ".png", ".svg"];
    const allowedVideoExtensions = [".mp4"];
    const extension = (fileName || fileUrl).toLowerCase().split(".").pop();
    const extWithDot = "." + extension;

    return allowedImageExtensions.includes(extWithDot) || allowedVideoExtensions.includes(extWithDot);
  };


  // const handleRoomDrop = (e, dropIndex) => {
  //   e.preventDefault();
  //   if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
  //   const path = `rooms.${selectedRoomIndex}.roomImages`;
  //   let updatedImages = [...(form.values.rooms[selectedRoomIndex]?.roomImages || [])];
  //   const mediaString = e.dataTransfer.getData("mediaItem");
  //   if (mediaString) {
  //     try {
  //       const media = JSON.parse(mediaString);

  //       // Check max 10 images
  //       if (updatedImages.length >= 10) {
  //         notifications.show({
  //           title: "Maximum Images Reached",
  //           message: "Maximum 10 images allowed per room. Remove some images first.",
  //           color: "orange",
  //         });
  //         return;
  //       }

  //       // Validate image format (JPG, PNG only)
  //       // const fileName = media.fileName || media.name || media.fileUrl || "";
  //       // if (!validateImageFormat(media.fileUrl, fileName)) {
  //       //   notifications.show({
  //       //     title: "Unsupported Format",
  //       //     message: "Only JPG, PNG, and SVG images are allowed for room media.",
  //       //     color: "red",
  //       //   });
  //       //   return;
  //       // }
  //       const fileName = media.fileName || media.name || media.fileUrl || "";
  //       if (!validateMediaFormat(media.fileUrl, fileName)) {
  //         notifications.show({
  //           title: "Unsupported Format",
  //           message: "Only JPG, PNG, SVG images and MP4 videos are allowed for room media.",
  //           color: "red",
  //         });
  //         return;
  //       }


  //       updatedImages.splice(dropIndex, 0, media.fileUrl);
  //       notifications.show({
  //         title: "Media Added",
  //         message: "Successfully added media to room",
  //         color: "green",
  //       });
  //     } catch (error) {
  //       console.error("Error parsing dragged media:", error);
  //     }
  //   } else if (roomDraggedIndex !== null && roomDraggedIndex !== dropIndex) {
  //     const [dragged] = updatedImages.splice(roomDraggedIndex, 1);
  //     updatedImages.splice(dropIndex, 0, dragged);
  //   }
  //   form.setFieldValue(path, updatedImages);
  //   setRoomDraggedIndex(null);
  //   setRoomDragOverIndex(null);
  // };


  const handleRoomDrop = (e, dropIndex) => {
    e.preventDefault();
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;

    const path = `rooms.${selectedRoomIndex}.roomImages`;
    let updatedImages = [...(form.values.rooms[selectedRoomIndex]?.roomImages || [])];

    const mediaItemsString = e.dataTransfer.getData('mediaItems');
    const mediaString = e.dataTransfer.getData('mediaItem');

    if (mediaItemsString) {
      // Handle multiple selected images
      try {
        const mediaItems = JSON.parse(mediaItemsString);

        // Filter valid media (within limit, correct format)
        const validMedia = [];
        const invalidFormats = [];
        const maxReached = updatedImages.length >= 10;

        for (const media of mediaItems) {
          const mediaUrl = media.fileUrl || media.url || media.src;
          const fileName = media.fileName || media.name || mediaUrl || "";

          // Check if we've reached the limit
          if (updatedImages.length + validMedia.length >= 10) {
            break;
          }

          // Validate format
          if (!validateMediaFormat(mediaUrl, fileName)) {
            invalidFormats.push(fileName);
            continue;
          }

          // Check for duplicates
          if (updatedImages.includes(mediaUrl) || validMedia.includes(mediaUrl)) {
            continue;
          }

          validMedia.push(mediaUrl);
        }

        // Show notifications for any issues
        if (maxReached && mediaItems.length > 0) {
          notifications.show({
            title: 'Maximum Images Reached',
            message: 'Maximum 10 images allowed per room.',
            color: 'orange',
          });
        } else if (invalidFormats.length > 0 && validMedia.length === 0) {
          notifications.show({
            title: 'Unsupported Format',
            message: 'Only JPG, PNG, SVG images and MP4 videos are allowed.',
            color: 'red',
          });
        } else if (invalidFormats.length > 0) {
          notifications.show({
            title: 'Some Media Skipped',
            message: `Added ${validMedia.length} media. ${invalidFormats.length} skipped (unsupported format).`,
            color: 'yellow',
          });
        }

        // Add valid media
        if (validMedia.length > 0) {
          updatedImages.splice(dropIndex, 0, ...validMedia);
          // Ensure we don't exceed 10 images
          updatedImages = updatedImages.slice(0, 10);

          form.setFieldValue(path, updatedImages);

          notifications.show({
            title: "Media Added",
            message: `Successfully added ${validMedia.length} media to room`,
            color: "green",
          });
        }
      } catch (error) {
        console.error('Error parsing dragged media items:', error);
      }
    } else if (mediaString) {
      // Handle single image (backward compatibility)
      try {
        const media = JSON.parse(mediaString);
        const mediaUrl = media.fileUrl || media.url || media.src;
        const fileName = media.fileName || media.name || mediaUrl || "";

        // Check max 10 images
        if (updatedImages.length >= 10) {
          notifications.show({
            title: "Maximum Images Reached",
            message: "Maximum 10 images allowed per room. Remove some images first.",
            color: "orange",
          });
          setRoomDraggedIndex(null);
          setRoomDragOverIndex(null);
          return;
        }

        // Validate format
        if (!validateMediaFormat(mediaUrl, fileName)) {
          notifications.show({
            title: "Unsupported Format",
            message: "Only JPG, PNG, SVG images and MP4 videos are allowed for room media.",
            color: "red",
          });
          setRoomDraggedIndex(null);
          setRoomDragOverIndex(null);
          return;
        }

        // Check for duplicates
        if (updatedImages.includes(mediaUrl)) {
          notifications.show({
            title: 'Duplicate Media',
            message: 'This media is already in the room.',
            color: 'red',
          });
          setRoomDraggedIndex(null);
          setRoomDragOverIndex(null);
          return;
        }

        updatedImages.splice(dropIndex, 0, mediaUrl);
        form.setFieldValue(path, updatedImages);

        notifications.show({
          title: "Media Added",
          message: "Successfully added media to room",
          color: "green",
        });
      } catch (error) {
        console.error("Error parsing dragged media:", error);
      }
    } else {
      // Handle reordering existing images
      if (roomDraggedIndex === null || roomDraggedIndex === dropIndex) {
        setRoomDraggedIndex(null);
        setRoomDragOverIndex(null);
        return;
      }

      const [dragged] = updatedImages.splice(roomDraggedIndex, 1);
      updatedImages.splice(dropIndex, 0, dragged);
      form.setFieldValue(path, updatedImages);
    }

    setRoomDraggedIndex(null);
    setRoomDragOverIndex(null);
  };

  const handleRoomDragEnd = () => {
    setRoomDraggedIndex(null);
    setRoomDragOverIndex(null);
  };

  const getCurrentWindowView = () => {
    if (!selectedWindowDirection || selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) {
      return { directions: [], viewTypes: [], windowViewImages: [], otherViewText: "" };
    }
    const currentDav = form.values.rooms[selectedRoomIndex]?.dav || [];
    const view = currentDav.find((v) => v.directions.includes(selectedWindowDirection)) || { directions: [selectedWindowDirection], viewTypes: [], windowViewImages: [], otherViewText: "" };
    return {
      directions: Array.isArray(view.directions) ? view.directions : [selectedWindowDirection],
      viewTypes: Array.isArray(view.viewTypes) ? view.viewTypes : [],
      windowViewImages: Array.isArray(view.windowViewImages) ? view.windowViewImages : [],
      otherViewText: view.otherViewText || "",
    };
  };

  const updateCurrentWindowView = (updatedView) => {
    if (!selectedWindowDirection || selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const path = `rooms.${selectedRoomIndex}.dav`;
    const currentDav = form.values.rooms[selectedRoomIndex]?.dav || [];
    const viewIndex = currentDav.findIndex((v) => v.directions.includes(selectedWindowDirection));
    if (viewIndex !== -1) {
      form.setFieldValue(`${path}.${viewIndex}`, updatedView);
    } else {
      form.setFieldValue(path, [...currentDav, updatedView]);
    }
  };

  const handleWindowDirectionToggle = (direction) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const path = `rooms.${selectedRoomIndex}.dav`;
    let currentDav = form.values.rooms[selectedRoomIndex]?.dav || [];
    const viewIndex = currentDav.findIndex((v) => v.directions.includes(direction));
    if (viewIndex !== -1) {
      currentDav = currentDav.filter((_, idx) => idx !== viewIndex);
      form.setFieldValue(path, currentDav);
      if (selectedWindowDirection === direction) {
        const remaining = directions.find((d) => currentDav.some((v) => v.directions.includes(d))) || null;
        setSelectedWindowDirection(remaining);
      }
    } else {
      if (currentDav.some((v) => v.directions.includes(direction))) {
        notifications.show({
          title: "Error",
          message: `Direction ${direction} is already selected for this window`,
          color: "red",
        });
        return;
      }
      const newView = { directions: [direction], viewTypes: [], windowViewImages: [] };
      currentDav = [...currentDav, newView];
      form.setFieldValue(path, currentDav);
      setSelectedWindowDirection(direction);
    }
    console.log('Updated windowDav:', currentDav); // Debug log
  };

  const handleWindowSelectDirection = (direction) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const currentDav = form.values.rooms[selectedRoomIndex]?.dav || [];
    if (currentDav.some((v) => v.directions.includes(direction))) {
      setSelectedWindowDirection(direction);
    }
  };

  const handleWindowViewToggle = (viewType) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex] || !selectedWindowDirection) return;
    const currentView = getCurrentWindowView();
    const isSelected = currentView.viewTypes.includes(viewType);

    const updatedViewTypes = isSelected
      ? currentView.viewTypes.filter((v) => v !== viewType)
      : [...currentView.viewTypes, viewType];

    updateCurrentWindowView({
      ...currentView,
      viewTypes: updatedViewTypes,
      // Clear otherViewText when "Other" is unchecked
      otherViewText: viewType === "Other" && !updatedViewTypes.includes("Other") ? "" : currentView.otherViewText,
    });
  };

  const handleWindowRemoveImage = (index) => {
    const currentView = getCurrentWindowView();
    const updatedImages = currentView.windowViewImages.filter((_, idx) => idx !== index);
    updateCurrentWindowView({
      ...currentView,
      windowViewImages: updatedImages,
    });
  };

  const handleWindowDragStart = (e, index) => {
    setWindowDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleWindowDragOver = (e, index) => {
    e.preventDefault();
    setWindowDragOverIndex(index);
  };

  const handleWindowDragLeave = () => {
    setWindowDragOverIndex(null);
  };

  const handleWindowDrop = (e, dropIndex) => {
    e.preventDefault();
    const currentView = getCurrentWindowView();
    let updatedImages = [...(currentView.windowViewImages || [])];
    const mediaItemsString = e.dataTransfer.getData('mediaItems');
    const mediaString = e.dataTransfer.getData('mediaItem');

    const MAX_PER_DIRECTION = 5;

    if (mediaItemsString) {
      try {
        const mediaItems = JSON.parse(mediaItemsString);

        const validMedia = [];
        const invalidFormats = [];
        const maxReached = updatedImages.length >= MAX_PER_DIRECTION;

        for (const media of mediaItems) {
          const mediaUrl = media.fileUrl || media.url || media.src;
          const fileName = media.fileName || media.name || mediaUrl || '';

          if (updatedImages.length + validMedia.length >= MAX_PER_DIRECTION) break;

          if (!validateMediaFormat(mediaUrl, fileName)) {
            invalidFormats.push(fileName);
            continue;
          }

          if (updatedImages.includes(mediaUrl) || validMedia.includes(mediaUrl)) continue;

          validMedia.push(mediaUrl);
        }

        if (maxReached && mediaItems.length > 0) {
          notifications.show({ title: 'Maximum Images Reached', message: `Maximum ${MAX_PER_DIRECTION} images allowed per direction.`, color: 'orange' });
        } else if (invalidFormats.length > 0 && validMedia.length === 0) {
          notifications.show({ title: 'Unsupported Format', message: 'Only JPG, PNG, SVG images and MP4 videos are allowed.', color: 'red' });
        } else if (invalidFormats.length > 0) {
          notifications.show({ title: 'Some Media Skipped', message: `Added ${validMedia.length} media. ${invalidFormats.length} skipped (unsupported format).`, color: 'yellow' });
        }

        if (validMedia.length > 0) {
          updatedImages.splice(dropIndex, 0, ...validMedia);
          updatedImages = updatedImages.slice(0, MAX_PER_DIRECTION);
        }
      } catch (error) {
        console.error('Error parsing dragged media items:', error);
      }
    } else if (mediaString) {
      try {
        const media = JSON.parse(mediaString);
        const mediaUrl = media.fileUrl || media.url || media.src;
        const fileName = media.fileName || media.name || mediaUrl || '';

        if (updatedImages.length >= MAX_PER_DIRECTION) {
          notifications.show({ title: 'Maximum Images Reached', message: `Maximum ${MAX_PER_DIRECTION} images allowed per direction. Remove some images first.`, color: 'orange' });
          setWindowDraggedIndex(null);
          setWindowDragOverIndex(null);
          return;
        }

        if (!validateMediaFormat(mediaUrl, fileName)) {
          notifications.show({ title: 'Unsupported Format', message: 'Only JPG, PNG, SVG images and MP4 videos are allowed for view media.', color: 'red' });
          setWindowDraggedIndex(null);
          setWindowDragOverIndex(null);
          return;
        }

        if (updatedImages.includes(mediaUrl)) {
          notifications.show({ title: 'Duplicate Media', message: 'This media is already added.', color: 'red' });
          setWindowDraggedIndex(null);
          setWindowDragOverIndex(null);
          return;
        }

        updatedImages.splice(dropIndex, 0, mediaUrl);
      } catch (error) {
        console.error('Error parsing dragged media:', error);
      }
    } else if (windowDraggedIndex !== null && windowDraggedIndex !== dropIndex) {
      const [dragged] = updatedImages.splice(windowDraggedIndex, 1);
      updatedImages.splice(dropIndex, 0, dragged);
    }

    updateCurrentWindowView({ ...currentView, windowViewImages: updatedImages });
    setWindowDraggedIndex(null);
    setWindowDragOverIndex(null);
  };

  const handleWindowDragEnd = () => {
    setWindowDraggedIndex(null);
    setWindowDragOverIndex(null);
  };

  const getCurrentBalconyView = () => {
    if (!selectedBalconyDirection || selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) {
      return { directions: [], viewTypes: [], windowViewImages: [], otherViewText: "" };
    }
    const currentBalconyDav = form.values.rooms[selectedRoomIndex]?.balconyDav || [];
    const view = currentBalconyDav.find((v) => v.directions.includes(selectedBalconyDirection)) || { directions: [selectedBalconyDirection], viewTypes: [], windowViewImages: [], otherViewText: "" };
    return {
      directions: Array.isArray(view.directions) ? view.directions : [selectedBalconyDirection],
      viewTypes: Array.isArray(view.viewTypes) ? view.viewTypes : [],
      windowViewImages: Array.isArray(view.windowViewImages) ? view.windowViewImages : [],
      otherViewText: view.otherViewText || "",
    };
  };

  const updateCurrentBalconyView = (updatedView) => {
    if (!selectedBalconyDirection || selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const path = `rooms.${selectedRoomIndex}.balconyDav`;
    const currentBalconyDav = form.values.rooms[selectedRoomIndex]?.balconyDav || [];
    const viewIndex = currentBalconyDav.findIndex((v) => v.directions.includes(selectedBalconyDirection));
    if (viewIndex !== -1) {
      form.setFieldValue(`${path}.${viewIndex}`, updatedView);
    } else {
      form.setFieldValue(path, [...currentBalconyDav, updatedView]);
    }
  };

  const handleBalconyDirectionToggle = (direction) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const path = `rooms.${selectedRoomIndex}.balconyDav`;
    let currentBalconyDav = form.values.rooms[selectedRoomIndex]?.balconyDav || [];
    const viewIndex = currentBalconyDav.findIndex((v) => v.directions.includes(direction));
    if (viewIndex !== -1) {
      currentBalconyDav = currentBalconyDav.filter((_, idx) => idx !== viewIndex);
      form.setFieldValue(path, currentBalconyDav);
      if (selectedBalconyDirection === direction) {
        const remaining = directions.find((d) => currentBalconyDav.some((v) => v.directions.includes(d))) || null;
        setSelectedBalconyDirection(remaining);
      }
    } else {
      if (currentBalconyDav.some((v) => v.directions.includes(direction))) {
        notifications.show({
          title: "Error",
          message: `Direction ${direction} is already selected for this balcony`,
          color: "red",
        });
        return;
      }
      const newView = { directions: [direction], viewTypes: [], windowViewImages: [] };
      currentBalconyDav = [...currentBalconyDav, newView];
      form.setFieldValue(path, currentBalconyDav);
      setSelectedBalconyDirection(direction);
    }
    console.log('Updated balconyDav:', currentBalconyDav); // Debug log
  };

  const handleBalconySelectDirection = (direction) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex]) return;
    const currentBalconyDav = form.values.rooms[selectedRoomIndex]?.balconyDav || [];
    if (currentBalconyDav.some((v) => v.directions.includes(direction))) {
      setSelectedBalconyDirection(direction);
    }
  };

  const handleBalconyViewToggle = (viewType) => {
    if (selectedRoomIndex === null || !form.values.rooms[selectedRoomIndex] || !selectedBalconyDirection) return;
    const currentView = getCurrentBalconyView();
    const isSelected = currentView.viewTypes.includes(viewType);

    const updatedViewTypes = isSelected
      ? currentView.viewTypes.filter((v) => v !== viewType)
      : [...currentView.viewTypes, viewType];

    updateCurrentBalconyView({
      ...currentView,
      viewTypes: updatedViewTypes,
      // Clear otherViewText when "Other" is unchecked
      otherViewText: viewType === "Other" && !updatedViewTypes.includes("Other") ? "" : currentView.otherViewText,
    });
  };

  const handleBalconyRemoveImage = (index) => {
    const currentView = getCurrentBalconyView();
    const updatedImages = currentView.windowViewImages.filter((_, idx) => idx !== index);
    updateCurrentBalconyView({
      ...currentView,
      windowViewImages: updatedImages,
    });
  };

  const handleBalconyDragStart = (e, index) => {
    setBalconyDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleBalconyDragOver = (e, index) => {
    e.preventDefault();
    setBalconyDragOverIndex(index);
  };

  const handleBalconyDragLeave = () => {
    setBalconyDragOverIndex(null);
  };

  const handleBalconyDrop = (e, dropIndex) => {
    e.preventDefault();
    const currentView = getCurrentBalconyView();
    let updatedImages = [...(currentView.windowViewImages || [])];
    const mediaItemsString = e.dataTransfer.getData('mediaItems');
    const mediaString = e.dataTransfer.getData('mediaItem');

    const MAX_PER_DIRECTION = 5;

    if (mediaItemsString) {
      try {
        const mediaItems = JSON.parse(mediaItemsString);

        const validMedia = [];
        const invalidFormats = [];
        const maxReached = updatedImages.length >= MAX_PER_DIRECTION;

        for (const media of mediaItems) {
          const mediaUrl = media.fileUrl || media.url || media.src;
          const fileName = media.fileName || media.name || mediaUrl || '';

          if (updatedImages.length + validMedia.length >= MAX_PER_DIRECTION) break;

          if (!validateMediaFormat(mediaUrl, fileName)) {
            invalidFormats.push(fileName);
            continue;
          }

          if (updatedImages.includes(mediaUrl) || validMedia.includes(mediaUrl)) continue;

          validMedia.push(mediaUrl);
        }

        if (maxReached && mediaItems.length > 0) {
          notifications.show({ title: 'Maximum Images Reached', message: `Maximum ${MAX_PER_DIRECTION} images allowed per direction.`, color: 'orange' });
        } else if (invalidFormats.length > 0 && validMedia.length === 0) {
          notifications.show({ title: 'Unsupported Format', message: 'Only JPG, PNG, SVG images and MP4 videos are allowed.', color: 'red' });
        } else if (invalidFormats.length > 0) {
          notifications.show({ title: 'Some Media Skipped', message: `Added ${validMedia.length} media. ${invalidFormats.length} skipped (unsupported format).`, color: 'yellow' });
        }

        if (validMedia.length > 0) {
          updatedImages.splice(dropIndex, 0, ...validMedia);
          updatedImages = updatedImages.slice(0, MAX_PER_DIRECTION);
        }
      } catch (error) {
        console.error('Error parsing dragged media items:', error);
      }
    } else if (mediaString) {
      try {
        const media = JSON.parse(mediaString);
        const mediaUrl = media.fileUrl || media.url || media.src;
        const fileName = media.fileName || media.name || mediaUrl || '';

        if (updatedImages.length >= MAX_PER_DIRECTION) {
          notifications.show({ title: 'Maximum Images Reached', message: `Maximum ${MAX_PER_DIRECTION} images allowed per direction. Remove some images first.`, color: 'orange' });
          setBalconyDraggedIndex(null);
          setBalconyDragOverIndex(null);
          return;
        }

        if (!validateMediaFormat(mediaUrl, fileName)) {
          notifications.show({ title: 'Unsupported Format', message: 'Only JPG, PNG, SVG images and MP4 videos are allowed for view media.', color: 'red' });
          setBalconyDraggedIndex(null);
          setBalconyDragOverIndex(null);
          return;
        }

        if (updatedImages.includes(mediaUrl)) {
          notifications.show({ title: 'Duplicate Media', message: 'This media is already added.', color: 'red' });
          setBalconyDraggedIndex(null);
          setBalconyDragOverIndex(null);
          return;
        }

        updatedImages.splice(dropIndex, 0, mediaUrl);
      } catch (error) {
        console.error('Error parsing dragged media:', error);
      }
    } else if (balconyDraggedIndex !== null && balconyDraggedIndex !== dropIndex) {
      const [dragged] = updatedImages.splice(balconyDraggedIndex, 1);
      updatedImages.splice(dropIndex, 0, dragged);
    }

    updateCurrentBalconyView({ ...currentView, windowViewImages: updatedImages });
    setBalconyDraggedIndex(null);
    setBalconyDragOverIndex(null);
  };

  const handleBalconyDragEnd = () => {
    setBalconyDraggedIndex(null);
    setBalconyDragOverIndex(null);
  };

  const handleKeepData = () => {
    // Do nothing, keep Zustand + localStorage
    setShowReloadModal(false);
  };

  const handleDiscardData = () => {
    // Clear Zustand rooms data
    resetRoomsData();

    // Remove component's localStorage
    localStorage.removeItem(LOCALSTORAGE_KEY);

    // Clear Zustand store's localStorage as well
    const zustandStoreKey = "user-listings-store";
    const zustandStoreData = localStorage.getItem(zustandStoreKey);
    if (zustandStoreData) {
      try {
        const parsed = JSON.parse(zustandStoreData);
        // Reset only rooms fields, keep other data if any
        parsed.state = {
          ...parsed.state,
          rooms_rooms: [],
        };
        localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
      } catch (error) {
        console.error("Error clearing Zustand store:", error);
        // If parsing fails, just remove the entire store
        localStorage.removeItem(zustandStoreKey);
      }
    }

    // Reset form
    form.setValues({ rooms: [] });
    initialValuesRef.current = { rooms: [] };
    setSelectedRoomIndex(null);

    setShowReloadModal(false);
  };

  const handleSaveAsDraft = async () => {
    // NO VALIDATION for draft
    try {
      const hasData = form.values.rooms && form.values.rooms.length > 0;
      const hasExistingData = existingRooms && existingRooms.length > 0;

      // If no data at all (no existing, no new), show message
      if (!hasData && !hasExistingData) {
        notifications.show({
          title: 'No Changes',
          message: 'No changes detected to save.',
          color: 'yellow',
        });
        return;
      }

      // Prepare rooms data
      const roomsData = form.values.rooms.map((room) => ({
        roomName: room.roomName || '',
        roomType: room.roomType || '',
        roomImages: room.roomImages || [],
        roomAmenities: room.roomAmenities || [],
        hasWindow: room.hasWindow || false,
        windowDetails: (room.dav || []).map((d) => ({
          directions: d.directions || [],
          viewTypes: d.viewTypes || [],
          windowViewImages: d.windowViewImages || [],
        })),
        hasBalcony: room.hasBalcony || false,
        balconyDetails: (room.balconyDav || []).map((d) => ({
          directions: d.directions || [],
          viewTypes: d.viewTypes || [],
          windowViewImages: d.windowViewImages || [],
        })),
      }));

      // If we have existing rooms, ALWAYS save (even if no changes)
      if (hasExistingData) {
        await updateRooms.mutateAsync({ propertyId, rooms: roomsData, isDraft: true });
      } else {
        // Create new rooms
        await createRooms.mutateAsync({ propertyId, rooms: roomsData, isDraft: true });
      }

      initialValuesRef.current = { ...form.values };
      setHasUnsavedChanges(false);

      notifications.show({
        title: 'Saved',
        message: 'Your changes have been saved successfully.',
        color: 'green',
      });
    } catch (error) {
      console.error('Error saving:', error);
      notifications.show({
        title: 'Save Failed',
        message: 'An error occurred while saving the draft. Please try again.',
        color: 'red',
      });
    }
  };

  const handleSubmit = async () => {
    console.log('Form values before submission:', form.values); // Debug log
    const validation = form.validate();
    setHasFormErrors(validation.hasErrors);
    if (!validation.hasErrors) {
      const roomsData = form.values.rooms.map((room) => ({
        roomName: room.roomName,
        roomType: room.roomType,
        roomImages: room.roomImages || [],
        roomAmenities: room.roomAmenities || [],
        hasWindow: room.hasWindow,
        windowDetails: (room.dav || []).map((d) => ({
          directions: d.directions,
          viewTypes: d.viewTypes || [],
          windowViewImages: d.windowViewImages || [],
        })),
        hasBalcony: room.hasBalcony,
        balconyDetails: (room.balconyDav || []).map((d) => ({
          directions: d.directions,
          viewTypes: d.viewTypes || [],
          windowViewImages: d.windowViewImages || [],
        })),
      }));
      console.log('Payload for submission:', roomsData); // Debug log
      if (existingRooms && existingRooms.length > 0) {
        if (hasChanges()) {
          await updateRooms.mutateAsync({ propertyId, rooms: roomsData });
          initialValuesRef.current = form.values;
        }
      } else {
        await createRooms.mutateAsync({ propertyId, rooms: roomsData });
        initialValuesRef.current = form.values;
      }
      onNext();
    }
  };

  const currentRoom = selectedRoomIndex !== null && form.values.rooms[selectedRoomIndex] ? form.values.rooms[selectedRoomIndex] : {};
  // Ensure errors is an array and get errors for current room
  const roomErrorsArray = Array.isArray(form.errors.rooms) ? form.errors.rooms : [];
  const currentRoomErrors = roomErrorsArray[selectedRoomIndex] || {};
  const currentWindowDav = currentRoom.dav || [];
  const currentBalconyDav = currentRoom.balconyDav || [];
  const currentWindowView = getCurrentWindowView();
  const currentBalconyView = getCurrentBalconyView();
  const currentRoomImages = currentRoom.roomImages || [];
  const currentWindowImages = currentWindowView.windowViewImages || [];
  const currentBalconyImages = currentBalconyView.windowViewImages || [];

  const handleRemoveRoom = async (index) => {
    const roomToRemove = form.values.rooms[index];

    // Check if this room exists in backend (has an id)
    const existingRoom = existingRooms?.find((r, i) => i === index);

    if (existingRoom && existingRoom.id) {
      // Room exists in backend - call API to delete
      try {
        await deleteRoom.mutateAsync({ propertyId, roomId: existingRoom.id });

        notifications.show({
          title: 'Success',
          message: 'Room deleted successfully.',
          color: 'green',
        });
      } catch (error) {
        console.error('Error deleting room:', error);
        notifications.show({
          title: 'Delete Failed',
          message: 'Failed to delete room. Please try again.',
          color: 'red',
        });
        return; // Don't remove from UI if backend deletion failed
      }
    }

    // Remove from form (both for new rooms and after successful backend deletion)
    form.removeListItem("rooms", index);

    // Update selected index
    if (selectedRoomIndex === index) {
      setSelectedRoomIndex(form.values.rooms.length > 1 ? Math.min(index, form.values.rooms.length - 2) : null);
    } else if (selectedRoomIndex > index && selectedRoomIndex > 0) {
      setSelectedRoomIndex(selectedRoomIndex - 1);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading Rooms...</div>
        </div>
      </div>
    );
  }

  return (
    <div className=" mx-auto space-y-4 !overflow-x-hidden">
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold">Room layout</h1>
            <p className="text-[#4B5563]">Add all the rooms available in your property</p>
          </div>
          {totalRoomsRequired > 0 && (
            <div className="text-right">
              <p className="text-sm text-[#4B5563]">
                Required: <span className="font-semibold text-[#1E293B]">{totalRoomsRequired}/  <span className={`font-semibold ${form.values.rooms.length === totalRoomsRequired ? 'text-green-600' : 'text-orange-600'}`}>
                  {form.values.rooms.length}
                </span></span> rooms
              </p>

            </div>
          )}
        </div>
        {form.errors.rooms && typeof form.errors.rooms === 'string' && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {form.errors.rooms}
          </div>
        )}
      </div>

      {form.values.rooms.length > 0 && (
        <div className="flex gap-2 items-stretch">
          <div className="flex min-w-0 gap-2 overflow-x-auto scroll-hidden-container">
            {form.values.rooms.map((room, index) => {
              const roomErrors = roomErrorsArray[index] || {};
              const hasErrors = Object.keys(roomErrors).length > 0;

              return (
                <div
                  key={index}
                  onClick={() => setSelectedRoomIndex(index)}
                  role="button"
                  className={`flex shrink-0 gap-2 items-center py-2 px-4 cursor-pointer border-b border-primary relative ${selectedRoomIndex === index ? "bg-brand-blue-light" : ""}`}
                >
                  <p className="text-brand-gray-muted font-bold">
                    Room: {index + 1} {room.roomType}
                  </p>
                  {/* Error indicator badge */}
                  {hasErrors && (
                    <span className="absolute top-1 right-8 w-2 h-2 bg-red-500 rounded-full" title="This room has errors"></span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveRoom(index);
                    }}
                    className="text-brand-gray-muted font-bold"
                  >
                    <IconX stroke={2.5} size={18} />
                  </button>
                </div>
              );
            })}
          </div>
          <button
            onClick={() =>
              openCreateListingModal(
                "add_room",
                { onAddRoom: handleAddRoom },
                <div className="flex items-center gap-1">
                  <span className="h-[3px] bg-primary w-20"></span>
                  <p>Add Your Room</p>
                </div>
              )
            }
            className="cursor-pointer bg-gray-200 p-2 flex items-center justify-center rounded shrink-0"
          >
            <IconPlus className="text-brand-gray-muted" size={22} />
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
        {form.values.rooms.length > 0 && selectedRoomIndex !== null && form.values.rooms[selectedRoomIndex] ? (
          <>
            <div className="space-y-4">
              <InfoHeading>
                <span className="font-bold text-xl">Attach Media</span>
              </InfoHeading>
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg h-[260px] flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors"
                onClick={() => setMediaDrawerOpened(true)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleRoomDrop(e, currentRoomImages.length)}
              >
                <div className="flex flex-col items-center justify-center">
                  <div className="w-[60px] h-[42px] mb-3">
                    <img src="/icons/upload-icon.svg" alt="upload icon" className="w-full h-full object-cover" />
                  </div>
                  <p className="text-[18px] font-semibold text-[#374151]">Attach all the room media here</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-2">Drag & drop from our media bank</p>
              <div className="flex gap-2 overflow-x-auto">
                {currentRoomImages.length === 0 ? (
                  [0, 1, 2].map((_, i) => (
                    <div key={i} className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden">
                      <img
                        src="/images/placeholder-img.png"
                        alt={`Preview ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))
                ) : (
                  currentRoomImages.map((fileUrl, index) => {
                    const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // detect video

                    return (
                      <div
                        key={index}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden relative group ${roomDragOverIndex === index ? "ring-2 ring-cyan-500" : ""
                          }`}
                        draggable
                        onDragStart={(e) => handleRoomDragStart(e, index)}
                        onDragEnd={handleRoomDragEnd}
                        onDragOver={(e) => handleRoomDragOver(e, index)}
                        onDragLeave={handleRoomDragLeave}
                        onDrop={(e) => handleRoomDrop(e, index)}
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
                            alt={`View ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => (e.target.src = "/icons/image-placeholder.svg")}
                          />
                        )}

                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            onClick={() => handleRoomRemoveImage(index)}
                            className="bg-red-500 text-white rounded-full p-0.5 shadow-md transition-colors"
                          >
                            <IconX size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })

                )}
              </div>
              {currentRoomErrors.roomImages && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {currentRoomErrors.roomImages}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-20 flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold text-gray-900">Start Adding the Rooms</h2>
            <p className="text-[#807D9B] text-[16px]">You don’t have any room, create your first room</p>
            <button
              onClick={() =>
                openCreateListingModal(
                  "add_room",
                  { onAddRoom: handleAddRoom },
                  <div className="flex items-center gap-1">
                    <span className="h-[3px] bg-primary w-20"></span>
                    <p>Add Your Room</p>
                  </div>
                )
              }
              className="flex items-center mt-4 gap-2 px-4 py-2 bg-primary text-white rounded-full cursor-pointer transition-colors duration-200"
            >
              <IconPlus className="w-4 h-4" />
              <span className="text-sm font-medium">Add Room</span>
            </button>
          </div>
        )}
      </div>
      {selectedRoomIndex !== null && form.values.rooms[selectedRoomIndex] && (
        <div className="bg-white rounded-lg shadow-sm p-6 md:p-8 space-y-4">
          <InfoHeading>
            <span className="text-xl font-bold">
              {currentRoom.roomType}  air direction & window view
            </span>
          </InfoHeading>



          <div className="mt-6">
            <div className="flex items-center gap-4 mb-5">

              <Switch
                size="md"
                checked={currentRoom.hasWindow || false}
                onChange={(e) => form.setFieldValue(`rooms.${selectedRoomIndex}.hasWindow`, e.currentTarget.checked)}
              />
              <p className="text-medium font-semibold">
                Does {currentRoom.roomType} have a window?
              </p>
            </div>
            <Collapse in={currentRoom.hasWindow} transitionDuration={300} animateOpacity>
              <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] ">
                <div className="space-y-3 ">
                  {directions.map((direction) => {
                    const isActive = currentWindowDav.some((v) => v.directions.includes(direction));
                    const isCurrentSelection = selectedWindowDirection === direction;
                    return (
                      <div
                        key={direction}
                        onClick={() => handleWindowSelectDirection(direction)}
                        className={`cursor-pointer p-2 rounded-md transition ${isCurrentSelection ? "bg-gray-100 drop-shadow-md" : "bg-white"}`}
                      >
                        <Checkbox
                          checked={isActive}
                          onChange={() => handleWindowDirectionToggle(direction)}
                          radius={6}
                          color="#10D1FC"
                          styles={{
                            label: {
                              fontSize: "14px",
                              color: "#475569",
                              fontWeight: "500",
                              cursor: "pointer",
                            },
                          }}
                          label={direction}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#F7FAFC] p-4 rounded-lg drop-shadow-md">
                  <h3 className="text-[16px] font-medium text-[#334155] leading-[24px] mb-4">
                    Select the views for {selectedWindowDirection || "selected direction"}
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
                          checked={currentWindowView.viewTypes.includes(option)}
                          onChange={() => handleWindowViewToggle(option)}
                          color="#10D1FC"
                          styles={{
                            root: {
                              display: "flex",
                              justifyContent: "space-between",
                              width: "100%",
                            },
                            label: {
                              fontSize: "14px",
                              color: "#475569",
                              fontWeight: "500",
                              cursor: "pointer",
                              marginRight: "auto",
                            },
                          }}
                          disabled={!selectedWindowDirection}
                        />
                        {option === "Other" && currentWindowView.viewTypes.includes("Other") && (
                          <div className="mt-2 ml-7">
                            <TextInput
                              placeholder="Please specify..."
                              value={currentWindowView.otherViewText || ""}
                              onChange={(e) => {
                                const view = getCurrentWindowView();
                                updateCurrentWindowView({
                                  ...view,
                                  otherViewText: e.target.value
                                });
                              }}
                              classNames={classes}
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
                {/* 
                <div className="bg-[#F7FAFC] p-4 rounded-tr-xl rounded-br-xl drop-shadow-md border-l border-[#CBD5E1]">
                  <h3 className="text-[16px] font-medium text-[#334155] mb-4">
                    Attach the view images for the selected view
                  </h3>
                  <div className="flex flex-row overflow-x-auto gap-3 pb-2">
                    <div
                      className={`flex-shrink-0 w-20 aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer ${windowDragOverIndex === currentWindowImages.length ? "ring-2 ring-cyan-500" : ""}`}
                      onClick={() => selectedWindowDirection && setMediaDrawerOpened(true)}
                      onDragOver={(e) => selectedWindowDirection && handleWindowDragOver(e, currentWindowImages.length)}
                      onDragLeave={handleWindowDragLeave}
                      onDrop={(e) => selectedWindowDirection && handleWindowDrop(e, currentWindowImages.length)}
                    >
                      <IconPlus className="w-6 h-6 text-gray-400" />
                    </div>

                    {currentWindowImages.map((fileUrl, idx) => {
                      const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // detect video

                      return (
                        <div
                          key={idx}
                          className={`flex-shrink-0 w-20 aspect-square bg-gray-900 rounded-lg overflow-hidden relative group ${windowDragOverIndex === idx ? "ring-2 ring-cyan-500" : ""
                            }`}
                          draggable
                          onDragStart={(e) => handleWindowDragStart(e, idx)}
                          onDragEnd={handleWindowDragEnd}
                          onDragOver={(e) => handleWindowDragOver(e, idx)}
                          onDragLeave={handleWindowDragLeave}
                          onDrop={(e) => handleWindowDrop(e, idx)}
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
                              onClick={() => handleWindowRemoveImage(idx)}
                              className="bg-red-500 text-white p-1 rounded-full"
                            >
                              <IconX size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                  </div>
                </div> */}
                <div className="bg-[#F7FAFC] p-4 rounded-tr-xl rounded-br-xl drop-shadow-md border-l border-[#CBD5E1]">
                  <h3 className="text-[16px] font-medium text-[#334155] mb-4">
                    Attach the view images for the selected view
                  </h3>
                  <div
                    className={`flex flex-row overflow-x-auto gap-3 pb-2 min-h-[100px] transition-colors ${isDraggingOverContainer && selectedWindowDirection ? 'bg-cyan-50 border-2 border-dashed border-cyan-300 rounded-lg' : ''}`}
                    onDragOver={(e) => {
                      if (selectedWindowDirection) {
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
                      if (selectedWindowDirection) {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingOverContainer(false);
                        // Add to the end of the list
                        const dropIndex = currentWindowView.windowViewImages?.length || 0;
                        handleWindowDrop(e, dropIndex);
                      }
                    }}
                  >
                    <div
                      className={`flex-shrink-0 w-20 aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer ${windowDragOverIndex === currentWindowView.windowViewImages?.length ? 'ring-2 ring-cyan-500' : ''}`}
                      onClick={() => selectedWindowDirection && setMediaDrawerOpened(true)}
                      onDragOver={(e) => {
                        if (selectedWindowDirection) {
                          e.preventDefault();
                          e.stopPropagation();
                          handleWindowDragOver(e, currentWindowView.windowViewImages?.length || 0);
                        }
                      }}
                      onDragLeave={(e) => {
                        e.stopPropagation();
                        handleWindowDragLeave();
                      }}
                      onDrop={(e) => {
                        if (selectedWindowDirection) {
                          e.preventDefault();
                          e.stopPropagation();
                          handleWindowDrop(e, currentWindowView.windowViewImages?.length || 0);
                        }
                      }}
                    >
                      <IconPlus className="w-6 h-6 text-gray-400" />
                    </div>

                    {currentWindowView.windowViewImages?.map((fileUrl, idx) => {
                      const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // check if it's a video

                      return (
                        <div
                          key={idx}
                          className={`flex-shrink-0 w-20 aspect-square bg-gray-900 rounded-lg overflow-hidden relative group ${windowDragOverIndex === idx ? 'ring-2 ring-cyan-500' : ''
                            }`}
                          draggable
                          onDragStart={(e) => handleWindowDragStart(e, idx)}
                          onDragEnd={handleWindowDragEnd}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleWindowDragOver(e, idx);
                          }}
                          onDragLeave={(e) => {
                            e.stopPropagation();
                            handleWindowDragLeave();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleWindowDrop(e, idx);
                          }}
                        >
                          {isVideo ? (
                            <video
                              src={fileUrl}
                              controls
                              className="w-full h-full object-cover"
                              onError={(e) => (e.target.poster = '/icons/video-placeholder.svg')} // fallback thumbnail
                            />
                          ) : (
                            <img
                              src={fileUrl}
                              alt={`View ${idx + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => (e.target.src = '/icons/image-placeholder.svg')} // fallback image
                            />
                          )}

                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              onClick={() => handleWindowRemoveImage(idx)}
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
              {currentRoomErrors.dav && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {currentRoomErrors.dav}
                </div>
              )}
            </Collapse>
          </div>


          {selectedRoomIndex !== null && form.values.rooms[selectedRoomIndex] && (
            <div >


              <div className="flex items-center gap-4 mb-5">

                <Switch
                  size="md"
                  checked={currentRoom.hasBalcony || false}
                  onChange={(e) => form.setFieldValue(`rooms.${selectedRoomIndex}.hasBalcony`, e.currentTarget.checked)}
                />
                <p className="text-medium font-semibold">
                  Does {currentRoom.roomType} have a balcony?
                </p>
              </div>
              <Collapse in={currentRoom.hasBalcony} transitionDuration={300} animateOpacity>
                <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr]">
                  <div className="space-y-3">
                    {directions.map((direction) => {
                      const isActive = currentBalconyDav.some((v) => v.directions.includes(direction));
                      const isCurrentSelection = selectedBalconyDirection === direction;
                      return (
                        <div
                          key={direction}
                          onClick={() => handleBalconySelectDirection(direction)}
                          className={`cursor-pointer p-2 rounded-md transition ${isCurrentSelection ? "bg-gray-100 drop-shadow-md" : "bg-white"}`}
                        >
                          <Checkbox
                            checked={isActive}
                            onChange={() => handleBalconyDirectionToggle(direction)}
                            radius={6}
                            color="#10D1FC"
                            styles={{
                              label: {
                                fontSize: "14px",
                                color: "#475569",
                                fontWeight: "500",
                                cursor: "pointer",
                              },
                            }}
                            label={direction}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-[#F7FAFC] p-4 rounded-lg drop-shadow-md">
                    <h3 className="text-[16px] font-medium text-[#334155] leading-[24px] mb-4">
                      Select the views for {selectedBalconyDirection || "selected direction"}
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
                            checked={currentBalconyView.viewTypes.includes(option)}
                            onChange={() => handleBalconyViewToggle(option)}
                            color="#10D1FC"
                            styles={{
                              root: {
                                display: "flex",
                                justifyContent: "space-between",
                                width: "100%",
                              },
                              label: {
                                fontSize: "14px",
                                color: "#475569",
                                fontWeight: "500",
                                cursor: "pointer",
                                marginRight: "auto",
                              },
                            }}
                            disabled={!selectedBalconyDirection}
                          />
                          {option === "Other" && currentBalconyView.viewTypes.includes("Other") && (
                            <div className="mt-2 ml-7">
                              <TextInput
                                placeholder="Please specify..."
                                value={currentBalconyView.otherViewText || ""}
                                onChange={(e) => {
                                  const view = getCurrentBalconyView();
                                  updateCurrentBalconyView({
                                    ...view,
                                    otherViewText: e.target.value
                                  });
                                }}
                                classNames={classes}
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

                  {/* <div className="bg-[#F7FAFC] p-4 rounded-tr-xl rounded-br-xl drop-shadow-md border-l border-[#CBD5E1]">
                    <h3 className="text-[16px] font-medium text-[#334155] mb-4">
                      Attach the view images for the selected view
                    </h3>
                    <div className="flex flex-row overflow-x-auto gap-3 pb-2">
                      <div
                        className={`flex-shrink-0 w-20 aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer ${balconyDragOverIndex === currentBalconyImages.length ? "ring-2 ring-cyan-500" : ""}`}
                        onClick={() => selectedBalconyDirection && setMediaDrawerOpened(true)}
                        onDragOver={(e) => selectedBalconyDirection && handleBalconyDragOver(e, currentBalconyImages.length)}
                        onDragLeave={handleBalconyDragLeave}
                        onDrop={(e) => selectedBalconyDirection && handleBalconyDrop(e, currentBalconyImages.length)}
                      >
                        <IconPlus className="w-6 h-6 text-gray-400" />
                      </div>

                      {currentBalconyImages.map((fileUrl, idx) => {
                        const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // detect video

                        return (
                          <div
                            key={idx}
                            className={`flex-shrink-0 w-20 aspect-square bg-gray-900 rounded-lg overflow-hidden relative group ${balconyDragOverIndex === idx ? "ring-2 ring-cyan-500" : ""
                              }`}
                            draggable
                            onDragStart={(e) => handleBalconyDragStart(e, idx)}
                            onDragEnd={handleBalconyDragEnd}
                            onDragOver={(e) => handleBalconyDragOver(e, idx)}
                            onDragLeave={handleBalconyDragLeave}
                            onDrop={(e) => handleBalconyDrop(e, idx)}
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
                                onClick={() => handleBalconyRemoveImage(idx)}
                                className="bg-red-500 text-white p-1 rounded-full"
                              >
                                <IconX size={16} />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                    </div>
                  </div> */}
                  <div className="bg-[#F7FAFC] p-4 rounded-tr-xl rounded-br-xl drop-shadow-md border-l border-[#CBD5E1]">
                    <h3 className="text-[16px] font-medium text-[#334155] mb-4">
                      Attach the view images for the selected view
                    </h3>
                    <div
                      className={`flex flex-row overflow-x-auto gap-3 pb-2 min-h-[100px] transition-colors ${isDraggingOverContainer && selectedBalconyDirection ? 'bg-cyan-50 border-2 border-dashed border-cyan-300 rounded-lg' : ''}`}
                      onDragOver={(e) => {
                        if (selectedBalconyDirection) {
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
                        if (selectedBalconyDirection) {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDraggingOverContainer(false);
                          // Add to the end of the list
                          const dropIndex = currentBalconyView.windowViewImages?.length || 0;
                          handleBalconyDrop(e, dropIndex);
                        }
                      }}
                    >
                      <div
                        className={`flex-shrink-0 w-20 aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer ${balconyDragOverIndex === currentBalconyView.windowViewImages?.length ? 'ring-2 ring-cyan-500' : ''}`}
                        onClick={() => selectedBalconyDirection && setMediaDrawerOpened(true)}
                        onDragOver={(e) => {
                          if (selectedBalconyDirection) {
                            e.preventDefault();
                            e.stopPropagation();
                            handleBalconyDragOver(e, currentBalconyView.windowViewImages?.length || 0);
                          }
                        }}
                        onDragLeave={(e) => {
                          e.stopPropagation();
                          handleBalconyDragLeave();
                        }}
                        onDrop={(e) => {
                          if (selectedBalconyDirection) {
                            e.preventDefault();
                            e.stopPropagation();
                            handleBalconyDrop(e, currentBalconyView.windowViewImages?.length || 0);
                          }
                        }}
                      >
                        <IconPlus className="w-6 h-6 text-gray-400" />
                      </div>

                      {currentBalconyView.windowViewImages?.map((fileUrl, idx) => {
                        const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // check if it's a video

                        return (
                          <div
                            key={idx}
                            className={`flex-shrink-0 w-20 aspect-square bg-gray-900 rounded-lg overflow-hidden relative group ${balconyDragOverIndex === idx ? 'ring-2 ring-cyan-500' : ''
                              }`}
                            draggable
                            onDragStart={(e) => handleBalconyDragStart(e, idx)}
                            onDragEnd={handleBalconyDragEnd}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleBalconyDragOver(e, idx);
                            }}
                            onDragLeave={(e) => {
                              e.stopPropagation();
                              handleBalconyDragLeave();
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleBalconyDrop(e, idx);
                            }}
                          >
                            {isVideo ? (
                              <video
                                src={fileUrl}
                                controls
                                className="w-full h-full object-cover"
                                onError={(e) => (e.target.poster = '/icons/video-placeholder.svg')} // fallback thumbnail
                              />
                            ) : (
                              <img
                                src={fileUrl}
                                alt={`View ${idx + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => (e.target.src = '/icons/image-placeholder.svg')} // fallback image
                              />
                            )}

                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button
                                onClick={() => handleBalconyRemoveImage(idx)}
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
                {currentRoomErrors.balconyDav && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {currentRoomErrors.balconyDav}
                  </div>
                )}
              </Collapse>
            </div>
          )}
        </div>)}
      {selectedRoomIndex !== null && form.values.rooms[selectedRoomIndex] && (
        <div className="bg-white rounded-lg shadow-sm p-6 md:p-8 space-y-4">
          <BasicHeading>
            <span className="font-semibold text-2xl ">
              Amenities and Features
            </span>
            {/* {" "}
              <br />
              Select all amenities available in this room */}
          </BasicHeading>

          <AmenitiesSelector
            selectedAmenities={currentRoom.roomAmenities || []}
            onAmenitiesChange={(newAmenities) => form.setFieldValue(`rooms.${selectedRoomIndex}.roomAmenities`, newAmenities)}
            roomType={currentRoom.roomType || ""}
          />
          {currentRoomErrors.roomAmenities && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {currentRoomErrors.roomAmenities}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-8 pt-6">
        <Button
          styles={{
            root: {
              border: "1px solid #CBD5E1",
              background: "white",
              color: "#475569",
            },
          }}
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}
          disabled={createRooms.isPending || updateRooms.isPending}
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

        <div className="flex items-center gap-3">
          <Button
            styles={{
              root: {
                border: "1px solid #CBD5E1",
                background: "white",
                color: "#475569",
              },
            }}
            leftSection={<IconDeviceFloppy size={16} />}
            onClick={handleSaveAsDraft}
            className={classesBtn.buttonBackDraft}
          >
            Save
          </Button>

          <Button
            styles={{
              root: {
                border: "1px solid #10D1FC",
                background: "#10D1FC",
                color: "#fff",
              },
            }}
            rightSection={<IconArrowRight size={16} />}
            onClick={handleSubmit}
            className={classesBtn.buttonNext}
            disabled={createRooms.isPending || updateRooms.isPending}
          >
            Next
          </Button>
        </div>
      </div>

      <MediaBank
        opened={mediaDrawerOpened}
        onClose={() => setMediaDrawerOpened(false)}
        propertyId={propertyId}
        enableDragAndDrop={true}
      />

      {/* Reload Modal */}
      <Modal
        opened={showReloadModal}
        onClose={() => { }}
        closeOnClickOutside={false}
        closeOnEscape={false}
        centered
        radius="lg"
        size="sm"
        withCloseButton={false}
      >
        <div className="text-center px-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Rooms Changes
          </h3>

          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            You have previous rooms data in the cache.
            <br />
            Do you want to continue with that?
          </p>

          <div className="flex justify-center gap-4">
            <Button
              variant="outline"
              color="gray"
              radius="xl"
              onClick={handleDiscardData}
            >
              No, Reset
            </Button>

            <Button
              color="blue"
              radius="xl"
              onClick={handleKeepData}
            >
              Yes, keep
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RoomsStep;