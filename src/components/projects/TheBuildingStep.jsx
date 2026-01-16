import { useState, useEffect, useRef, useMemo } from "react";
import {
  Tabs,
  ActionIcon,
  Card,
  TextInput,
  NumberInput,
  Select,
  Switch,
  Button,
  SimpleGrid,
  Text,
  Box,
  Flex,
  MultiSelect,
  Popover,
  ScrollArea,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useNavigate } from "react-router-dom";
import {
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
  IconPlus,
  IconX,
  IconCopy,
} from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import InfoHeading from "../shared/InfoHeading";
import ProjectAmenitiesSelector from "./ProjectAmenitiesSelector";
import {
  useGetPropertyBuildings,
  useCreatePropertyBuildings,
  useUpdatePropertyBuilding,
  useDeletePropertyBuilding,
} from "../../hooks/useProperties";
import classes from "../../styles/Demo.module.css";
import classesBtn from "../../styles/Button.module.css";
import { getCountriesFromPhoneLib } from "../../utils/countryDataFromPhoneLib";
import { City } from "country-state-city";
import BasicHeading from "../shared/BasicHeading";
import { ArrowDown, ChevronDown } from "lucide-react";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import LocationStepMap from "../listings/Locationstepmap";
import appConfig from "../../../appConfig";
import { IoChevronDown } from "react-icons/io5";
import { fetchStreets, fetchStreetNumbers, getStreetCoordinates, reverseGeocode } from "../../utils/mapboxGeocoding";
import { API } from "../../API";

const makeBuilding = () => ({
  buildingName: "",
  totalUnits: 0,
  totalFloors: 0,
  buildingType: "",
  hasElevator: false,
  elevatorQuantity: 0,
  hasStorageRoom: false,
  storageQuantity: 0,
  hasParking: false,
  parkingQuantity: 0,
  hasAccessibilityFeatures: false,
  accessibilityFeatures: [],
  country: "",
  city: "",
  streetAddress: "",
  streetNumber: "",
  neighborhood: "",
  amenities: [],
});

const qtyOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const propertyType = ["Residential", "Commercial", "Both"];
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

export default function TheBuildingStep({
  propertyId,
  onNext,
  onBack,
  project,
  mode,
}) {
  const navigate = useNavigate();
  const { data: buildingsData, isLoading } =
    useGetPropertyBuildings(propertyId);
  const createBuildings = useCreatePropertyBuildings();
  const updateBuilding = useUpdatePropertyBuilding();
  const deleteBuilding = useDeletePropertyBuilding();
  const initialValuesRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [deletedBuildingIds, setDeletedBuildingIds] = useState([]);
  const [hasFormErrors, setHasFormErrors] = useState(false);
  // State for coordinates per building
  const [buildingCoordinates, setBuildingCoordinates] = useState({});

  // State for country and city popovers (track which building's modal is open)
  const [countryModalOpened, setCountryModalOpened] = useState(null); // null or building index
  const [cityModalOpened, setCityModalOpened] = useState(null); // null or building index
  const [streetNumberModalOpened, setStreetNumberModalOpened] = useState(null); // null or building index
  // State for available streets and street numbers per building
  const [availableStreets, setAvailableStreets] = useState({}); // { buildingIndex: [streets] }
  const [availableStreetNumbers, setAvailableStreetNumbers] = useState({}); // { buildingIndex: [numbers] }
  const [isLoadingStreets, setIsLoadingStreets] = useState({}); // { buildingIndex: boolean }
  const [isLoadingStreetNumbers, setIsLoadingStreetNumbers] = useState({}); // { buildingIndex: boolean }
  const [isLoadingNeighborhoods, setIsLoadingNeighborhoods] = useState({}); // { buildingIndex: boolean }

  // Debounce refs for each building
  const streetSearchTimersRef = useRef({});
  const streetNumberSearchTimersRef = useRef({});

  // Hook to close dropdowns on scroll - returns a function to get props for each dropdown
  const getDropdownProps = useCloseDropdownOnScroll();

  // Get countries from utility function with flags and codes
  const countries = useMemo(() => getCountriesFromPhoneLib(), []);

  const form = useForm({
    initialValues: {
      buildings: [makeBuilding()],
    },
    // validateInputOnBlur: true,
    validate: (values) => {
      const errors = {};
      const num = (v) => (v === "" || v === null ? NaN : Number(v));

      values.buildings.forEach((b, i) => {
        const base = (f) => `buildings.${i}.${f}`;

        // if (!b.buildingName?.trim())
        //   errors[base("buildingName")] = "Building name is required";

        if (!(num(b.totalUnits) > 0))
          errors[base("totalUnits")] = "Total units required.";

        if (!(num(b.totalFloors) > 0))
          errors[base("totalFloors")] = "Total floors must be > 0";

        if (!b.buildingType?.trim())
          errors[base("buildingType")] = "Building type is required";

        // Elevator, Storage, and Parking quantities are optional - no validation needed

        if (b.hasAccessibilityFeatures) {
          const af = b.accessibilityFeatures;
          if (!Array.isArray(af) || af.length === 0) {
            errors[base("accessibilityFeatures")] =
              "Please select at least one accessibility feature";
          }
        }

        // Country and city are auto-filled from Step 1, but validate they exist
        if (!b.country?.trim()) errors[base("country")] = "Country is required";
        if (!b.city?.trim()) errors[base("city")] = "City is required";
        if (!b.streetAddress?.trim())
          errors[base("streetAddress")] = "Street is required";
        // Street number is mandatory and alphanumeric
        const streetNumberStr = b.streetNumber ? String(b.streetNumber).trim() : '';
        if (!streetNumberStr)
          errors[base("streetNumber")] = "Street number is required";
        // Neighborhood is auto-detected from map, but validate it exists
        if (!b.neighborhood?.trim())
          errors[base("neighborhood")] = "Neighborhood is required";

        if (!Array.isArray(b.amenities) || b.amenities.length === 0)
          errors[base("amenities")] = "Select at least one amenity.";
      });

      return errors;
    },
  });

  // Load existing buildings data and auto-populate from project
  useEffect(() => {
    if (buildingsData && buildingsData.length > 0) {
      const formattedBuildings = buildingsData.map((building, index) => ({
        id: building.id,
        buildingName: building.buildingName || `Building ${index + 1}`,
        totalUnits: building.totalUnits || 0,
        totalFloors: building.totalFloors || 0,
        buildingType: building.buildingType || "",
        hasElevator: !!building.hasElevator,
        elevatorQuantity:
          building.elevatorQuantity != null
            ? String(building.elevatorQuantity)
            : "", // ✅ Convert to string
        hasStorageRoom: !!building.hasStorageRoom,
        storageQuantity:
          building.storageQuantity != null
            ? String(building.storageQuantity)
            : "", // ✅ Convert to string
        hasParking: !!building.hasParking,
        parkingQuantity:
          building.parkingQuantity != null
            ? String(building.parkingQuantity)
            : "", // ✅ Convert to string
        hasAccessibilityFeatures: !!building.hasAccessibilityFeatures,
        accessibilityFeatures: building.accessibilityFeatures || [],
        country: building.country || project?.country || "",
        city: building.city || project?.city || "",
        streetAddress: building.streetAddress || "",
        streetNumber: building.streetNumber || "",
        neighborhood: building.neighborhood || "",
        amenities: building.amenities || [],
      }));

      form.setValues({ buildings: formattedBuildings });
      initialValuesRef.current = JSON.parse(JSON.stringify(formattedBuildings));
    } else if (!buildingsData || buildingsData.length === 0) {
      const initialBuildings = [makeBuilding()];
      // Auto-populate country and city from project (Step 1)
      if (project?.country || project?.city) {
        initialBuildings[0].country = project.country || "";
        initialBuildings[0].city = project.city || "";
      }
      form.setValues({ buildings: initialBuildings });
      initialValuesRef.current = JSON.parse(JSON.stringify(initialBuildings));
    }
  }, [buildingsData, project]);

  // Validate form on value changes and update error state
  useEffect(() => {
    if (hasFormErrors) {
      const validation = form.validate();
      if (!validation.hasErrors) {
        setHasFormErrors(false);
      }
    }
  }, [form.values]);

  // Get cities for selected country
  const getCitiesForCountry = (countryName) => {
    if (!countryName || !countries.length) return [];

    // Find the country data directly from countries array
    const countryData = countries.find((c) => c.label === countryName);
    if (!countryData) return [];

    // Use value (ISO code) for City.getCitiesOfCountry
    const countryCode = countryData.value || countryData.code;
    if (!countryCode) return [];

    try {
      const cities = City.getCitiesOfCountry(countryCode);
      // Remove duplicates by city name
      const uniqueCities = Array.from(new Set(cities.map((c) => c.name)))
        .map((name) => ({
          value: name,
          label: name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
      return uniqueCities;
    } catch (error) {
      console.error("Error fetching cities:", error);
      return [];
    }
  };

  // Helper to get cities for a specific building
  const getCitiesForBuilding = (buildingIndex) => {
    const country = form.values.buildings[buildingIndex]?.country;
    if (!country) return [];
    return getCitiesForCountry(country);
  };

  // Fetch streets when street input changes for any building
  useEffect(() => {
    form.values.buildings.forEach((building, index) => {
      // Clear existing timer for this building
      if (streetSearchTimersRef.current[index]) {
        clearTimeout(streetSearchTimersRef.current[index]);
      }

      if (!building.country || !building.city) {
        setAvailableStreets(prev => {
          const updated = { ...prev };
          delete updated[index];
          return updated;
        });
        return;
      }

      const query = building.streetAddress?.trim() || '';
      
      // If query is too short, clear results but don't search
      if (query.length < 1) {
        setAvailableStreets(prev => {
          const updated = { ...prev };
          delete updated[index];
          return updated;
        });
        return;
      }

      setIsLoadingStreets(prev => ({ ...prev, [index]: true }));
      streetSearchTimersRef.current[index] = setTimeout(async () => {
        const streets = await fetchStreets(
          query,
          building.city,
          building.country
        );
        setAvailableStreets(prev => ({ ...prev, [index]: streets }));
        setIsLoadingStreets(prev => ({ ...prev, [index]: false }));
      }, 300); // Reduced debounce for faster response
    });

    return () => {
      Object.values(streetSearchTimersRef.current).forEach(timer => {
        if (timer) clearTimeout(timer);
      });
    };
  }, [form.values.buildings]);

  // Fetch all available street numbers when street is selected for any building
  useEffect(() => {
    form.values.buildings.forEach((building, index) => {
      if (!building.country || !building.city || !building.streetAddress) {
        setAvailableStreetNumbers(prev => {
          const updated = { ...prev };
          delete updated[index];
          return updated;
        });
        return;
      }

      // Fetch all available street numbers for the selected street
      setIsLoadingStreetNumbers(prev => ({ ...prev, [index]: true }));
      fetchStreetNumbers(
        building.streetAddress,
        building.city,
        building.country
      )
      .then(numbers => {
        setAvailableStreetNumbers(prev => ({ ...prev, [index]: numbers }));
        setIsLoadingStreetNumbers(prev => ({ ...prev, [index]: false }));
      })
      .catch(error => {
        console.error('Error fetching street numbers:', error);
        setAvailableStreetNumbers(prev => {
          const updated = { ...prev };
          delete updated[index];
          return updated;
        });
        setIsLoadingStreetNumbers(prev => ({ ...prev, [index]: false }));
      });
    });
  }, [form.values.buildings.map(b => `${b.country}-${b.city}-${b.streetAddress}`).join(',')]);

  // Fetch neighborhood from API when country, city, and street are available - Auto-fill neighborhood
  useEffect(() => {
    const neighborhoodTimersRef = {};
    
    form.values.buildings.forEach((building, index) => {
      if (!building.country || !building.city || !building.streetAddress) {
        return;
      }

      // Clear existing timer for this building
      if (neighborhoodTimersRef[index]) {
        clearTimeout(neighborhoodTimersRef[index]);
      }

      // Debounce the API call
      neighborhoodTimersRef[index] = setTimeout(async () => {
        setIsLoadingNeighborhoods(prev => ({ ...prev, [index]: true }));
        try {
          // First, get coordinates from street address
          const streetCoords = await getStreetCoordinates(
            building.streetAddress,
            building.city,
            building.country
          );

          if (!streetCoords || !streetCoords.latitude || !streetCoords.longitude) {
            setIsLoadingNeighborhoods(prev => ({ ...prev, [index]: false }));
            return;
          }

          // Update coordinates state
          setBuildingCoordinates((prev) => ({
            ...prev,
            [index]: {
              latitude: streetCoords.latitude,
              longitude: streetCoords.longitude
            }
          }));

          // Call the API with the coordinates
          const response = await API.get('/neighborhoods', {
            params: {
              country: building.country,
              latitude: streetCoords.latitude,
              longitude: streetCoords.longitude
            }
          });
          
          // Auto-populate neighborhood field with API response
          // Handle the API response structure: response.data.data.currentArea
          if (response.data && response.data.data) {
            let neighborhoodValue = null;
            const data = response.data.data;
            
            // Check for currentArea with fname_ltn (Latin/English name) - preferred
            if (data.currentArea && data.currentArea.fname_ltn) {
              neighborhoodValue = data.currentArea.fname_ltn;
            }
            // Fallback to Hebrew name if Latin name not available
            else if (data.currentArea && data.currentArea.fname) {
              neighborhoodValue = data.currentArea.fname;
            }
            // Check if response.data is an object with neighborhood property (legacy format)
            else if (data.neighborhood) {
              neighborhoodValue = data.neighborhood;
            }
            // Check if response.data is an object with name property (legacy format)
            else if (data.name) {
              neighborhoodValue = data.name;
            }
            // Check if response.data is a string (legacy format)
            else if (typeof data === 'string') {
              neighborhoodValue = data;
            }
            // Check if response.data is an array with first item (legacy format)
            else if (Array.isArray(data) && data.length > 0) {
              const firstItem = data[0];
              neighborhoodValue = typeof firstItem === 'string' 
                ? firstItem 
                : (firstItem.neighborhood || firstItem.name || firstItem);
            }
            
            // Auto-fill the neighborhood field
            if (neighborhoodValue) {
              form.setFieldValue(`buildings.${index}.neighborhood`, neighborhoodValue);
            }
          }
        } catch (error) {
          console.error(`Error fetching neighborhood from API for building ${index}:`, error);
          
          // Show toast notification for API errors
          if (error.response?.data?.message) {
            notifications.show({
              title: "Neighborhood Error",
              message: error.response.data.message,
              color: "orange",
              autoClose: 5000,
            });
          } else if (error.response?.status === 400) {
            notifications.show({
              title: "Invalid Country",
              message: "The selected country is not supported for neighborhood detection. Supported countries are: US, Europe, Israel.",
              color: "orange",
              autoClose: 5000,
            });
          } else {
            notifications.show({
              title: "Error",
              message: "Failed to fetch neighborhood information. Please try again.",
              color: "red",
              autoClose: 5000,
            });
          }
        } finally {
          setIsLoadingNeighborhoods(prev => ({ ...prev, [index]: false }));
        }
      }, 500);
    });

    return () => {
      Object.values(neighborhoodTimersRef).forEach(timer => {
        if (timer) clearTimeout(timer);
      });
    };
  }, [form.values.buildings.map(b => `${b.country}-${b.city}-${b.streetAddress}`).join(',')]);

  const hasChanges = () => {
    if (!initialValuesRef.current) return true;
    const currentValues = JSON.stringify(form.getValues().buildings);
    const initialValues = JSON.stringify(initialValuesRef.current);
    return currentValues !== initialValues || deletedBuildingIds.length > 0;
  };

  const addBuilding = () => {
    const newBuilding = makeBuilding();
    const currentBuildings = form.getValues().buildings;
    newBuilding.buildingName = `Building ${currentBuildings.length + 1}`; // ← KEEP THIS
    // Auto-populate country and city from project (Step 1)
    if (project?.country || project?.city) {
      newBuilding.country = project.country || "";
      newBuilding.city = project.city || "";
    }
    form.insertListItem("buildings", newBuilding);
    setActiveIndex(form.values.buildings.length);
  };

  // Helper function to ensure all buildings have proper names
  const ensureBuildingNames = (buildings) => {
    return buildings.map((building, index) => ({
      ...building,
      buildingName: building.buildingName || `Building ${index + 1}`,
    }));
  };

  const removeBuilding = async (idx) => {
    if (form.values.buildings.length === 1) {
      notifications.show({
        title: "Cannot Delete",
        message: "At least one building is required",
        color: "orange",
      });
      return;
    }

    const building = form.values.buildings[idx];

    // If building has an ID, it exists in database - delete it
    if (building.id) {
      try {
        await deleteBuilding.mutateAsync({
          propertyId: propertyId,
          buildingId: building.id,
        });

        notifications.show({
          title: "Success",
          message: "Building deleted successfully",
          color: "green",
        });
      } catch (error) {
        console.error("Error deleting building:", error);
        notifications.show({
          title: "Delete Failed",
          message: "Failed to delete building. Please try again.",
          color: "red",
        });
        return; // Don't remove from UI if backend deletion failed
      }
    }

    // Remove from form
    form.removeListItem("buildings", idx);

    // Re-number remaining buildings
    const updatedBuildings = form.getValues().buildings.map((b, i) => ({
      ...b,
      buildingName: `Building ${i + 1}`,
    }));
    form.setValues({ buildings: updatedBuildings });

    setActiveIndex(Math.max(0, idx - 1));
  };

  const duplicateBuilding = (idx) => {
    const sourceBuilding = form.values.buildings[idx];
    const currentBuildings = form.getValues().buildings;
    
    // Create a new building with copied data
    const duplicatedBuilding = {
      ...sourceBuilding,
      id: undefined, // Remove ID so it's treated as a new building
      buildingName: `Building ${currentBuildings.length + 1}`,
      // Clear address fields so user can enter different address
      streetAddress: "",
      streetNumber: "",
      neighborhood: "",
      // Keep country and city (they're from project)
      // Keep all other fields (totalUnits, totalFloors, buildingType, amenities, etc.)
    };
    
    // Insert the duplicated building
    form.insertListItem("buildings", duplicatedBuilding);
    
    // Switch to the new building tab
    setActiveIndex(currentBuildings.length);
    
    notifications.show({
      title: "Building Duplicated",
      message: "Building data has been copied. Please update the address information.",
      color: "blue",
    });
  };

  const handleSaveAsDraft = async () => {
    // NO VALIDATION for draft - save with whatever data is available
    try {
      const hasExistingData = buildingsData && buildingsData.length > 0;
      const hasFormData =
        form.values.buildings && form.values.buildings.length > 0;

      if (!hasExistingData && !hasFormData) {
        notifications.show({
          title: "No Changes",
          message: "No changes detected to save.",
          color: "yellow",
        });
        return;
      }

      const values = form.getValues();

      // Ensure all buildings have names
      const buildingsWithNames = ensureBuildingNames(values.buildings);

      const buildingsToCreate = buildingsWithNames.filter((b) => !b.id);
      const buildingsToUpdate = buildingsWithNames.filter((b) => b.id);

      if (
        hasExistingData ||
        buildingsToCreate.length > 0 ||
        buildingsToUpdate.length > 0
      ) {
        if (buildingsToCreate.length > 0) {
          await createBuildings.mutateAsync({
            propertyId: propertyId,
            buildingsData: buildingsToCreate,
            isDraft: true,
          });
        }

        for (const building of buildingsToUpdate) {
          const initialBuilding = initialValuesRef.current?.find(
            (ib) => ib.id === building.id
          );
          if (
            !initialBuilding ||
            JSON.stringify(building) !== JSON.stringify(initialBuilding)
          ) {
            await updateBuilding.mutateAsync({
              propertyId: propertyId,
              buildingId: building.id,
              data: building,
              isDraft: true,
            });
          }
        }

        initialValuesRef.current = JSON.parse(
          JSON.stringify(buildingsWithNames)
        );
        setDeletedBuildingIds([]);

        notifications.show({
          title: "Saved",
          message: "Your changes have been saved successfully.",
          color: "green",
        });
      } else {
        notifications.show({
          title: "No Changes",
          message: "No changes detected to save.",
          color: "yellow",
        });
      }
    } catch (error) {
      console.error("Error saving draft:", error);
      notifications.show({
        title: "Save Failed",
        message: "An error occurred while saving the draft. Please try again.",
        color: "red",
      });
    }
  };

  const handleSubmit = async (values) => {
    const validation = form.validate();
    setHasFormErrors(validation.hasErrors);
    if (validation.hasErrors) {
      return;
    }

    try {
      // ← ADD THIS: Ensure all buildings have names
      const buildingsWithNames = ensureBuildingNames(values.buildings);

      const buildingsToCreate = buildingsWithNames.filter((b) => !b.id);
      const buildingsToUpdate = buildingsWithNames.filter((b) => b.id);

      if (buildingsToCreate.length > 0) {
        await createBuildings.mutateAsync({
          propertyId: propertyId,
          buildingsData: buildingsToCreate,
        });
      }

      for (const building of buildingsToUpdate) {
        const initialBuilding = initialValuesRef.current?.find(
          (ib) => ib.id === building.id
        );
        if (JSON.stringify(building) !== JSON.stringify(initialBuilding)) {
          await updateBuilding.mutateAsync({
            propertyId: propertyId,
            buildingId: building.id,
            data: building,
          });
        }
      }

      initialValuesRef.current = JSON.parse(JSON.stringify(buildingsWithNames));
      setDeletedBuildingIds([]);

      onNext();
    } catch (error) {
      console.error("Error submitting buildings:", error);
    }
  };

  const COMMON_INPUT_STYLES = {
    classNames: classes,
    styles: {
      input: {
        borderRadius: 9999,
        paddingTop: "10px",
        paddingBottom: "10px",
        paddingRight: "10px",
        paddingLeft: "36px",
        height: 42,
      },
      section: {
        transition: "color .15s ease",
      },
    },
  };

  const { paddingLeft, ...inputWithoutPadding } =
    COMMON_INPUT_STYLES.styles.input;

  const COMMON_INPUT_STYLES_NO_PADDING = {
    ...COMMON_INPUT_STYLES,
    styles: {
      ...COMMON_INPUT_STYLES.styles,
      input: inputWithoutPadding,
    },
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
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <h3 className="text-2xl font-semibold mt-4">Building Details</h3>
      <p className="text-slate-600">Essential information about the building</p>

      <Tabs
        value={String(activeIndex)}
        onChange={(v) => setActiveIndex(Number(v))}
        unstyled
        className="mt-3"
      >
        <div className="flex items-stretch gap-2 mb-2  ">
          <Tabs.List className="!flex !gap-2 h-10 overflow-x-auto scroll-hidden-container ">
            {form.values.buildings.map((building, i) => {
              const isActive = i === activeIndex;
              return (
                <Tabs.Tab
                  key={i}
                  value={String(i)}
                  className={[
                    "inline-flex h-full items-center px-4 text-sm !font-semibold border-b whitespace-nowrap  ",
                    isActive
                      ? "bg-brand-blue-light border-primary"
                      : "hover:bg-gray-100 text-gray-700",
                  ].join(" ")}
                >
                  <span className="flex items-center gap-2">
                    {/* Display the auto-generated name */}
                    {building.buildingName || `Building ${i + 1}`}
                    <ActionIcon
                      size="sm"
                      variant="transparent"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateBuilding(i);
                      }}
                      title="Duplicate building"
                    >
                      <IconCopy size={18} className="text-brand-gray-muted" />
                    </ActionIcon>
                    {form.values.buildings.length > 1 && (
                      <ActionIcon
                        size="sm"
                        variant="transparent"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeBuilding(i);
                        }}
                        disabled={deleteBuilding.isPending}
                        title="Delete building"
                      >
                        <IconX size={18} className="text-brand-gray-muted" />
                      </ActionIcon>
                    )}
                  </span>
                </Tabs.Tab>
              );
            })}
          </Tabs.List>

          <ActionIcon
            unstyled
            className="h-10 aspect-square grid place-items-center bg-gray-200 rounded-md"
            onClick={addBuilding}
            title="Add building"
          >
            <IconPlus className="text-brand-gray-muted" />
          </ActionIcon>
        </div>

        <h2 className="font-semibold text-lg mt-4">
          {form.values.buildings[activeIndex]?.buildingName ||
            `Building ${activeIndex + 1}`}
        </h2>

        {form.values.buildings.map((building, index) => {
          return (
            <Tabs.Panel key={index} value={String(index)}>
              <Card p="lg" shadow="xs" radius="lg" className="my-4 space-y-4">
                <BasicHeading>
                  <span className="font-semibold">Building Specification</span>
                </BasicHeading>

                {/* Building Name */}
                {/* <Box className="space-y-2">
                  <TextInput
                    label="Building Name"
                    withAsterisk
                    placeholder="Enter building name (e.g., Tower A)"
                    leftSection={
                      <span
                        className={[
                          "mask-icon",
                          "w-4 h-4 transition-colors",
                          form.errors[`buildings.${index}.buildingName`] &&
                          "text-red-400",
                        ].join(" ")}
                        style={{ "--icon": "url('/icons/building.svg')" }}
                      />
                    }
                    {...COMMON_INPUT_STYLES}
                    {...form.getInputProps(`buildings.${index}.buildingName`)}
                  />
                  {form.errors?.buildings?.[index]?.buildingName && (
                    <div className="-mt-2">
                      <p className="text-red-600 text-sm font-medium">
                        {form.errors.buildings[index].buildingName}
                      </p>
                    </div>
                  )}
                </Box> */}

                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  <Box className="space-y-2">
                    <NumberInput
                      label="Total Units"
                      min={0}
                      placeholder="12"
                      hideControls
                      leftSection={
                        <span
                          className={[
                            "mask-icon",
                            "w-4 h-4 transition-colors",
                            form.errors[`buildings.${index}.totalUnits`] &&
                              "text-red-400",
                          ].join(" ")}
                          style={{ "--icon": "url('/icons/hashtag.svg')" }}
                        />
                      }
                      {...COMMON_INPUT_STYLES}
                      {...form.getInputProps(`buildings.${index}.totalUnits`)}
                    />
                    {form.errors?.buildings?.[index]?.totalUnits && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].totalUnits}
                        </p>
                      </div>
                    )}
                  </Box>
                  <Box className="space-y-2">
                    <NumberInput
                      min={0}
                      label="Total Floors In Building"
                      placeholder="12"
                      leftSection={
                        <span
                          className={[
                            "mask-icon",
                            "w-4 h-4 transition-colors",
                            form.errors[`buildings.${index}.totalFloors`] &&
                              "text-red-400",
                          ].join(" ")}
                          style={{ "--icon": "url('/icons/hashtag.svg')" }}
                        />
                      }
                      {...COMMON_INPUT_STYLES}
                      {...form.getInputProps(`buildings.${index}.totalFloors`)}
                    />
                    {form.errors?.buildings?.[index]?.totalFloors && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].totalFloors}
                        </p>
                      </div>
                    )}
                  </Box>
                </SimpleGrid>

                <Box w={"100%"} className="!space-y-2">
                  <Text fw={700} className="!text-sm">
                    Building Type
                  </Text>
                  <SimpleGrid cols={{ base: 1, md: 3 }}>
                    {propertyType.map((v) => {
                      const path = `buildings.${index}.buildingType`;
                      const hasError = !!form.errors[path];
                      const isSelected =
                        form.values.buildings[index].buildingType === v;

                      return (
                        <button
                          type="button"
                          key={v}
                          onClick={() => {
                            form.setFieldValue(path, v);
                            form.validateField(path);
                          }}
                          className={[
                            "py-7 px-5 border rounded-md text-left flex items-start gap-4 transition-all",
                            isSelected
                              ? "border-primary bg-blue-50"
                              : "border-gray-200 hover:bg-gray-50",
                            hasError ? "border-red-500 text-red-500" : "",
                          ].join(" ")}
                        >
                          <span
                            className={[
                              "mask-icon",
                              "!size-7 transition-colors",
                            ].join(" ")}
                            style={{ "--icon": "url('/icons/building.svg')" }}
                          />
                          <div style={{ lineHeight: "10px" }}>
                            <div className="font-medium capitalize">{v}</div>
                            <div className="text-xs mt-2">Complete private</div>
                          </div>
                        </button>
                      );
                    })}
                  </SimpleGrid>
                  {form.errors[`buildings.${index}.buildingType`] && (
                    <p className="text-red-600 text-sm font-medium">
                      {form.errors[`buildings.${index}.buildingType`]}
                    </p>
                  )}
                </Box>

                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  <Box className="space-y-4">
                    <Box className="space-y-2">
                      <Flex align={"center"} gap={"xs"}>
                        <Switch
                          {...form.getInputProps(
                            `buildings.${index}.hasElevator`,
                            { type: "checkbox" }
                          )}
                          onChange={(e) => {
                            const checked = e.currentTarget.checked;
                            form.setFieldValue(
                              `buildings.${index}.hasElevator`,
                              checked
                            );
                            if (!checked) {
                              form.setFieldValue(
                                `buildings.${index}.elevatorQuantity`,
                                ""
                              );
                              form.clearFieldError(
                                `buildings.${index}.elevatorQuantity`
                              );
                            }
                          }}
                          withThumbIndicator={false}
                        />
                        <Text fw={600}>Is there an elevator?</Text>
                      </Flex>
                      {form.values.buildings[index].hasElevator && (
                        <>
                          <Select
                            styles={{
                              label: {
                                fontWeight: 700,
                                marginBottom: 6,
                                color: "#475569",
                              },
                              input: { padding: "10px 12px", height: 42 },
                            }}
                            placeholder="Select Quantity"
                            data={qtyOptions}
                            rightSection={
                              <ChevronDown className=" size-5 text-[#CBD5E1]" />
                            }
                            {...COMMON_INPUT_STYLES_NO_PADDING}
                            {...getDropdownProps(`elevator-${index}`)}
                            {...form.getInputProps(
                              `buildings.${index}.elevatorQuantity`
                            )}
                          />
                          {form.errors?.buildings?.[index]
                            ?.elevatorQuantity && (
                            <div className="mt-1">
                              <p className="text-red-600 text-sm font-medium">
                                {form.errors.buildings[index].elevatorQuantity}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </Box>
                    <Box className="space-y-2">
                      <Flex align={"center"} gap={"xs"}>
                        <Switch
                          {...form.getInputProps(
                            `buildings.${index}.hasParking`,
                            { type: "checkbox" }
                          )}
                          onChange={(e) => {
                            const checked = e.currentTarget.checked;
                            form.setFieldValue(
                              `buildings.${index}.hasParking`,
                              checked
                            );
                            if (!checked) {
                              form.setFieldValue(
                                `buildings.${index}.parkingQuantity`,
                                ""
                              );
                              form.clearFieldError(
                                `buildings.${index}.parkingQuantity`
                              );
                            }
                          }}
                          withThumbIndicator={false}
                        />
                        <Text fw={600}>Is there a parking?</Text>
                      </Flex>
                      {form.values.buildings[index].hasParking && (
                        <>
                          <Select
                            placeholder="Select Quantity"
                            data={qtyOptions}
                            rightSection={
                              <ChevronDown className=" size-5 text-[#CBD5E1]" />
                            }
                            {...COMMON_INPUT_STYLES_NO_PADDING}
                            {...getDropdownProps(`parking-${index}`)}
                            {...form.getInputProps(
                              `buildings.${index}.parkingQuantity`
                            )}
                          />
                          {form.errors?.buildings?.[index]?.parkingQuantity && (
                            <div className="mt-1">
                              <p className="text-red-600 text-sm font-medium">
                                {form.errors.buildings[index].parkingQuantity}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </Box>
                  </Box>
                  <Box className="space-y-4">
                    <Box className="space-y-2">
                      <Flex align={"center"} gap={"xs"}>
                        <Switch
                          {...form.getInputProps(
                            `buildings.${index}.hasStorageRoom`,
                            { type: "checkbox" }
                          )}
                          onChange={(e) => {
                            const checked = e.currentTarget.checked;
                            form.setFieldValue(
                              `buildings.${index}.hasStorageRoom`,
                              checked
                            );
                            if (!checked) {
                              form.setFieldValue(
                                `buildings.${index}.storageQuantity`,
                                ""
                              );
                              form.clearFieldError(
                                `buildings.${index}.storageQuantity`
                              );
                            }
                          }}
                          withThumbIndicator={false}
                        />
                        <Text fw={600}>Is there a storage room?</Text>
                      </Flex>
                      {form.values.buildings[index].hasStorageRoom && (
                        <>
                          <Select
                            placeholder="Select Quantity"
                            data={qtyOptions}
                            rightSection={
                              <ChevronDown className=" size-5 text-[#CBD5E1]" />
                            }
                            {...COMMON_INPUT_STYLES_NO_PADDING}
                            {...getDropdownProps(`storage-${index}`)}
                            {...form.getInputProps(
                              `buildings.${index}.storageQuantity`
                            )}
                          />
                          {form.errors?.buildings?.[index]?.storageQuantity && (
                            <div className="mt-1">
                              <p className="text-red-600 text-sm font-medium">
                                {form.errors.buildings[index].storageQuantity}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </Box>
                    <Box className="space-y-2">
                      <Flex align={"center"} gap={"xs"}>
                        <Switch
                          {...form.getInputProps(
                            `buildings.${index}.hasAccessibilityFeatures`,
                            { type: "checkbox" }
                          )}
                          onChange={(e) => {
                            const checked = e.currentTarget.checked;
                            form.setFieldValue(
                              `buildings.${index}.hasAccessibilityFeatures`,
                              checked
                            );
                            if (!checked) {
                              form.setFieldValue(
                                `buildings.${index}.accessibilityFeatures`,
                                []
                              );
                              form.clearFieldError(
                                `buildings.${index}.accessibilityFeatures`
                              );
                            }
                          }}
                          withThumbIndicator={false}
                        />
                        <Text fw={600}>
                          Does the building have accessibility features?
                        </Text>
                      </Flex>
                      {form.values.buildings[index]
                        .hasAccessibilityFeatures && (
                        <>
                          <MultiSelect
                            rightSection={
                              <IoChevronDown
                                size={16}
                                className="text-gray-400"
                              />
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
                            placeholder="Select accessibility features"
                            data={accessibilityFeaturesList}
                            searchable
                            clearable
                            maxDisplayedValues={4}
                            {...getDropdownProps(`accessibility-${index}`)}
                            /* Preserve order + prevent disappearing values */
                            value={
                              form.values.buildings[index]
                                .accessibilityFeatures || []
                            }
                            onChange={(newValue) => {
                              const currentValues =
                                form.values.buildings[index]
                                  .accessibilityFeatures || [];

                              const added = newValue.filter(
                                (v) => !currentValues.includes(v)
                              );
                              const removed = currentValues.filter(
                                (v) => !newValue.includes(v)
                              );

                              let orderedValue;
                              if (added.length > 0) {
                                orderedValue = [...currentValues, ...added];
                              } else if (removed.length > 0) {
                                orderedValue = currentValues.filter((v) =>
                                  newValue.includes(v)
                                );
                              } else {
                                orderedValue = currentValues;
                              }

                              form.setFieldValue(
                                `buildings.${index}.accessibilityFeatures`,
                                orderedValue
                              );
                            }}
                            error={
                              form.errors?.buildings?.[index]
                                ?.accessibilityFeatures
                            }
                          />

                          {form.errors?.buildings?.[index]
                            ?.accessibilityFeatures && (
                            <div className="mt-1">
                              <p className="text-red-600 text-sm font-medium">
                                {
                                  form.errors.buildings[index]
                                    .accessibilityFeatures
                                }
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </Box>
                  </Box>
                </SimpleGrid>
              </Card>

              <Card p="lg" shadow="xs" radius="lg" className="my-4 space-y-4">
                <BasicHeading>
                  <span className="font-semibold">
                    {building.buildingName || `Building ${index + 1}`} Location
                  </span>
                </BasicHeading>

                <SimpleGrid cols={{ base: 1, md: 2 }}>
                  <Box className="space-y-4">
                    <Popover
                      opened={countryModalOpened === index}
                      onChange={(opened) =>
                        setCountryModalOpened(opened ? index : null)
                      }
                      position="bottom-start"
                      offset={8}
                      withArrow
                      shadow="md"
                      width="target"
                      withinPortal
                      middlewares={{ flip: true, shift: true }}
                    >
                      <Popover.Target>
                        <div>
                          <TextInput
                            label="Country"
                            withAsterisk
                            autoComplete="new-password"
                            placeholder="Auto-filled from Step 1"
                            value={form.values.buildings[index]?.country || ""}
                            onChange={(e) => {
                              form.setFieldValue(
                                `buildings.${index}.country`,
                                e.target.value
                              );
                              setCountryModalOpened(index);
                            }}
                            onFocus={() => {
                              setCountryModalOpened(index);
                            }}
                            leftSection={
                              <span
                                className={[
                                  "mask-icon",
                                  "w-4 h-4 transition-colors",
                                  form.errors[`buildings.${index}.country`] &&
                                    "text-red-400",
                                ].join(" ")}
                                style={{ "--icon": "url('/icons/world.svg')" }}
                              />
                            }
                            {...COMMON_INPUT_STYLES}
                            error={form.errors?.buildings?.[index]?.country}
                          />
                        </div>
                      </Popover.Target>
                      <Popover.Dropdown>
                        <ScrollArea h={300}>
                          <div className="space-y-0.5">
                            {(() => {
                              // Filter countries based on current building's country input
                              const searchQuery = (
                                form.values.buildings[index]?.country || ""
                              ).toLowerCase();
                              const filtered = !searchQuery.trim()
                                ? countries
                                : countries.filter(
                                    (country) =>
                                      country.label
                                        .toLowerCase()
                                        .includes(searchQuery) ||
                                      country.code
                                        .toLowerCase()
                                        .includes(searchQuery) ||
                                      country.value
                                        .toLowerCase()
                                        .includes(searchQuery)
                                  );

                              return filtered.length > 0 ? (
                                filtered.map((country) => (
                                  <button
                                    key={country.value}
                                    type="button"
                                    onClick={() => {
                                      form.setFieldValue(
                                        `buildings.${index}.country`,
                                        country.label
                                      );
                                      form.setFieldValue(
                                        `buildings.${index}.city`,
                                        ""
                                      ); // Clear city when country changes
                                      setCountryModalOpened(null);
                                    }}
                                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${
                                      form.values.buildings[index]?.country ===
                                      country.label
                                        ? "bg-blue-50"
                                        : ""
                                    }`}
                                  >
                                    <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                                      {country.flag}
                                    </div>
                                    <span className="text-xs text-gray-700 flex-1 text-left">
                                      {country.label}
                                    </span>
                                    <span className="text-xs font-bold text-gray-900">
                                      {country.code}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {country.value}
                                    </span>
                                  </button>
                                ))
                              ) : (
                                <div className="px-2 py-4 text-center text-xs text-gray-500">
                                  No countries found
                                </div>
                              );
                            })()}
                          </div>
                        </ScrollArea>
                      </Popover.Dropdown>
                    </Popover>
                    {form.errors?.buildings?.[index]?.country && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].country}
                        </p>
                      </div>
                    )}
                    <div className="relative">
                      <Popover
                        opened={
                          cityModalOpened === index &&
                          form.values.buildings[index]?.country
                        }
                        onChange={(opened) =>
                          setCityModalOpened(opened ? index : null)
                        }
                        position="bottom-start"
                        offset={8}
                        withArrow
                        shadow="md"
                        width="target"
                        withinPortal
                        middlewares={{ flip: true, shift: true }}
                      >
                        <Popover.Target>
                          <div>
                            <TextInput
                              label="City"
                              withAsterisk
                              placeholder="Auto-filled from Step 1"
                              value={form.values.buildings[index]?.city || ""}
                              autoComplete="new-password"
                              onChange={(e) => {
                                form.setFieldValue(
                                  `buildings.${index}.city`,
                                  e.target.value
                                );
                                if (form.values.buildings[index]?.country) {
                                  setCityModalOpened(index);
                                }
                              }}
                              onFocus={(e) => {
                                if (form.values.buildings[index]?.country) {
                                  e.target.select();
                                  requestAnimationFrame(() => {
                                    setCityModalOpened(index);
                                  });
                                }
                              }}
                              onClick={(e) => {
                                if (form.values.buildings[index]?.country) {
                                  e.target.select();
                                  requestAnimationFrame(() => {
                                    setCityModalOpened(index);
                                  });
                                }
                              }}
                              disabled={!form.values.buildings[index]?.country}
                              readOnly
                              styles={{
                                input: {
                                  backgroundColor: "#f3f4f6",
                                  cursor: "not-allowed",
                                },
                              }}
                              leftSection={
                                <span
                                  className={[
                                    "mask-icon",
                                    "w-4 h-4 transition-colors",
                                    form.errors[`buildings.${index}.city`] &&
                                      "text-red-400",
                                  ].join(" ")}
                                  style={{
                                    "--icon": "url('/icons/location.svg')",
                                  }}
                                />
                              }
                              {...COMMON_INPUT_STYLES}
                              error={form.errors?.buildings?.[index]?.city}
                            />
                          </div>
                        </Popover.Target>
                        {form.values.buildings[index]?.country && (
                          <Popover.Dropdown>
                            <ScrollArea h={300}>
                              <div className="space-y-0.5">
                                {(() => {
                                  const availableCities =
                                    getCitiesForBuilding(index);
                                  const searchQuery = (
                                    form.values.buildings[index]?.city || ""
                                  ).toLowerCase();
                                  const filteredCities = !searchQuery.trim()
                                    ? availableCities
                                    : availableCities.filter(
                                        (city) =>
                                          city.label
                                            .toLowerCase()
                                            .includes(searchQuery) ||
                                          city.value
                                            .toLowerCase()
                                            .includes(searchQuery)
                                      );

                                  return availableCities.length === 0 ? (
                                    <div className="px-2 py-4 text-center text-xs text-gray-500">
                                      Loading cities...
                                    </div>
                                  ) : filteredCities.length > 0 ? (
                                    filteredCities.map((city) => (
                                      <button
                                        key={city.value}
                                        type="button"
                                        onClick={() => {
                                          form.setFieldValue(
                                            `buildings.${index}.city`,
                                            city.label
                                          );
                                          setCityModalOpened(null);
                                        }}
                                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${
                                          form.values.buildings[index]?.city ===
                                          city.label
                                            ? "bg-blue-50"
                                            : ""
                                        }`}
                                      >
                                        <span className="text-xs text-gray-700 flex-1 text-left">
                                          {city.label}
                                        </span>
                                      </button>
                                    ))
                                  ) : (
                                    <div className="px-2 py-4 text-center text-xs text-gray-500">
                                      {form.values.buildings[index]?.city
                                        ? "No cities found"
                                        : "No cities available for this country"}
                                    </div>
                                  );
                                })()}
                              </div>
                            </ScrollArea>
                          </Popover.Dropdown>
                        )}
                      </Popover>
                    </div>
                    {form.errors?.buildings?.[index]?.city && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].city}
                        </p>
                      </div>
                    )}
                    <Box className="space-y-2">
                      <TextInput
                        label="Street"
                        withAsterisk
                        placeholder="Enter street name"
                        autoComplete="new-password"
                        value={form.values.buildings[index]?.streetAddress || ""}
                        onChange={(e) => {
                          form.setFieldValue(
                            `buildings.${index}.streetAddress`,
                            e.target.value
                          );
                        }}
                        disabled={!form.values.buildings[index]?.country || !form.values.buildings[index]?.city}
                        leftSection={
                          <span
                            className={[
                              "mask-icon",
                              "w-4 h-4 transition-colors",
                              form.errors[`buildings.${index}.streetAddress`] &&
                                "text-red-400",
                            ].join(" ")}
                            style={{ "--icon": "url('/icons/pin.svg')" }}
                          />
                        }
                        styles={{
                          ...COMMON_INPUT_STYLES.styles,
                          input: {
                            ...COMMON_INPUT_STYLES.styles.input,
                            backgroundColor: (!form.values.buildings[index]?.country || !form.values.buildings[index]?.city) ? '#f3f4f6' : 'white',
                            cursor: (!form.values.buildings[index]?.country || !form.values.buildings[index]?.city) ? 'not-allowed' : 'text'
                          }
                        }}
                        error={form.errors?.buildings?.[index]?.streetAddress}
                      />
                    {form.errors?.buildings?.[index]?.streetAddress && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].streetAddress}
                        </p>
                      </div>
                    )}
                    </Box>
                    <Box className="space-y-2">
                      <Popover
                        opened={streetNumberModalOpened === index && form.values.buildings[index]?.country && form.values.buildings[index]?.city && form.values.buildings[index]?.streetAddress}
                        onChange={(opened) =>
                          setStreetNumberModalOpened(opened ? index : null)
                        }
                        position="bottom-start"
                        offset={8}
                        withArrow
                        shadow="md"
                        width="target"
                        withinPortal
                        middlewares={{ flip: true, shift: true }}
                      >
                        <Popover.Target>
                          <div>
                    <TextInput
                      label="Street Number"
                      withAsterisk
                      placeholder="Enter street number"
                      autoComplete="new-password"
                              value={form.values.buildings[index]?.streetNumber || ""}
                              onChange={(e) => {
                                form.setFieldValue(
                                  `buildings.${index}.streetNumber`,
                                  e.target.value
                                );
                                if (form.values.buildings[index]?.country && form.values.buildings[index]?.city && form.values.buildings[index]?.streetAddress) {
                                  setStreetNumberModalOpened(index);
                                }
                              }}
                              onFocus={(e) => {
                                if (form.values.buildings[index]?.country && form.values.buildings[index]?.city && form.values.buildings[index]?.streetAddress) {
                                  e.target.select();
                                  requestAnimationFrame(() => {
                                    setStreetNumberModalOpened(index);
                                  });
                                }
                              }}
                              onClick={(e) => {
                                if (form.values.buildings[index]?.country && form.values.buildings[index]?.city && form.values.buildings[index]?.streetAddress) {
                                  e.target.select();
                                  requestAnimationFrame(() => {
                                    setStreetNumberModalOpened(index);
                                  });
                                }
                              }}
                              disabled={!form.values.buildings[index]?.country || !form.values.buildings[index]?.city || !form.values.buildings[index]?.streetAddress}
                      leftSection={
                        <span
                          className={[
                            "mask-icon",
                            "w-4 h-4 transition-colors",
                            form.errors[`buildings.${index}.streetNumber`] &&
                              "text-red-400",
                          ].join(" ")}
                          style={{ "--icon": "url('/icons/hashtag.svg')" }}
                        />
                      }
                              styles={{
                                ...COMMON_INPUT_STYLES.styles,
                                input: {
                                  ...COMMON_INPUT_STYLES.styles.input,
                                  backgroundColor: (!form.values.buildings[index]?.country || !form.values.buildings[index]?.city || !form.values.buildings[index]?.streetAddress) ? '#f3f4f6' : 'white',
                                  cursor: (!form.values.buildings[index]?.country || !form.values.buildings[index]?.city || !form.values.buildings[index]?.streetAddress) ? 'not-allowed' : 'text'
                                }
                              }}
                              error={form.errors?.buildings?.[index]?.streetNumber}
                            />
                          </div>
                        </Popover.Target>
                        {form.values.buildings[index]?.country && form.values.buildings[index]?.city && form.values.buildings[index]?.streetAddress && (
                          <Popover.Dropdown>
                            <ScrollArea h={300}>
                              <div className="space-y-0.5">
                                {isLoadingStreetNumbers[index] ? (
                                  <div className="px-2 py-4 text-center text-xs text-gray-500">
                                    Loading street numbers...
                                  </div>
                                ) : availableStreetNumbers[index]?.length > 0 ? (
                                  availableStreetNumbers[index].map((streetNumber) => (
                                    <button
                                      key={streetNumber.value}
                                      type="button"
                                      onClick={async () => {
                                        form.setFieldValue(
                                          `buildings.${index}.streetNumber`,
                                          streetNumber.value
                                        );
                                        setStreetNumberModalOpened(null);
                                        
                                        // Auto-detect neighborhood when street number is selected
                                        if (streetNumber.coordinates) {
                                          const [lng, lat] = streetNumber.coordinates;
                                          const buildingCity = form.values.buildings[index]?.city;
                                          const addressDetails = await reverseGeocode(lat, lng, buildingCity);
                                          // Only update if we get a valid neighborhood that's not a city variation or street address
                                          if (addressDetails?.neighborhood) {
                                            const currentNeighborhood = form.values.buildings[index]?.neighborhood;
                                            // Helper to check if name is a city variation
                                            const isCityNameVariation = (name, cityName) => {
                                              if (!name || !cityName) return false;
                                              const nameLower = name.toLowerCase().trim();
                                              const cityLower = cityName.toLowerCase().trim();
                                              if (nameLower === cityLower) return true;
                                              const nameWords = nameLower.split(/[\s-]+/);
                                              const cityWords = cityLower.split(/[\s-]+/);
                                              if (cityWords.every(word => nameWords.includes(word))) return true;
                                              if (nameLower.startsWith(cityLower) || cityLower.startsWith(nameLower)) return true;
                                              return false;
                                            };
                                            // Helper to check if a string looks like a street address
                                            const looksLikeStreetAddress = (text) => {
                                              if (!text) return false;
                                              // Check if it contains numbers (street addresses often have numbers)
                                              if (/\d/.test(text)) return true;
                                              return false;
                                            };
                                            // Don't overwrite if current neighborhood exists and new one is a city variation or street address
                                            if (!currentNeighborhood || 
                                                (!isCityNameVariation(addressDetails.neighborhood, buildingCity) &&
                                                 !addressDetails.neighborhood.toLowerCase().includes('district') &&
                                                 !looksLikeStreetAddress(addressDetails.neighborhood))) {
                                              form.setFieldValue(
                                                `buildings.${index}.neighborhood`,
                                                addressDetails.neighborhood
                                              );
                                            }
                                          }
                                        }
                                      }}
                                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${
                                        form.values.buildings[index]?.streetNumber === streetNumber.value ? 'bg-blue-50' : ''
                                      }`}
                                    >
                                      <span className="text-xs text-gray-700 flex-1 text-left">{streetNumber.label}</span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-2 py-4 text-center text-xs text-gray-500">
                                    No street numbers found
                                  </div>
                                )}
                              </div>
                            </ScrollArea>
                          </Popover.Dropdown>
                        )}
                      </Popover>
                    {form.errors?.buildings?.[index]?.streetNumber && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].streetNumber}
                        </p>
                      </div>
                    )}
                    </Box>
                    <Box className="space-y-2">
                      <TextInput
                        label="Neighborhood"
                        withAsterisk
                        placeholder={isLoadingNeighborhoods[index] ? "Loading neighborhood..." : "Neighborhood will be auto-filled"}
                        autoComplete="new-password"
                        value={form.values.buildings[index]?.neighborhood || ""}
                        onChange={(e) => {
                          form.setFieldValue(
                            `buildings.${index}.neighborhood`,
                            e.target.value
                          );
                        }}
                        disabled={!form.values.buildings[index]?.country || !form.values.buildings[index]?.city || !form.values.buildings[index]?.streetAddress}
                        leftSection={
                          <span
                            className={[
                              "mask-icon",
                              "w-4 h-4 transition-colors",
                              form.errors[`buildings.${index}.neighborhood`] &&
                                "text-red-400",
                            ].join(" ")}
                            style={{ "--icon": "url('/icons/location.svg')" }}
                          />
                        }
                        styles={{
                          ...COMMON_INPUT_STYLES.styles,
                          input: {
                            ...COMMON_INPUT_STYLES.styles.input,
                            backgroundColor: (!form.values.buildings[index]?.country || !form.values.buildings[index]?.city || !form.values.buildings[index]?.streetAddress) ? '#f3f4f6' : 'white',
                            cursor: (!form.values.buildings[index]?.country || !form.values.buildings[index]?.city || !form.values.buildings[index]?.streetAddress) ? 'not-allowed' : 'text'
                          }
                        }}
                        error={form.errors?.buildings?.[index]?.neighborhood}
                      />
                    {form.errors?.buildings?.[index]?.neighborhood && (
                      <div className="-mt-2">
                        <p className="text-red-600 text-sm font-medium">
                          {form.errors.buildings[index].neighborhood}
                        </p>
                      </div>
                    )}
                    </Box>
                  </Box>
                  <Box
                    style={{ padding: 0 }}
                    className="w-full overflow-hidden"
                  >
                    <LocationStepMap
                      country={form.values.buildings[index]?.country || ""}
                      city={form.values.buildings[index]?.city || ""}
                      streetAddress={
                        form.values.buildings[index]?.streetAddress || ""
                      }
                      streetNumber={
                        form.values.buildings[index]?.streetNumber || ""
                      }
                      onCoordinatesChange={(coords) => {
                        setBuildingCoordinates((prev) => ({
                          ...prev,
                          [index]: coords,
                        }));
                        // Neighborhood will be auto-filled by the useEffect that calls the API
                      }}
                    />
                  </Box>
                </SimpleGrid>
              </Card>

              <Card p="lg" shadow="xs" radius="lg" className="my-4 space-y-4">
                <InfoHeading>
                  <span className="font-semibold">Amenities and Features</span>
                  <span className="text-brand-muted">
                    Select all amenities available in this building
                  </span>
                </InfoHeading>
                <ProjectAmenitiesSelector
                  hasError={!!form.errors[`buildings.${index}.amenities`]}
                  selectedAmenities={
                    form.getValues().buildings?.[index]?.amenities || []
                  }
                  onAmenitiesChange={(amenities) => {
                    form.setFieldValue(
                      `buildings.${index}.amenities`,
                      amenities
                    );
                    form.validateField(`buildings.${index}.amenities`);
                  }}
                />
                {form.errors[`buildings.${index}.amenities`] && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm font-medium">
                      {form.errors[`buildings.${index}.amenities`]}
                    </p>
                  </div>
                )}
              </Card>
            </Tabs.Panel>
          );
        })}
      </Tabs>

      <Flex justify={"space-between"} className="mt-6">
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
          disabled={
            createBuildings.isPending ||
            updateBuilding.isPending ||
            deleteBuilding.isPending
          }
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

        <Flex gap={"lg"}>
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
              createBuildings.isPending ||
              updateBuilding.isPending ||
              deleteBuilding.isPending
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
            className={classesBtn.buttonNext}
            rightSection={<IconArrowRight size={16} />}
            type="submit"
            disabled={
              createBuildings.isPending ||
              updateBuilding.isPending ||
              deleteBuilding.isPending
            }
          >
            Next
          </Button>
        </Flex>
      </Flex>
    </form>
  );
}
