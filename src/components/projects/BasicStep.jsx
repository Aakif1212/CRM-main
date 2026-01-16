import React, { useEffect, useRef, useState, forwardRef, useMemo } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  TextInput,
  Button,
  Paper,
  Grid,
  Select,
  NumberInput,
  Input,
  Loader,
  Popover,
  ScrollArea,
} from "@mantine/core";
import {
  IconMapPin,
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
  IconX,
  IconCheck,
} from "@tabler/icons-react";
import { useForm } from "@mantine/form";
import { useCreateProperty, useUpdateProperty, useGetProperty } from "../../hooks/useProperties";
import { uploadFilesToAWS, validateFile } from "../../utils/awsHelper";
import { notifications } from "@mantine/notifications";
import { useAuth } from "../../providers/AuthProvider";
import classes from "../../styles/Demo.module.css";
import classesBtn from "../../styles/Button.module.css";
import { Dropzone } from "@mantine/dropzone";
import InfoHeading from "../shared/InfoHeading";
import { getCountriesFromPhoneLib } from '../../utils/countryDataFromPhoneLib';
import { City } from 'country-state-city';
import BasicHeading from "../shared/BasicHeading";
import LocationStepMap from "../listings/Locationstepmap";

const CountrySelectItem = forwardRef(
  ({ label, flag, code, ...others }, ref) => (
    <div ref={ref} {...others}>
      <div
        style={{ display: "flex", alignItems: "center", padding: "8px 12px" }}
      >
        <span style={{ marginRight: "10px", fontSize: "20px" }}>{flag}</span>
        <span style={{ flex: 1 }}>{label}</span>
        <span style={{ color: "#64748B" }}>{code}</span>
      </div>
    </div>
  )
);

const BasicStep = ({
  propertyId,
  setPropertyId,
  onNext,
  onBack,
  project,
  mode,
  userId,
  activeStep = 0,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const createProperty = useCreateProperty(userId);
  const updateProperty = useUpdateProperty();
  const { data: projectData } = useGetProperty(propertyId);

  const initialValuesRef = useRef(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [uploadedLogoUrl, setUploadedLogoUrl] = useState("");

  // State for country and city popovers
  const [countryModalOpened, setCountryModalOpened] = useState(false);
  const [cityModalOpened, setCityModalOpened] = useState(false);

  // State for coordinates
  const [coordinates, setCoordinates] = useState({
    latitude: null,
    longitude: null
  });

  const COMMON_INPUT_STYLES = {
    styles: {
      input: {
        height: 48,
        borderRadius: 9999,
        paddingLeft: 36,
        transition: "border-color .15s ease, box-shadow .15s ease",
      },
      label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
    },
  };

  // Get countries from utility function with flags and codes
  const countries = useMemo(() => getCountriesFromPhoneLib(), []);



  const form = useForm({
    initialValues: {
      projectName: "",
      projectId: "",
      projectLogo: "",
      developerName: "",
      country: "",
      city: "",
      streetName: "",
    },
    validate: {
      projectName: (val) =>
        !val.trim()
          ? "Project name is required."
          : val.length > 200
            ? "Project Name cannot exceed 200 characters"
            : null,
      developerName: (val) =>
        !val.trim()
          ? "Developer Name is Required"
          : val.length > 200
            ? "Developer Name cannot exceed 200 characters"
            : null,
      projectLogo: (val) => (!val ? "Logo is required to proceed." : null),
      country: (val) =>
        !val.trim()
          ? "Country and city must be selected."
          : val.length > 100
            ? "Country name cannot exceed 100 characters"
            : null,
      city: (val) =>
        !val.trim()
          ? "Country and city must be selected."
          : val.length > 100
            ? "City name cannot exceed 100 characters"
            : null,
      streetName: (val) =>
        !val.trim()
          ? "Street Name is required."
          : val.length > 200
            ? "Street name cannot exceed 200 characters"
            : null,
    },
  });


  // Get selected country for display
  const selectedCountryData = useMemo(() => {
    if (!form.values.country || !countries.length) return null;
    return countries.find(c => c.label === form.values.country);
  }, [form.values.country, countries]);

  // Filter countries based on input value
  const filteredCountries = useMemo(() => {
    const searchQuery = form.values.country?.toLowerCase() || '';
    if (!searchQuery.trim()) return countries;
    return countries.filter(country =>
      country.label.toLowerCase().includes(searchQuery) ||
      country.code.toLowerCase().includes(searchQuery) ||
      country.value.toLowerCase().includes(searchQuery)
    );
  }, [countries, form.values.country]);

  // Get cities for selected country
  const getCitiesForCountry = (countryName) => {
    if (!countryName || !countries.length) return [];

    const countryData = countries.find(c => c.label === countryName);
    if (!countryData) return [];

    const countryCode = countryData.value || countryData.code;
    if (!countryCode) return [];

    try {
      const cities = City.getCitiesOfCountry(countryCode);
      const uniqueCities = Array.from(new Set(cities.map(c => c.name)))
        .map(name => ({
          value: name,
          label: name
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
      return uniqueCities;
    } catch (error) {
      console.error('Error fetching cities:', error);
      return [];
    }
  };

  // Get cities for the selected country
  const availableCities = useMemo(() => {
    if (!form.values.country) return [];
    return getCitiesForCountry(form.values.country);
  }, [form.values.country, countries]);

  // Filter cities based on input value
  const filteredCities = useMemo(() => {
    const searchQuery = form.values.city?.toLowerCase() || '';
    if (!searchQuery.trim()) return availableCities;
    return availableCities.filter(city =>
      city.label.toLowerCase().includes(searchQuery) ||
      city.value.toLowerCase().includes(searchQuery)
    );
  }, [availableCities, form.values.city]);

  useEffect(() => {
    if (projectData?.data) {
      const values = {
        projectName: projectData.data.projectName || "",
        projectId: projectData.data.projectId || "",
        projectLogo: projectData.data.projectLogo || "",
        developerName: projectData.data.developerName || "",
        country: projectData.data.country || "",
        city: projectData.data.city || "",
        streetName: projectData.data.streetName || "",
      };
      form.setValues(values);
      setUploadedLogoUrl(values.projectLogo);
      initialValuesRef.current = values;

      // Set coordinates if they exist
      if (projectData.data.latitude && projectData.data.longitude) {
        setCoordinates({
          latitude: projectData.data.latitude,
          longitude: projectData.data.longitude
        });
      }
    }
  }, [projectData]);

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
    return (
      JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current) ||
      JSON.stringify(coordinates) !== JSON.stringify({
        latitude: projectData?.data?.latitude || null,
        longitude: projectData?.data?.longitude || null
      })
    );
  };

  // Handle coordinate changes from map
  const handleCoordinatesChange = (newCoordinates) => {
    setCoordinates(newCoordinates);
  };

  const handleLogoUpload = async (files) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const validation = validateFile(file, {
      maxSize: 5 * 1024 * 1024,
      allowedTypes: ["image/jpeg", "image/png", "image/jpg", "image/svg+xml"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".svg"],
    });

    if (!validation.valid) {
      // Check if it's a file type error
      if (validation.error && (validation.error.includes("type") || validation.error.includes("extension"))) {
        notifications.show({
          title: "Error",
          message: "Invalid file type. Upload JPG/PNG/SVG only.",
          color: "red",
        });
      } else {
        notifications.show({
          title: "Error",
          message: validation.error,
          color: "red",
        });
      }
      return;
    }

    setIsUploadingLogo(true);

    try {
      const dateTime = new Date().getTime();
      const logoUrl = await uploadFilesToAWS(
        file,
        dateTime,
        "projects",
        "logos",
        ""
      );

      setUploadedLogoUrl(logoUrl);
      form.setFieldValue("projectLogo", logoUrl);
    } catch (error) {
      console.error("Logo upload error:", error);
      notifications.show({
        title: "Error",
        message: "Failed to upload logo",
        color: "red",
      });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleRemoveLogo = () => {
    setUploadedLogoUrl("");
    form.setFieldValue("projectLogo", "");
    // Trigger validation to show error message
    form.validateField("projectLogo");
  };

  const handleSaveAsDraft = async () => {
    try {
      const dataWithStep = {
        ...form.values,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        propertyCategory: 'project',
        currentStep: activeStep + 1,
        isDraft: true
      };
      if (propertyId) {
        await updateProperty.mutateAsync({
          id: propertyId,
          data: dataWithStep,
        });
        initialValuesRef.current = { ...form.values };
      } else {
        const result = await createProperty.mutateAsync(dataWithStep);
        if (result?.data?.id) {
          setPropertyId(result.data.id);
          initialValuesRef.current = { ...form.values };
        }
      }
      notifications.show({
        title: 'Saved',
        message: 'Your changes have been saved successfully.',
        color: 'green',
      });
    } catch (error) {
      console.error('Error saving:', error);
      notifications.show({
        title: 'Save Failed',
        message: 'An error occurred while saving. Please try again.',
        color: 'red',
      });
    }
  };

  // Track form validation errors for display
  const [hasFormErrors, setHasFormErrors] = useState(false);

  const handleNext = async () => {
    const validation = form.validate();
    setHasFormErrors(validation.hasErrors);

    // Also validate that we have valid coordinates
    if (!validation.hasErrors && (!coordinates.latitude || !coordinates.longitude)) {
      notifications.show({
        title: 'Invalid Address',
        message: 'Please enter a valid address that can be located on the map',
        color: 'orange',
      });
      return;
    }

    if (!validation.hasErrors) {
      const dataWithStep = {
        ...form.values,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        propertyCategory: 'project',
        currentStep: 2
      };
      if (propertyId) {
        if (hasChanges()) {
          await updateProperty.mutateAsync({
            id: propertyId,
            data: dataWithStep,
          });
          initialValuesRef.current = { ...form.values };
        }
        onNext();
      } else {
        const result = await createProperty.mutateAsync(dataWithStep);
        if (result?.data?.id) {
          const newProjectId = result.data.id;
          setPropertyId(newProjectId);
          initialValuesRef.current = { ...form.values };
          const newSearchParams = new URLSearchParams(searchParams);
          newSearchParams.set("id", newProjectId);
          newSearchParams.set("mode", "create");
          setSearchParams(newSearchParams, { replace: true });
          onNext();
        }
      }
    }
  };

  return (
    <div className="w-full mx-auto mt-5">
      <div className="space-y-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[#1E293B] mb-1">
            Project Details
          </h2>
          <p className="text-[#4B5563] text-[16px] font-normal">
            {mode === "edit"
              ? "Edit your project details"
              : "Enter your project details here"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 border rounded-xl drop-shadow-md border-[#CBD5E1] gap-8 bg-white p-5">
          <div className="space-y-4">
            <BasicHeading>
              <span className="font-semibold">Basic Details</span>
            </BasicHeading>

            <TextInput
              label="Project Name"
              placeholder="Enter project name"
              {...form.getInputProps("projectName")}
              required
              classNames={classes}
              radius="xl"
              maxLength={40}
              leftSection={
                <div className="size-4">
                  <img
                    src="/icons/home-ls.svg"
                    alt="project"
                    className="object-cover w-full h-full"
                  />
                </div>
              }
              {...COMMON_INPUT_STYLES}
            />

            <TextInput
              label={
                <>
                  Project ID{" "}
                  <span className="text-gray-500 text-base font-normal">
                    (optional)
                  </span>
                </>
              }
              placeholder="Enter project ID"
              maxLength={40}
              {...form.getInputProps("projectId")}
              classNames={classes}
              radius="xl"
              leftSection={
                <div className="size-4">
                  <img
                    src="/icons/hashtag.svg"
                    alt="id"
                    className="object-cover w-full h-full"
                  />
                </div>
              }
              {...COMMON_INPUT_STYLES}
            />

            <TextInput
              label="Developer Name"
              placeholder="Enter developer name"
              maxLength={40}
              {...form.getInputProps("developerName")}
              required
              classNames={classes}
              radius="xl"
              leftSection={
                <div className="size-4">
                  <img
                    src="/icons/name-icon.svg"
                    alt="developer"
                    className="object-cover w-full h-full"
                  />
                </div>
              }
              {...COMMON_INPUT_STYLES}
            />
          </div>

          <div className="h-[280px]">
            <Input.Wrapper
              label="Project Logo"
              required
              error={form.errors.projectLogo}
              className="h-full"
            >
              {uploadedLogoUrl ? (
                <div className="h-full relative border-2 border-gray-300 rounded-2xl overflow-hidden group">
                  <img
                    src={uploadedLogoUrl}
                    alt="Project Logo"
                    className="w-full h-full object-contain p-4"
                  />
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                      size="xs"
                      color="blue"
                      variant="filled"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = '.jpg,.jpeg,.png,.svg';
                        input.onchange = (e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleLogoUpload([e.target.files[0]]);
                          }
                        };
                        input.click();
                      }}
                    >
                      Change
                    </Button>
                    <Button
                      size="xs"
                      color="red"
                      variant="filled"
                      onClick={handleRemoveLogo}
                    >
                      <IconX size={16} />
                    </Button>
                  </div>
                </div>
              ) : (
                <Dropzone
                  onDrop={handleLogoUpload}
                  radius="md"
                  className="border-2 h-full border-dashed border-gray-300 !py-12 !rounded-2xl flex items-center justify-center"
                  accept={{
                    "image/jpeg": [".jpg", ".jpeg"],
                    "image/png": [".png"],
                    "image/svg+xml": [".svg"],
                  }}
                  maxFiles={1}
                  disabled={isUploadingLogo}
                  onReject={(rejected) => {
                    const errorMessages = rejected.map((file) => {
                      if (file.errors.some(e => e.code === "file-invalid-type")) {
                        return "Invalid file type. Upload JPG/PNG/SVG only.";
                      }
                      return file.errors[0]?.message || "Invalid file";
                    });
                    notifications.show({
                      title: "Error",
                      message: errorMessages[0] || "Invalid file type. Upload JPG/PNG/SVG only.",
                      color: "red",
                    });
                  }}
                >
                  <div className="space-y-2 text-center">
                    {isUploadingLogo ? (
                      <>
                        <Loader size="lg" className="mx-auto" />
                        <p className="text-sm text-gray-500">
                          Uploading logo...
                        </p>
                      </>
                    ) : (
                      <>
                        <img
                          src="/icons/upload-icon.svg"
                          alt="upload icon"
                          className="size-18 mx-auto object-contain object-center block"
                        />
                        <h2 className="text-lg font-semibold">
                          Upload Your Project Logo here
                        </h2>
                        <p className="text-sm text-gray-500">
                          Click or drag image to upload
                        </p>
                      </>
                    )}
                  </div>
                </Dropzone>
              )}
            </Input.Wrapper>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 border rounded-xl drop-shadow-md border-[#CBD5E1] gap-8 bg-white p-5">
          <div className="space-y-4">
            <Popover
              opened={countryModalOpened}
              onChange={setCountryModalOpened}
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
                    placeholder="e.g. Israel"
                    value={form.values.country}
                    onChange={(e) => {
                      form.setFieldValue('country', e.target.value);
                      setCountryModalOpened(true);
                    }}
                    onFocus={() => {
                      setCountryModalOpened(true);
                    }}
                    required
                    autoComplete="new-password"
                    classNames={classes}
                    leftSection={
                      <div className="size-4">
                        <img
                          src="/icons/world.svg"
                          alt="country"
                          className="object-cover w-full h-full"
                        />
                      </div>
                    }
                    radius="xl"
                    styles={{
                      label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                      input: {
                        padding: '10px 12px',
                        height: 48,
                        paddingLeft: 36,
                      },
                    }}
                    error={form.errors.country}
                  />
                </div>
              </Popover.Target>
              <Popover.Dropdown>
                <ScrollArea h={300}>
                  <div className="space-y-0.5">
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((country) => (
                        <button
                          key={country.value}
                          type="button"
                          onClick={() => {
                            form.setFieldValue('country', country.label);
                            form.setFieldValue('city', '');
                            setCountryModalOpened(false);
                          }}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${form.values.country === country.label ? 'bg-blue-50' : ''
                            }`}
                        >
                          <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                            {country.flag}
                          </div>
                          <span className="text-xs text-gray-700 flex-1 text-left">{country.label}</span>
                          <span className="text-xs font-bold text-gray-900">{country.code}</span>
                          <span className="text-xs text-gray-500">{country.value}</span>
                        </button>
                      ))
                    ) : (
                      <div className="px-2 py-4 text-center text-xs text-gray-500">
                        No countries found
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </Popover.Dropdown>
            </Popover>

            <div className="relative">
              <Popover
                opened={cityModalOpened && form.values.country}
                onChange={setCityModalOpened}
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
                      placeholder={form.values.country ? "Select or type city name" : "Select country first"}
                      value={form.values.city}
                      autoComplete="new-password"
                      onChange={(e) => {
                        form.setFieldValue('city', e.target.value);
                        if (form.values.country) {
                          setCityModalOpened(true);
                        }
                      }}
                      onFocus={(e) => {
                        if (form.values.country) {
                          e.target.select();
                          requestAnimationFrame(() => {
                            setCityModalOpened(true);
                          });
                        }
                      }}
                      onClick={(e) => {
                        if (form.values.country) {
                          e.target.select();
                          requestAnimationFrame(() => {
                            setCityModalOpened(true);
                          });
                        }
                      }}
                      maxLength={40}
                      required
                      classNames={classes}
                      radius="xl"
                      disabled={!form.values.country}
                      leftSection={
                        <div className="h-[18px] w-[14px]">
                          <img
                            src="/icons/location.svg"
                            alt="city"
                            className="object-cover w-full h-full"
                          />
                        </div>
                      }
                      {...COMMON_INPUT_STYLES}
                      error={form.errors.city}
                    />
                  </div>
                </Popover.Target>
                {form.values.country && (
                  <Popover.Dropdown>
                    <ScrollArea h={300}>
                      <div className="space-y-0.5">
                        {availableCities.length === 0 ? (
                          <div className="px-2 py-4 text-center text-xs text-gray-500">
                            Loading cities...
                          </div>
                        ) : filteredCities.length > 0 ? (
                          filteredCities.map((city) => (
                            <button
                              key={city.value}
                              type="button"
                              onClick={() => {
                                form.setFieldValue('city', city.label);
                                setCityModalOpened(false);
                              }}
                              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${form.values.city === city.label ? 'bg-blue-50' : ''
                                }`}
                            >
                              <span className="text-xs text-gray-700 flex-1 text-left">{city.label}</span>
                            </button>
                          ))
                        ) : (
                          <div className="px-2 py-4 text-center text-xs text-gray-500">
                            {form.values.city ? 'No cities found' : 'No cities available for this country'}
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </Popover.Dropdown>
                )}
              </Popover>
            </div>

            <TextInput
              label="Street Name"
              placeholder="Enter street name (e.g., Dizengoff)"
              maxLength={50}
              autoComplete="new-password"
              required
              {...form.getInputProps("streetName")}
              classNames={classes}
              radius="xl"
              leftSection={
                <div className="h-[18px] w-[10px]">
                  <img
                    src="/icons/pin.svg"
                    alt="street"
                    className="object-cover w-full h-full"
                  />
                </div>
              }
              {...COMMON_INPUT_STYLES}
            />

          </div>

          <div className="h-[280px]">
            <LocationStepMap
              country={form.values.country}
              city={form.values.city}
              streetAddress={form.values.streetName}
              streetNumber=""
              onCoordinatesChange={handleCoordinatesChange}
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-8 border-gray-200">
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
            disabled
            className={classesBtn.buttonBackDraft}
          >
            Back
          </Button>

          {hasFormErrors && (
            <div className="flex-1 flex justify-center">
              <span className="text-red-500 text-sm font-medium">
                Please fill all the fields with valid input
              </span>
            </div>
          )}

          <div className="flex gap-3">
            {activeStep > 0 && (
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
                disabled={createProperty.isPending || updateProperty.isPending}
              >
                Save
              </Button>
            )}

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
              onClick={handleNext}
              disabled={createProperty.isPending || updateProperty.isPending}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicStep;