import { useState, useEffect, useRef } from "react";
import {
  TextInput,
  NumberInput,
  Switch,
  Button,
  Grid,
  MultiSelect,
  Select,
  Modal,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import "@mantine/dates/styles.css";
import { useForm } from "@mantine/form";
import { useNavigate } from "react-router-dom";
import { notifications } from "@mantine/notifications";
import MediaBank from "../shared/MediaBank";
import AmenitiesSelector from "./AmenitiesSelector";
import {
  useGetPropertyBuildings,
  useCreatePropertyBuildings,
  useUpdatePropertyBuildingData,
} from "../../hooks/useProperties";
import classes from "../../styles/Demo.module.css";
import classesBtn from "../../styles/Button.module.css";
import {
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
  IconX,
} from "@tabler/icons-react";
import { useAuth } from "../../providers/AuthProvider";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IoChevronDown } from "react-icons/io5";
import { useListingsStore } from "../../stores/useListingsStore";

const BuildingStep = ({ propertyId, onNext, onBack, mode }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  /* ================= ZUSTAND ================= */
  const {
    getBuildingData,
    setBuildingData,
    resetBuildingData,
  } = useListingsStore();
  const hasCheckedForSavedData = useRef(false);
  const hasHydrated = useRef(false);
  const isRestoringRef = useRef(false);
  const notificationShownRef = useRef(false);

  /* ================= LOCALSTORAGE KEY ================= */
  const LOCALSTORAGE_KEY = propertyId ? `property-${propertyId}-building` : 'property-temp-building';

  // Building condition options
  const buildingConditions = [
    "New",
    "Excellent",
    "Good",
    "Fair",
    "Needs Renovation",
  ];

  // Currency options
  const currencies = [
    { value: "USD", label: "USD", prefix: "$" },
    { value: "ILS", label: "ILS", prefix: "₪" },
  ];

  // Get dashboard path based on user role
  const getDashboardPath = () => {
    if (user?.role === "superadmin") {
      return "/superadmin/listings-projects";
    } else if (user?.role === "private-owner") {
      return "/private-owner/dashboard";
    } else if (user?.role === "developer") {
      return "/developer/dashboard";
    }
    return "/agent/dashboard"; // Default to agent
  };
  const { data: buildingsData, isLoading } =
    useGetPropertyBuildings(propertyId);
  const createBuilding = useCreatePropertyBuildings();
  const updateBuilding = useUpdatePropertyBuildingData();
  const initialValuesRef = useRef(null);
  const [mediaDrawerOpened, setMediaDrawerOpened] = useState(false);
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

  // Hook to close dropdowns on scroll - returns a function to get props for each dropdown
  const getDropdownProps = useCloseDropdownOnScroll();

  console.log(buildingsData);

  // const building = buildingsData && buildingsData.length > 0 ? buildingsData[0] : null;
  const building = buildingsData;

  const accessibilityFeaturesList = [
    "Ramps",
    "Wide Doorways",
    "Elevator Access",
    "Grab Bars",
    "Wheelchair Accessible",
    "Low Countertops",
    "Accessible Parking",
    "Tactile Paving",
    "Braille Signage",
    "Audible Signals",
  ];

  const form = useForm({
    mode: "uncontrolled",
    initialValues: {
      isPropertyInBuilding: false,
      yearOfConstruction: null,
      totalFloorsInBuilding: 0,
      buildingCondition: "",
      hasElevator: false,
      elevatorQuantity: 0,
      hasStorageRoom: false,
      storageQuantity: 0,
      hasParking: false,
      parkingQuantity: 0,
      hasAccessibilityFeatures: false,
      accessibilityFeatures: [],
      hasMonthlyMaintenance: false,
      maintenanceAmount: 0,
      maintenanceCurrency: "USD",
      images: [],
      amenities: [],
    },
    validate: {
      yearOfConstruction: (value, values) => {
        if (!values.isPropertyInBuilding) return null;
        if (!value) return "Year of construction is required";

        const year = parseInt(value);
        if (isNaN(year)) return "Enter a valid year.";

        const currentYear = new Date().getFullYear();
        if (year < 1900 || year > currentYear) {
          return "Enter a valid year.";
        }
        return null;
      },
      totalFloorsInBuilding: (value, values) => {
        if (!values.isPropertyInBuilding) return null;
        if (value == null || value < 1 || value > 300)
          return "Total floors must be between 1 and 300";
        return null;
      },
      elevatorQuantity: (value, values) => {
        if (!values.hasElevator) return null;
        if (value == null || value < 1 || value > 20)
          return "Elevator quantity must be between 1 and 20";
        return null;
      },
      storageQuantity: (value, values) => {
        if (!values.hasStorageRoom) return null;
        if (value == null || value < 1 || value > 20)
          return "Storage quantity must be between 1 and 20";
        return null;
      },
      parkingQuantity: (value, values) => {
        if (!values.hasParking) return null;
        if (value == null || value < 1 || value > 20)
          return "Parking quantity must be between 1 and 20";
        return null;
      },
      accessibilityFeatures: (value, values) => {
        if (!values.hasAccessibilityFeatures) return null;
        if (!Array.isArray(value) || value.length === 0)
          return "Please select at least one accessibility feature";
        return null;
      },
      maintenanceAmount: (value, values) => {
        if (!values.hasMonthlyMaintenance) return null;
        if (value == null || value < 1 || value > 1000000)
          return "Maintenance amount must be between 1 and 1,000,000";
        return null;
      },
      images: (value, values, path, options) => {
        if (options?.context?.isDraft) return null;
        if (!value?.length || value?.length < 2)
          return "At least 2 images are required";
        if (value?.length > 10) return "Maximum 10 images allowed";
        return null;
      },
      amenities: (value, values, path, options) => {
        if (options?.context?.isDraft) return null;
        if (!Array.isArray(value) || value.length === 0)
          return "Please select at least one amenity";
        return null;
      },
    },
  });

  // Generate years array for year picker (1900 to current year)
  const currentYear = new Date().getFullYear();
  const yearsArray = Array.from({ length: currentYear - 1899 }, (_, i) => {
    const year = currentYear - i;
    return { value: String(year), label: String(year) };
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
        
        // Check if there's meaningful building data in Zustand store
        const hasBuildingData = 
          state.building_isPropertyInBuilding ||
          (state.building_yearOfConstruction && String(state.building_yearOfConstruction).trim() !== "") ||
          (state.building_buildingCondition && String(state.building_buildingCondition).trim() !== "") ||
          (Array.isArray(state.building_images) && state.building_images.length > 0) ||
          (Array.isArray(state.building_amenities) && state.building_amenities.length > 0);

        if (hasBuildingData) {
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

    // Get building data from Zustand
    const buildingData = getBuildingData();
    
    // Check if Zustand has building data
    if (buildingData.isPropertyInBuilding || 
        buildingData.yearOfConstruction || 
        buildingData.buildingCondition ||
        (Array.isArray(buildingData.images) && buildingData.images.length > 0) ||
        (Array.isArray(buildingData.amenities) && buildingData.amenities.length > 0)) {
      
      const restoredValues = {
        isPropertyInBuilding: buildingData.isPropertyInBuilding || false,
        yearOfConstruction: buildingData.yearOfConstruction ? String(buildingData.yearOfConstruction) : null,
        totalFloorsInBuilding: buildingData.totalFloorsInBuilding || 0,
        buildingCondition: buildingData.buildingCondition || "",
        maintenanceCurrency: buildingData.maintenanceCurrency || "USD",
        hasElevator: buildingData.hasElevator || false,
        elevatorQuantity: buildingData.elevatorQuantity || 0,
        hasStorageRoom: buildingData.hasStorageRoom || false,
        storageQuantity: buildingData.storageQuantity || 0,
        hasParking: buildingData.hasParking || false,
        parkingQuantity: buildingData.parkingQuantity || 0,
        hasAccessibilityFeatures: buildingData.hasAccessibilityFeatures || false,
        accessibilityFeatures: Array.isArray(buildingData.accessibilityFeatures) ? buildingData.accessibilityFeatures : [],
        hasMonthlyMaintenance: buildingData.hasMonthlyMaintenance || false,
        maintenanceAmount: buildingData.maintenanceAmount || 0,
        images: Array.isArray(buildingData.images) ? buildingData.images : [],
        amenities: Array.isArray(buildingData.amenities) ? buildingData.amenities : [],
      };

      isRestoringRef.current = true;
      
      setTimeout(() => {
        form.setValues(restoredValues);
        initialValuesRef.current = restoredValues;

        // Show notification only once
        if (!notificationShownRef.current) {
          notifications.show({
            title: 'Data Restored',
            message: 'Your building data has been restored from saved cache.',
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
          
          if (state.building_isPropertyInBuilding || 
              state.building_yearOfConstruction || 
              state.building_buildingCondition ||
              (Array.isArray(state.building_images) && state.building_images.length > 0) ||
              (Array.isArray(state.building_amenities) && state.building_amenities.length > 0)) {
            
            const restoredValues = {
              isPropertyInBuilding: state.building_isPropertyInBuilding || false,
              yearOfConstruction: state.building_yearOfConstruction ? String(state.building_yearOfConstruction) : null,
              totalFloorsInBuilding: state.building_totalFloorsInBuilding || 0,
              buildingCondition: state.building_buildingCondition || "",
              maintenanceCurrency: state.building_maintenanceCurrency || "USD",
              hasElevator: state.building_hasElevator || false,
              elevatorQuantity: state.building_elevatorQuantity || 0,
              hasStorageRoom: state.building_hasStorageRoom || false,
              storageQuantity: state.building_storageQuantity || 0,
              hasParking: state.building_hasParking || false,
              parkingQuantity: state.building_parkingQuantity || 0,
              hasAccessibilityFeatures: state.building_hasAccessibilityFeatures || false,
              accessibilityFeatures: Array.isArray(state.building_accessibilityFeatures) ? state.building_accessibilityFeatures : [],
              hasMonthlyMaintenance: state.building_hasMonthlyMaintenance || false,
              maintenanceAmount: state.building_maintenanceAmount || 0,
              images: Array.isArray(state.building_images) ? state.building_images : [],
              amenities: Array.isArray(state.building_amenities) ? state.building_amenities : [],
            };

            isRestoringRef.current = true;
            
            setTimeout(() => {
              form.setValues(restoredValues);
              initialValuesRef.current = restoredValues;

              // Sync back to Zustand store
              setBuildingData(restoredValues);

              // Show notification only once
              if (!notificationShownRef.current) {
                notifications.show({
                  title: 'Data Restored',
                  message: 'Your building data has been restored from saved cache.',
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

  /* ================= HYDRATE FROM BUILDING API ================= */
  useEffect(() => {
    // Priority: 1. Building data from API, 2. Zustand (already handled above), 3. LocalStorage
    if (hasHydrated.current || isRestoringRef.current) return;

    if (building) {
      const values = {
        isPropertyInBuilding: building.isInBuilding || false,
        yearOfConstruction: building.yearOfConstruction
          ? String(building.yearOfConstruction)
          : null,
        totalFloorsInBuilding: building.numberOfFloors || 0,
        buildingCondition: building.buildingCondition || "",
        maintenanceCurrency: building.maintenanceCurrency || "USD",
        hasElevator: building.hasElevator || false,
        elevatorQuantity: building.elevatorQuantity || 0,
        hasStorageRoom: building.hasStorageRoom || false,
        storageQuantity: building.storageQuantity || 0,
        hasParking: building.hasParking || false,
        parkingQuantity: building.parkingQuantity || 0,
        hasAccessibilityFeatures: building.hasAccessibilityFeatures || false,
        accessibilityFeatures: Array.isArray(building.accessibilityFeatures)
          ? building.accessibilityFeatures
          : typeof building.accessibilityFeatures === "string"
            ? building.accessibilityFeatures.split(",").map((f) => f.trim())
            : [],
        hasMonthlyMaintenance: building.hasMonthlyMaintenance || false,
        maintenanceAmount: building.maintenanceAmount || 0,
        images: building.buildingPhotos?.map((url) => ({ url })) || [],
        amenities: building.propertyAmenities || [],
      };
      
      isRestoringRef.current = true;
      
      setTimeout(() => {
        form.setValues(values);
        initialValuesRef.current = { ...form.getValues() };
        
        // Sync to Zustand
        setBuildingData(values);
        
        hasHydrated.current = true;
        isRestoringRef.current = false;
      }, 0);
    } else {
      // Check localStorage as fallback
      const savedData = localStorage.getItem(LOCALSTORAGE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          if (parsed.values) {
            isRestoringRef.current = true;
            
            setTimeout(() => {
              form.setValues(parsed.values);
              initialValuesRef.current = parsed.values;
              
              // Sync to Zustand
              setBuildingData(parsed.values);
              
              hasHydrated.current = true;
              isRestoringRef.current = false;
            }, 0);
          }
        } catch (error) {
          console.error("Error parsing localStorage data:", error);
        }
      }
    }
  }, [building, setBuildingData]);

  /* ================= SYNC FORM → ZUSTAND + LOCALSTORAGE ================= */
  useEffect(() => {
    // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
    // Also skip if we're currently restoring data
    if (!hasHydrated.current || isRestoringRef.current) return;

    // Only sync if there's actual data to prevent overwriting with empty values
    const hasFormData = 
      form.getValues().isPropertyInBuilding ||
      form.getValues().yearOfConstruction ||
      form.getValues().buildingCondition?.trim() ||
      (Array.isArray(form.getValues().images) && form.getValues().images.length > 0) ||
      (Array.isArray(form.getValues().amenities) && form.getValues().amenities.length > 0);
    
    if (!hasFormData) return;

    // Sync to Zustand store
    setBuildingData({
      isPropertyInBuilding: form.getValues().isPropertyInBuilding || false,
      yearOfConstruction: form.getValues().yearOfConstruction || null,
      totalFloorsInBuilding: form.getValues().totalFloorsInBuilding || 0,
      buildingCondition: form.getValues().buildingCondition || "",
      maintenanceCurrency: form.getValues().maintenanceCurrency || "USD",
      hasElevator: form.getValues().hasElevator || false,
      elevatorQuantity: form.getValues().elevatorQuantity || 0,
      hasStorageRoom: form.getValues().hasStorageRoom || false,
      storageQuantity: form.getValues().storageQuantity || 0,
      hasParking: form.getValues().hasParking || false,
      parkingQuantity: form.getValues().parkingQuantity || 0,
      hasAccessibilityFeatures: form.getValues().hasAccessibilityFeatures || false,
      accessibilityFeatures: Array.isArray(form.getValues().accessibilityFeatures) ? form.getValues().accessibilityFeatures : [],
      hasMonthlyMaintenance: form.getValues().hasMonthlyMaintenance || false,
      maintenanceAmount: form.getValues().maintenanceAmount || 0,
      images: Array.isArray(form.getValues().images) ? form.getValues().images : [],
      amenities: Array.isArray(form.getValues().amenities) ? form.getValues().amenities : [],
    });

    // Save to localStorage as backup
    localStorage.setItem(
      LOCALSTORAGE_KEY,
      JSON.stringify({ values: form.getValues() })
    );

    // Track unsaved changes
    setHasUnsavedChanges(true);
  }, [form.values, setBuildingData]);

  // Validate form on value changes and update error state
  useEffect(() => {
    if (hasFormErrors) {
      const validation = form.validate({ context: { isDraft: false } });
      if (!validation.hasErrors) {
        setHasFormErrors(false);
      }
    }
  }, [form.values]);

  const hasChanges = () => {
    if (!initialValuesRef.current) return true;
    return (
      JSON.stringify(form.getValues()) !==
      JSON.stringify(initialValuesRef.current)
    );
  };

  const handleDrop = (e) => {
    e.preventDefault();
    
    // Check for multiple items first (when "Select All" is used)
    const mediaItemsString = e.dataTransfer.getData("mediaItems");
    const mediaString = e.dataTransfer.getData("mediaItem");
    
    if (mediaItemsString) {
      // Handle multiple selected images
      try {
        const currentImages = form.getValues().images || [];
        const mediaItems = JSON.parse(mediaItemsString);
        
        // Check max 10 images
        if (currentImages.length >= 10) {
          notifications.show({
            title: "Maximum Images Reached",
            message: "Maximum 10 images allowed. Remove some images first.",
            color: "orange",
          });
          return;
        }
        
        // Calculate how many items we can add
        const remainingSlots = 10 - currentImages.length;
        const itemsToAdd = mediaItems.slice(0, remainingSlots);
        
        // Add all selected items
        const newImages = itemsToAdd.map((media) => ({ url: media.fileUrl }));
        form.setFieldValue("images", [...currentImages, ...newImages]);
        
        // Show notification if some items were skipped
        if (mediaItems.length > remainingSlots) {
          notifications.show({
            title: "Some Images Skipped",
            message: `Added ${remainingSlots} image(s). Maximum 10 images allowed.`,
            color: "orange",
          });
        } else if (itemsToAdd.length > 1) {
          notifications.show({
            title: "Images Added",
            message: `Successfully added ${itemsToAdd.length} image(s)`,
            color: "green",
          });
        }
      } catch (error) {
        console.error("Error parsing dragged media items:", error);
        notifications.show({
          title: "Error",
          message: "Failed to add images",
          color: "red",
        });
      }
    } else if (mediaString) {
      // Handle single item (backward compatibility)
      try {
        const currentImages = form.getValues().images || [];

        // Check max 10 images
        if (currentImages.length >= 10) {
          notifications.show({
            title: "Maximum Images Reached",
            message: "Maximum 10 images allowed. Remove some images first.",
            color: "orange",
          });
          return;
        }

        const media = JSON.parse(mediaString);
        const newImage = { url: media.fileUrl };
        form.setFieldValue("images", [...currentImages, newImage]);
      } catch (error) {
        console.error("Error parsing dragged media:", error);
        notifications.show({
          title: "Error",
          message: "Failed to add image",
          color: "red",
        });
      }
    }
  };

  const handleRemoveImage = (index) => {
    const currentImages = form.getValues().images;
    const updatedImages = currentImages.filter((_, i) => i !== index);
    form.setFieldValue("images", updatedImages);
    notifications.show({
      title: "Media Removed",
      message: "Successfully removed media item",
      color: "green",
    });
  };

  const transformFormData = (values) => ({
    isInBuilding: values.isPropertyInBuilding,
    yearOfConstruction:
      values.isPropertyInBuilding && values.yearOfConstruction
        ? parseInt(String(values.yearOfConstruction), 10)
        : null,
    numberOfFloors: values.isPropertyInBuilding
      ? values.totalFloorsInBuilding || null
      : null,
    buildingCondition: values.isPropertyInBuilding
      ? values.buildingCondition || null
      : null,
    hasElevator: values.hasElevator,
    elevatorQuantity: values.hasElevator
      ? values.elevatorQuantity || null
      : null,
    hasStorageRoom: values.hasStorageRoom,
    storageQuantity: values.hasStorageRoom
      ? values.storageQuantity || null
      : null,
    hasParking: values.hasParking,
    parkingQuantity: values.hasParking ? values.parkingQuantity || null : null,
    hasAccessibilityFeatures: values.hasAccessibilityFeatures,
    accessibilityFeatures: values.hasAccessibilityFeatures
      ? values.accessibilityFeatures
      : [],
    hasMonthlyMaintenance: values.hasMonthlyMaintenance,
    maintenanceAmount: values.hasMonthlyMaintenance
      ? values.maintenanceAmount || null
      : null,
    buildingPhotos: values.images.map((img) => img.url) || [],
    propertyAmenities: values.amenities || [],
  });

  const handleKeepData = () => {
    // Do nothing, keep Zustand + localStorage
    setShowReloadModal(false);
  };

  const handleDiscardData = () => {
    // Clear Zustand building data
    resetBuildingData();

    // Remove component's localStorage
    localStorage.removeItem(LOCALSTORAGE_KEY);

    // Clear Zustand store's localStorage as well
    const zustandStoreKey = "user-listings-store";
    const zustandStoreData = localStorage.getItem(zustandStoreKey);
    if (zustandStoreData) {
      try {
        const parsed = JSON.parse(zustandStoreData);
        // Reset only building fields, keep other data if any
        parsed.state = {
          ...parsed.state,
          building_isPropertyInBuilding: false,
          building_yearOfConstruction: null,
          building_totalFloorsInBuilding: 0,
          building_buildingCondition: "",
          building_hasElevator: false,
          building_elevatorQuantity: 0,
          building_hasStorageRoom: false,
          building_storageQuantity: 0,
          building_hasParking: false,
          building_parkingQuantity: 0,
          building_hasAccessibilityFeatures: false,
          building_accessibilityFeatures: [],
          building_hasMonthlyMaintenance: false,
          building_maintenanceAmount: 0,
          building_maintenanceCurrency: "USD",
          building_images: [],
          building_amenities: [],
        };
        localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
      } catch (error) {
        console.error("Error clearing Zustand store:", error);
        // If parsing fails, just remove the entire store
        localStorage.removeItem(zustandStoreKey);
      }
    }

    // Reset form
    form.reset();
    initialValuesRef.current = null;

    setShowReloadModal(false);
  };

  const handleSaveAsDraft = async () => {
    // NO VALIDATION for draft
    try {
      const hasExistingData = building && building.id;

      // Check if there's any form data
      const hasFormData =
        form.getValues().isPropertyInBuilding ||
        form.getValues().images.length > 0 ||
        form.getValues().amenities.length > 0 ||
        form.getValues().hasElevator ||
        form.getValues().hasStorageRoom ||
        form.getValues().hasParking ||
        form.getValues().hasAccessibilityFeatures ||
        form.getValues().hasMonthlyMaintenance;

      // If no existing data and no form data, show message
      if (!hasExistingData && !hasFormData) {
        notifications.show({
          title: "No Changes",
          message: "No changes detected to save.",
          color: "yellow",
        });
        return;
      }

      // Transform form data
      const buildingData = transformFormData(form.getValues());

      // If we have existing building, ALWAYS save (even if no changes)
      if (hasExistingData) {
        await updateBuilding.mutateAsync({
          propertyId: propertyId,
          buildingData,
          isDraft: true,
        });
      } else {
        await createBuilding.mutateAsync({
          propertyId: propertyId,
          buildingsData: buildingData,
          isDraft: true,
        });
      }

      initialValuesRef.current = { ...form.getValues() };
      setHasUnsavedChanges(false);

      notifications.show({
        title: "Saved",
        message: "Your changes have been saved successfully.",
        color: "green",
      });
    } catch (error) {
      console.error("Error saving draft:", error);
      notifications.show({
        title: "Save Failed",
        message: "An error occurred while saving the draft. Please try again.",
        color: "red",
      });
    }
  };

  const handleSubmit = async () => {
    const validation = form.validate({ context: { isDraft: false } });
    setHasFormErrors(validation.hasErrors);
    if (!validation.hasErrors) {
      const buildingData = transformFormData(form.getValues());
      try {
        // Check if building exists in database (has ID)
        if (building && building.id) {
          // Building exists - UPDATE it (only if there are changes)
          if (hasChanges()) {
            await updateBuilding.mutateAsync({
              propertyId: propertyId,
              buildingData,
              isDraft: false,
            });
            initialValuesRef.current = { ...form.getValues() };
            notifications.show({
              title: "Success",
              message: "Building data updated successfully",
              color: "green",
            });
          }
        } else {
          // No building in database - CREATE new one
          await createBuilding.mutateAsync({
            propertyId: propertyId,
            buildingsData: buildingData,
            isDraft: false,
          });
          initialValuesRef.current = { ...form.getValues() };
          notifications.show({
            title: "Success",
            message: "Building data created successfully",
            color: "green",
          });
        }
        onNext();
      } catch (error) {
        console.error("Error submitting building:", error);
      }
    } else {
      notifications.show({
        title: "Validation Error",
        message: "Please fix the errors in the form before proceeding",
        color: "red",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading Buildings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto mt-5">
      <div>
        {/* Header */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            Building Details
          </h2>
          <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
            {mode === "edit"
              ? "Edit your building details"
              : "Add your building details"}
          </p>
        </div>

        {/* Building Information Section */}
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
          {/* Is this a property in a building */}
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <label className="text-[16px] font-bold text-[#1E293B]">
                Is this a property in a building?
              </label>
              <Switch
                size="md"
                key={form.key("isPropertyInBuilding")}
                {...form.getInputProps("isPropertyInBuilding", {
                  type: "checkbox",
                })}
              />
            </div>
          </div>

          {/* Conditional fields when isPropertyInBuilding is true */}
          {form.getValues().isPropertyInBuilding && (
            <Grid gutter="md" className="mt-4">
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Select
                  rightSection={
                    <IoChevronDown size={16} className="text-gray-400" />
                  }
                  classNames={classes}
                  radius="xl"
                  styles={{
                    label: {
                      fontWeight: 700,
                      marginBottom: 6,
                      color: "#475569",
                    },
                    input: {
                      padding: "10px 12px",
                      paddingLeft: 36,
                      paddingRight:36,
                      fontSize: "14px",
                      height: "42px",
                    },
                  }}
                  label="Year of Construction"
                  placeholder="Select year"
                  data={yearsArray}
                  searchable
                  required
                  leftSection={
                    <img
                      src="/icons/calendar-icon.svg"
                      alt="Calendar"
                      className="w-4 h-4"
                    />
                  }
                  key={form.key("yearOfConstruction")}
                  {...getDropdownProps("yearOfConstruction")}
                  {...form.getInputProps("yearOfConstruction")}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <NumberInput
                  classNames={classes}
                  radius="xl"
                  styles={{
                    label: {
                      fontWeight: 700,
                      marginBottom: 6,
                      color: "#475569",
                    },
                    input: {
                      padding: "10px 12px",
                      paddingLeft: 36,
                      paddingRight:36,
                      fontSize: "14px",
                    },
                  }}
                  label="Total floors in Building"
                  placeholder="e.g. 10"
                  required
                  min={1}
                  max={300}
                  leftSection={
                    <img
                      src="/icons/hash-icon.svg"
                      alt="Hash"
                      className="w-4 h-4"
                    />
                  }
                  key={form.key("totalFloorsInBuilding")}
                  {...form.getInputProps("totalFloorsInBuilding")}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Select
                  rightSection={
                    <IoChevronDown size={16} className="text-gray-400" />
                  }
                  classNames={classes}
                  radius="xl"
                  styles={{
                    label: {
                      fontWeight: 700,
                      marginBottom: 6,
                      color: "#475569",
                    },
                    input: {
                      padding: "10px 12px",
                      paddingLeft: 36,
                      paddingRight:36,
                      height: 42,
                    },
                  }}
                  label="Building Condition (Optional)"
                  placeholder="Select condition"
                  data={buildingConditions}
                  leftSection={
                    <img
                      src="/icons/building.svg"
                      alt="Building"
                      className="w-4 h-4"
                    />
                  }
                  key={form.key("buildingCondition")}
                  {...getDropdownProps("buildingCondition")}
                  {...form.getInputProps("buildingCondition")}
                />
              </Grid.Col>
            </Grid>
          )}

          {/* Other switches - Only show when property is in a building */}
          {form.getValues().isPropertyInBuilding && (
            <div className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Elevator */}
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <Switch
                      size="md"
                      key={form.key("hasElevator")}
                      {...form.getInputProps("hasElevator", { type: "checkbox" })}
                    />
                    <label className="text-[16px] font-bold text-[#1E293B]">
                      Is there an elevator?
                    </label>
                  </div>
                  {form.getValues().hasElevator && (
                    <Select
                      rightSection={
                        <IoChevronDown size={16} className="text-gray-400" />
                      }
                      classNames={classes}
                      radius="xl"
                      styles={{
                        label: {
                          fontWeight: 700,
                          marginBottom: 6,
                          color: "#475569",
                        },
                        input: { padding: "10px 12px", height: 43 },
                      }}
                      placeholder="Select Quantity"
                      data={Array.from({ length: 20 }, (_, i) => ({
                        value: String(i + 1),
                        label: String(i + 1),
                      }))}
                      value={
                        form.values.elevatorQuantity
                          ? String(form.values.elevatorQuantity)
                          : ""
                      }
                      onChange={(value) => {
                        form.setFieldValue(
                          "elevatorQuantity",
                          value ? parseInt(value, 10) : 0
                        );
                      }}
                      key={form.key("elevatorQuantity")}
                      {...getDropdownProps("elevatorQuantity")}
                    />
                  )}
                </div>

                {/* Storage Room */}
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <Switch
                      size="md"
                      key={form.key("hasStorageRoom")}
                      {...form.getInputProps("hasStorageRoom", {
                        type: "checkbox",
                      })}
                    />
                    <label className="text-[16px] font-bold text-[#1E293B]">
                      Is there a storage room?
                    </label>
                  </div>
                  {form.getValues().hasStorageRoom && (
                    <Select
                      rightSection={
                        <IoChevronDown size={16} className="text-gray-400" />
                      }
                      classNames={classes}
                      radius="xl"
                      styles={{
                        label: {
                          fontWeight: 700,
                          marginBottom: 6,
                          color: "#475569",
                        },
                        input: { padding: "10px 12px", height: 43 },
                      }}
                      placeholder="Select Quantity"
                      data={Array.from({ length: 20 }, (_, i) => ({
                        value: String(i + 1),
                        label: String(i + 1),
                      }))}
                      value={
                        form.values.storageQuantity
                          ? String(form.values.storageQuantity)
                          : ""
                      }
                      onChange={(value) => {
                        form.setFieldValue(
                          "storageQuantity",
                          value ? parseInt(value, 10) : 0
                        );
                      }}
                      key={form.key("storageQuantity")}
                      {...getDropdownProps("storageQuantity")}
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Parking */}
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <Switch
                      size="md"
                      key={form.key("hasParking")}
                      {...form.getInputProps("hasParking", { type: "checkbox" })}
                    />
                    <label className="text-[16px] font-bold text-[#1E293B]">
                      Is there a parking?
                    </label>
                  </div>
                  {form.getValues().hasParking && (
                    <Select
                      rightSection={
                        <IoChevronDown size={16} className="text-gray-400" />
                      }
                      classNames={classes}
                      radius="xl"
                      styles={{
                        label: {
                          fontWeight: 700,
                          marginBottom: 6,
                          color: "#475569",
                        },
                        input: { padding: "10px 12px", height: 43 },
                      }}
                      placeholder="Select Quantity"
                      data={Array.from({ length: 20 }, (_, i) => ({
                        value: String(i + 1),
                        label: String(i + 1),
                      }))}
                      value={
                        form.values.parkingQuantity
                          ? String(form.values.parkingQuantity)
                          : ""
                      }
                      onChange={(value) => {
                        form.setFieldValue(
                          "parkingQuantity",
                          value ? parseInt(value, 10) : 0
                        );
                      }}
                      key={form.key("parkingQuantity")}
                      {...getDropdownProps("parkingQuantity")}
                    />
                  )}
                </div>

                {/* Accessibility Features */}
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <Switch
                      size="md"
                      key={form.key("hasAccessibilityFeatures")}
                      {...form.getInputProps("hasAccessibilityFeatures", {
                        type: "checkbox",
                      })}
                    />
                    <label className="text-[16px] font-bold text-[#1E293B]">
                      Does the building have accessibility features?
                    </label>
                  </div>
                  {form.getValues().hasAccessibilityFeatures && (
                    <MultiSelect
                      rightSection={
                        <IoChevronDown size={16} className="text-gray-400" />
                      }
                      classNames={classes}
                      radius="xl"
                      styles={{
                        label: {
                          fontWeight: 700,
                          marginBottom: 6,
                          color: "#475569",
                        },
                        input: {
                          padding: "10px 12px",
                          minHeight: 42,
                          height: "auto",
                        },
                        values: {
                          overflowX: "auto",
                          overflowY: "hidden",
                        },
                      }}
                      data={accessibilityFeaturesList}
                      placeholder="Select accessibility features"
                      searchable
                      clearable
                      maxDisplayedValues={4}
                      key={form.key("accessibilityFeatures")}
                      {...getDropdownProps("accessibilityFeatures")}
                      {...form.getInputProps("accessibilityFeatures")}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

            {/* Monthly Maintenance */}
            {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <Switch
                    size="md"
                    key={form.key("hasMonthlyMaintenance")}
                    {...form.getInputProps("hasMonthlyMaintenance", {
                      type: "checkbox",
                    })}
                  />
                  <label className="text-[16px] font-bold text-[#1E293B]">
                    Is there a monthly building maintenance?
                  </label>
                </div>
                {form.getValues().hasMonthlyMaintenance && (
                  <div>
                    <label className="text-[14px] font-bold  mb-2 block">
                      What is the amount of that Monthly Building Maintenance?
                    </label>
                    <div className="relative flex items-center border border-[#CBD5E1] rounded-full overflow-hidden">

                      <div className="px-4 py-2.5 bg-[#F8FAFC] border-r border-[#CBD5E1] flex items-center justify-center">
                        <span className="text-gray-700 font-medium">
                          {currencies.find(
                            (c) =>
                              c.value ===
                              (form.values.maintenanceCurrency || "USD")
                          )?.prefix || "$"}
                        </span>
                      </div>

                     
                      <NumberInput
                        hideControls
                        classNames={classes}
                        styles={{
                          input: {
                            border: "none",
                            boxShadow: "none",
                            padding: "10px 12px",
                            flex: 1,
                          },
                        }}
                        placeholder="Amount"
                        min={1}
                        max={100000000}
                        maxLength={9}
                        key={form.key("maintenanceAmount")}
                        {...form.getInputProps("maintenanceAmount")}
                        className="flex-1"
                      />

                 
                      <div className="border-l border-[#CBD5E1] bg-[#F8FAFC]">
                        <Select
                          rightSection={
                            <IoChevronDown
                              size={16}
                              className="text-gray-400"
                            />
                          }
                          data={currencies}
                          value={form.values.maintenanceCurrency || "USD"}
                          onChange={(value) => {
                            form.setFieldValue(
                              "maintenanceCurrency",
                              value || "USD"
                            );
                          }}
                          styles={{
                            input: {
                              border: "none",
                              boxShadow: "none",
                              padding: "10px 12px",
                              background: "#F8FAFC",
                              height: "43px",
                            },
                          }}
                          classNames={classes}
                          className="w-[90px]"
                          {...getDropdownProps("maintenanceCurrency")}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div> */}
        </div>

        {/* Attach Media Section */}
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
            <h3 className="text-[24px] font-bold text-[#1E293B]">
              Attach Media
            </h3>
          </div>

          <div
            className="border-2 border-dashed border-gray-300 rounded-lg h-[200px] flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors"
            onClick={() => setMediaDrawerOpened(true)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center">
              <div className="w-[60px] h-[42px] mb-3">
                <img
                  src="/icons/upload-icon.svg"
                  alt="upload icon"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[18px] font-semibold text-[#374151]">
                Attach all the building media here
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-sm text-gray-500 mb-2">
              Drag & drop from our media bank
            </p>
            <div className="flex gap-2 overflow-x-auto">
              {form.getValues().images.length === 0
                ? [1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden"
                  >
                    <img
                      src="/images/placeholder-img.png"
                      alt={`Preview ${i}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))
                : form.getValues().images.map((file, index) => {
                  const fileUrl = file.url || "";
                  const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // detect video

                  return (
                    <div
                      key={index}
                      className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden relative group"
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
                          onClick={() => handleRemoveImage(index)}
                          className="bg-red-500 text-white p-1 rounded-full"
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              }
            </div>
          </div>
          {form.errors.images && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm font-medium">
                {form.errors.images}
              </p>
            </div>
          )}
        </div>

        {/* Amenities and Features Section */}
        <div className="mb-6 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-[6px] w-[60px] -mt-8 bg-[#10D1FC]"></div>
            <div className="flex flex-col">
              <h3 className="text-[24px] font-bold text-[#1E293B]">
                Amenities and Features
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Select all amenities available in this building
              </p>
            </div>
          </div>

          <AmenitiesSelector
            selectedAmenities={form.getValues().amenities}
            onAmenitiesChange={(amenities) =>
              form.setFieldValue("amenities", amenities)
            }
          />
          {form.errors.amenities && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm font-medium">
                {form.errors.amenities}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-8">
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
            className={classesBtn.buttonBackDraft}
            disabled={createBuilding.isPending || updateBuilding.isPending}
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
                  color: "#475569",
                },
              }}
              leftSection={<IconDeviceFloppy size={16} />}
              onClick={handleSaveAsDraft}
              className={classesBtn.buttonBackDraft}
              disabled={
                (!hasChanges() && building) ||
                createBuilding.isPending ||
                updateBuilding.isPending
              }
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
              disabled={createBuilding.isPending || updateBuilding.isPending}
              className={classesBtn.buttonNext}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Media Bank Drawer */}
      <MediaBank
        opened={mediaDrawerOpened}
        onClose={() => setMediaDrawerOpened(false)}
        propertyId={propertyId}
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
            Building Changes
          </h3>

          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            You have previous building data in the cache.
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

export default BuildingStep;
