import { useState, useEffect, useRef } from "react";
import { Button, Accordion, Avatar, Select, TextInput, Modal } from "@mantine/core";
import { useNavigate } from "react-router-dom";
import { FiEdit, FiCopy, FiEye } from "react-icons/fi";
import { IconArrowLeft, IconArrowRight, IconDeviceFloppy, IconPlus, IconChevronDown, IconPencil } from "@tabler/icons-react";
import { IoSearch } from "react-icons/io5";
import { PiPhoneThin } from "react-icons/pi";
import { BsChatSquareDots, BsWhatsapp } from "react-icons/bs";
import { MdOutlineMail, MdOutlineCalendarToday } from "react-icons/md";
import { notifications } from "@mantine/notifications";
import {
  useGetPropertyBuildings,
  useGetPropertyUnits,
  useCreatePropertyUnits,
  useUpdatePropertyUnit
} from "../../hooks/useProperties";
import AddEditUnitModal from "./AddEditUnitModal";
import DuplicateUnitModal from "./DuplicateUnitModal";
import classesBtn from '../../styles/Button.module.css';
import { Calendar } from "lucide-react";
import { useAuth } from "../../providers/AuthProvider";
import useSuperAdmin from "../../hooks/useSuperAdmin";
import { useSearchParams } from "react-router-dom";

const UnitsStep = ({ propertyId, onNext, onBack, project, mode, userId: propUserId }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const userId = propUserId || searchParams.get("userId");

  // Fetch user profile if super admin and userId is provided
  const { useGetUserById } = useSuperAdmin();
  const { data: userProfileData, isLoading: isLoadingUserProfile } = useGetUserById(userId);
  const userProfile = userProfileData?.userData || userProfileData?.user || userProfileData;
  const { data: buildingsData, isLoading: buildingsLoading } = useGetPropertyBuildings(propertyId);
  const { data: unitsData, isLoading: unitsLoading } = useGetPropertyUnits(propertyId);
  const createUnits = useCreatePropertyUnits();
  const updateUnit = useUpdatePropertyUnit();
  const initialUnitsRef = useRef(null);

  const [units, setUnits] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [activeTab, setActiveTab] = useState("0");
  const [addModalOpened, setAddModalOpened] = useState(false);
  const [editModalOpened, setEditModalOpened] = useState(false);
  const [duplicateModalOpened, setDuplicateModalOpened] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [businessCardModalOpened, setBusinessCardModalOpened] = useState(false);
  const [selectedContactUnit, setSelectedContactUnit] = useState(null);

  // Search and filter states
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("all");
  const [unitTypeFilter, setUnitTypeFilter] = useState("all");
  const [featuresFilter, setFeaturesFilter] = useState("all");
  const [hasFormErrors, setHasFormErrors] = useState(false);

  // Load buildings
  useEffect(() => {
    if (buildingsData && buildingsData.length > 0) {
      setBuildings(buildingsData);
      if (!selectedBuildingId) {
        setSelectedBuildingId(buildingsData[0].id);
        setActiveTab("0");
      }
    }
  }, [buildingsData]);

  // Load units
  useEffect(() => {
    if (unitsData) {
      setUnits(unitsData.units || []);
      initialUnitsRef.current = JSON.stringify(unitsData.units || []);
    }
  }, [unitsData]);

  const hasChanges = () => {
    if (!initialUnitsRef.current) return false;
    return JSON.stringify(units) !== initialUnitsRef.current;
  };

  const handleAddUnit = () => {
    if (!selectedBuildingId) {
      notifications.show({
        title: 'No Building Selected',
        message: 'Please select a building first',
        color: 'orange',
      });
      return;
    }
    setSelectedUnit(null);
    setAddModalOpened(true);
  };

  const handleEditUnit = (unit) => {
    setSelectedUnit(unit);
    setEditModalOpened(true);
  };

  const handleDuplicateUnit = (unit) => {
    setSelectedUnit(unit);
    setDuplicateModalOpened(true);
  };

  const handleViewBusinessCard = (unit) => {
    setSelectedContactUnit(unit);
    setBusinessCardModalOpened(true);
  };

  //  const handleDeleteUnit = async (unitId) => {
  //   try {
  //     await updateUnit.mutateAsync({
  //       propertyId: propertyId,
  //       buildingId: selectedBuildingId,
  //       units: [{ id: unitId, isActive: false }]
  //     });

  //     setUnits(prev => prev.filter(u => u.id !== unitId));
  //     notifications.show({
  //       title: 'Success',
  //       message: 'Unit deleted successfully',
  //       color: 'green',
  //     });
  //   } catch (error) {
  //     console.error('Error deleting unit:', error);
  //     notifications.show({
  //       title: 'Error',
  //       message: 'Failed to delete unit',
  //       color: 'red',
  //     });
  //   }
  // };

  const handleSaveUnit = async (unitData) => {
    try {
      if (unitData.id) {
        await updateUnit.mutateAsync({
          propertyId: propertyId,
          buildingId: selectedBuildingId,
          units: [unitData]
        });

        setUnits(prev => prev.map(u => u.id === unitData.id ? { ...u, ...unitData } : u));
        setEditModalOpened(false);
      } else {
        const response = await createUnits.mutateAsync({
          propertyId: propertyId,
          buildingId: selectedBuildingId,
          units: [unitData]
        });

        setUnits(prev => [...prev, ...response.data]);
        setAddModalOpened(false);
      }
    } catch (error) {
      console.error('Error saving unit:', error);
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to save unit',
        color: 'red',
      });
    }
  };

  const handleDuplicate = async (numberOfCopies) => {
    try {
      const duplicatedUnits = [];

      // Parse the original unit number to extract prefix and number
      // Handles formats like: "bhhh-001", "A-001", "hbhb" (text only), "001", etc.
      const originalUnitNumber = selectedUnit.unitNumber || '';

      let prefix = '';
      let startNumber = 1;
      let numberLength = 3; // Default to 3 digits
      let hasHyphen = false;

      // Check if unit number is just text without any numbers (e.g., "hbhb")
      const hasNumbers = /\d/.test(originalUnitNumber);

      if (!hasNumbers) {
        // Unit number is just text (e.g., "hbhb") - use it as prefix and start from 001
        prefix = originalUnitNumber.trim();
        startNumber = 1;
        numberLength = 3;
        hasHyphen = true; // Will add hyphen when creating new numbers
      } else {
        // Try to match patterns like "bhhh-001", "A-001", "prefix-001"
        let match = originalUnitNumber.match(/^([A-Za-z]+)-(\d+)$/);

        if (match) {
          // Format: "prefix-number" (e.g., "bhhh-001")
          prefix = match[1] + '-';
          startNumber = parseInt(match[2]);
          numberLength = match[2].length;
          hasHyphen = true;
        } else {
          // Try pattern without hyphen: "prefix001" or just "001"
          match = originalUnitNumber.match(/^([A-Za-z]+)?(\d+)$/);
          if (match) {
            prefix = match[1] || '';
            startNumber = parseInt(match[2]);
            numberLength = match[2].length;
            hasHyphen = false;
          } else {
            // Fallback: extract just the number
            const numberMatch = originalUnitNumber.match(/(\d+)/);
            if (numberMatch) {
              startNumber = parseInt(numberMatch[1]);
              numberLength = numberMatch[1].length;
              prefix = originalUnitNumber.replace(/\d+/, '').trim();
              hasHyphen = false;
            }
          }
        }
      }

      // Find the highest unit number in the same building to continue from there
      const buildingUnits = units.filter(u => u.buildingId === selectedBuildingId);
      let maxNumber = startNumber;

      // If prefix exists, check for units with the same prefix pattern
      if (prefix) {
        // Normalize prefix for matching (remove trailing hyphen if present)
        const prefixBase = prefix.endsWith('-') ? prefix.slice(0, -1) : prefix;

        buildingUnits.forEach(unit => {
          if (unit.unitNumber) {
            // Check if unit starts with the same prefix (with or without hyphen)
            // Match patterns like "hbhb-001", "hbhb001", "bhhh-001", etc.
            const escapedPrefix = prefixBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            // Try pattern with hyphen: "prefix-001"
            let unitMatch = unit.unitNumber.match(new RegExp(`^${escapedPrefix}-(\\d+)$`));
            if (unitMatch) {
              const unitNum = parseInt(unitMatch[1]);
              if (unitNum >= maxNumber) {
                maxNumber = unitNum + 1;
              }
            } else {
              // Try pattern without hyphen: "prefix001"
              unitMatch = unit.unitNumber.match(new RegExp(`^${escapedPrefix}(\\d+)$`));
              if (unitMatch) {
                const unitNum = parseInt(unitMatch[1]);
                if (unitNum >= maxNumber) {
                  maxNumber = unitNum + 1;
                }
              } else {
                // Fallback: check for any number in the unit number
                const fallbackMatch = unit.unitNumber.match(/(\d+)/);
                if (fallbackMatch) {
                  const unitNum = parseInt(fallbackMatch[1]);
                  if (unitNum >= maxNumber) {
                    maxNumber = unitNum + 1;
                  }
                }
              }
            }
          }
        });
      } else {
        // No prefix, just find highest number
        buildingUnits.forEach(unit => {
          if (unit.unitNumber) {
            const unitMatch = unit.unitNumber.match(/(\d+)/);
            if (unitMatch) {
              const unitNum = parseInt(unitMatch[1]);
              if (unitNum >= maxNumber) {
                maxNumber = unitNum + 1;
              }
            }
          }
        });
      }

      // Generate unit numbers starting from maxNumber
      for (let i = 0; i < numberOfCopies; i++) {
        const newNumber = (maxNumber + i).toString().padStart(numberLength, '0');
        // If hasHyphen is true and prefix doesn't end with '-', add hyphen
        let newUnitNumber;
        if (prefix) {
          if (hasHyphen && !prefix.endsWith('-')) {
            newUnitNumber = `${prefix}-${newNumber}`;
          } else if (hasHyphen && prefix.endsWith('-')) {
            newUnitNumber = `${prefix}${newNumber}`;
          } else {
            newUnitNumber = `${prefix}${newNumber}`;
          }
        } else {
          newUnitNumber = newNumber;
        }

        duplicatedUnits.push({
          ...selectedUnit,
          id: undefined,
          unitNumber: newUnitNumber,
          copiedFrom: originalUnitNumber, // Store the original unit number
        });
      }

      const response = await createUnits.mutateAsync({
        propertyId: propertyId,
        buildingId: selectedBuildingId,
        units: duplicatedUnits
      });

      setUnits(prev => [...prev, ...response.data]);
      setDuplicateModalOpened(false);

      notifications.show({
        title: 'Success',
        message: `${numberOfCopies} unit(s) duplicated successfully`,
        color: 'green',
      });
    } catch (error) {
      console.error('Error duplicating unit:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to duplicate units',
        color: 'red',
      });
    }
  };

  const handleSaveAsDraft = async () => {
    if (!hasChanges()) {
      notifications.show({
        title: 'No Changes',
        message: 'No changes detected to save.',
        color: 'yellow',
      });
      return;
    }

    notifications.show({
      title: 'Saved',
      message: 'Your changes have been saved successfully.',
      color: 'green',
    });
  };

  const handleNext = () => {
    if (units.length === 0) {
      setHasFormErrors(true);
      notifications.show({
        title: 'No Units',
        message: 'Please add at least one unit before proceeding',
        color: 'orange',
      });
      return;
    }

    // Validate that each building has the required number of units
    const validationErrors = [];

    buildings.forEach((building) => {
      const requiredUnits = building.totalUnits || 0;
      if (requiredUnits > 0) {
        const buildingUnits = units.filter(unit => unit.buildingId === building.id);
        const actualUnits = buildingUnits.length;

        if (actualUnits < requiredUnits) {
          const missing = requiredUnits - actualUnits;
          validationErrors.push({
            buildingName: building.buildingName || `Building ${building.id}`,
            required: requiredUnits,
            actual: actualUnits,
            missing: missing
          });
        }
      }
    });

    if (validationErrors.length > 0) {
      setHasFormErrors(true);

      // Create detailed error message
      const errorMessages = validationErrors.map(err =>
        `${err.buildingName}: ${err.actual}/${err.required} units (${err.missing} missing)`
      );

      const message = validationErrors.length === 1
        ? `${validationErrors[0].buildingName} requires ${validationErrors[0].required} units, but only ${validationErrors[0].actual} ${validationErrors[0].actual === 1 ? 'unit has' : 'units have'} been added. Please add ${validationErrors[0].missing} more ${validationErrors[0].missing === 1 ? 'unit' : 'units'}.`
        : `The following buildings need more units:\n${errorMessages.join('\n')}\n\nPlease add the missing units before proceeding.`;

      notifications.show({
        title: 'Incomplete Units',
        message: message,
        color: 'orange',
        autoClose: 8000,
      });
      return;
    }

    setHasFormErrors(false);
    onNext();
  };

  const handleTabChange = (value) => {
    setActiveTab(value);
    setSelectedBuildingId(buildings[Number(value)].id);
  };

  // Filter units for selected building
  let filteredUnits = units.filter(unit => unit.buildingId === selectedBuildingId);

  // Apply search filter
  if (searchValue) {
    filteredUnits = filteredUnits.filter(unit => {
      const searchLower = searchValue.toLowerCase();
      return (
        unit.unitNumber?.toLowerCase().includes(searchLower) ||
        unit.unitType?.toLowerCase().includes(searchLower) ||
        unit.contactName?.toLowerCase().includes(searchLower) ||
        unit.unitPrice?.toLowerCase().includes(searchLower)
      );
    });
  }

  // Apply status filter
  if (statusFilter !== "all") {
    filteredUnits = filteredUnits.filter(unit => unit.availabilityStatus === statusFilter);
  }

  // Apply unit type filter
  if (unitTypeFilter !== "all") {
    filteredUnits = filteredUnits.filter(unit => unit.unitType === unitTypeFilter);
  }

  // Apply features filter
  if (featuresFilter !== "all") {
    filteredUnits = filteredUnits.filter(unit => {
      const features = unit.features || [];
      return features.includes(featuresFilter);
    });
  }

  // Apply sort
  filteredUnits = [...filteredUnits].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return (b.id || 0) - (a.id || 0);
      case "oldest":
        return (a.id || 0) - (b.id || 0);
      case "price_high":
        const aPrice = parseFloat(a.unitPrice?.replace(/[^0-9.]/g, '') || 0);
        const bPrice = parseFloat(b.unitPrice?.replace(/[^0-9.]/g, '') || 0);
        return bPrice - aPrice;
      case "price_low":
        const aPriceLow = parseFloat(a.unitPrice?.replace(/[^0-9.]/g, '') || 0);
        const bPriceLow = parseFloat(b.unitPrice?.replace(/[^0-9.]/g, '') || 0);
        return aPriceLow - bPriceLow;
      case "unit_number":
        return (a.unitNumber || '').localeCompare(b.unitNumber || '');
      default:
        return 0;
    }
  });

  const currentBuildingUnits = filteredUnits;

  const getStatusCounts = () => {
    const counts = {
      total: currentBuildingUnits.length,
      available: currentBuildingUnits.filter(u => u.availabilityStatus === 'Available').length,
      sold: currentBuildingUnits.filter(u => u.availabilityStatus === 'Sold').length,
      pending: currentBuildingUnits.filter(u => u.availabilityStatus === 'Pending').length,
    };
    return counts;
  };

  const statusCounts = getStatusCounts();

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-[#21C45D] text-[#FFFFFF]';
      case 'Sold':
        return 'bg-[#FEE2E2] text-[#DC2626]';
      case 'Pending':
        return 'bg-[#FEF3C7] text-[#D97706]';
      case 'Blocked':
        return 'bg-[#F3F4F6] text-[#6B7280]';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getDirectionIcon = (direction) => {
    const directions = {
      'North': 'N',
      'South': 'S',
      'East': 'E',
      'West': 'W'
    };
    return directions[direction] || direction;
  };

  const formatPhoneForWhatsApp = (phone) => {
    if (!phone) return '';
    // Remove all non-digit characters except +
    return phone.replace(/[^\d+]/g, '');
  };

  const getContactPhone = () => {
    return selectedContactUnit.contactPhone ||
      (user?.role === 'superadmin' && userId && userProfile ?
        (userProfile.phoneNumber || userProfile.phone || userProfile.whatsapp || userProfile.contactNumber) : null) ||
      (user?.role === 'superadmin' && project?.owner ?
        (project.owner.phoneNumber || project.owner.phone || project.owner.whatsapp || project.owner.contactNumber) : null) ||
      (user?.role === 'superadmin' && project?.user ?
        (project.user.phoneNumber || project.user.phone || project.user.whatsapp || project.user.contactNumber) : null) ||
      user?.phoneNumber || user?.whatsapp || user?.phone ||
      '+1 (555) 123-4567';
  };

  const getContactEmail = () => {
    return selectedContactUnit.contactEmail ||
      (user?.role === 'superadmin' && userId && userProfile ?
        (userProfile.email) : null) ||
      (user?.role === 'superadmin' && project?.owner ?
        (project.owner.email) : null) ||
      (user?.role === 'superadmin' && project?.user ?
        (project.user.email) : null) ||
      user?.email ||
      'david.sons@example.com';
  };

  const getContactWhatsApp = () => {
    return selectedContactUnit.contactPhone ||
      (user?.role === 'superadmin' && userId && userProfile ?
        (userProfile.whatsapp || userProfile.phoneNumber || userProfile.phone || userProfile.contactNumber) : null) ||
      (user?.role === 'superadmin' && project?.owner ?
        (project.owner.whatsapp || project.owner.phoneNumber || project.owner.phone || project.owner.contactNumber) : null) ||
      (user?.role === 'superadmin' && project?.user ?
        (project.user.whatsapp || project.user.phoneNumber || project.user.phone || project.user.contactNumber) : null) ||
      user?.whatsapp || user?.phoneNumber || user?.phone ||
      '+1 (555) 123-4567';
  };

  if (buildingsLoading || unitsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading Units...</div>
        </div>
      </div>
    );
  }

  if (!buildings || buildings.length === 0) {
    return (
      <div className="w-full mx-auto mt-5">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Unit Management</h2>
          <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
            Manage and optimize your real estate listings
          </p>
        </div>

        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-12 text-center">
          <div className="text-gray-400 text-lg mb-2">No Buildings Found</div>
          <p className="text-gray-500 text-sm mb-6">
            Please add buildings first before creating units
          </p>
          <Button
            leftSection={<IconArrowLeft size={16} />}
            onClick={onBack}
            styles={{
              root: {
                border: "1px solid #CBD5E1",
                background: "white",
                color: "#475569"
              }
            }}
          >
            Back to Buildings
          </Button>
        </div>
      </div>
    );
  }

  // Calculate validation status for all buildings
  const getBuildingValidationStatus = () => {
    const status = [];
    buildings.forEach((building) => {
      const requiredUnits = building.totalUnits || 0;
      if (requiredUnits > 0) {
        const buildingUnits = units.filter(unit => unit.buildingId === building.id);
        const actualUnits = buildingUnits.length;
        if (actualUnits < requiredUnits) {
          status.push({
            buildingName: building.buildingName || `Building ${building.id}`,
            required: requiredUnits,
            actual: actualUnits,
            missing: requiredUnits - actualUnits
          });
        }
      }
    });
    return status;
  };

  const validationStatus = getBuildingValidationStatus();
  const hasIncompleteBuildings = validationStatus.length > 0;

  return (
    <div className="w-full mx-auto mt-5">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Unit Management</h2>
        <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
          Manage and optimize your real estate listings
        </p>
      </div>


      {/* Search and Filter Bar */}
      <div className="mb-6">
        <div className="flex items-center gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#10D1FC] rounded-full flex items-center justify-center flex-shrink-0">
              <IoSearch size={14} className="text-white" />
            </div>
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search listings..."
              className="w-full h-[35px] pl-11 pr-4 border border-[#E2E8F0] rounded-full bg-white text-sm outline-none focus:border-[#10D1FC] focus:shadow-[0_0_2px_4px_#CCFAFF] transition-all placeholder:text-gray-400"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Select
              placeholder="Sort by"
              value={sortBy}
              onChange={setSortBy}
              data={[
                { value: "newest", label: "Newest" },
                { value: "oldest", label: "Oldest" },
                { value: "price_high", label: "Price: High to Low" },
                { value: "price_low", label: "Price: Low to High" },
                { value: "unit_number", label: "Unit Number" },
              ]}
              rightSection={<IconChevronDown size={16} />}
              styles={{
                input: {
                  border: "1px solid #E2E8F0",
                  borderRadius: "9999px",
                  padding: "6px 12px",
                  paddingRight: "36px",
                  fontSize: "14px",
                  height: "35px",
                  minHeight: "35px",
                  color: "#475569",
                },
              }}
            />

            <Select
              placeholder="All Status"
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: "all", label: "All Status" },
                { value: "Available", label: "Available" },
                { value: "Pending", label: "Pending" },
                { value: "Sold", label: "Sold" },
              ]}
              rightSection={<IconChevronDown size={16} />}
              styles={{
                input: {
                  border: "1px solid #E2E8F0",
                  borderRadius: "9999px",
                  padding: "6px 12px",
                  paddingRight: "36px",
                  fontSize: "14px",
                  height: "35px",
                  minHeight: "35px",
                  color: "#475569",
                },
              }}
            />

            <Select
              placeholder="Unit Type"
              value={unitTypeFilter}
              onChange={setUnitTypeFilter}
              data={[
                { value: "all", label: "Unit Type" },
                { value: "Residential", label: "Residential" },
                { value: "Commercial", label: "Commercial" },
                { value: "Office", label: "Office" },
                { value: "Retail", label: "Retail" },
              ]}
              rightSection={<IconChevronDown size={16} />}
              styles={{
                input: {
                  border: "1px solid #E2E8F0",
                  borderRadius: "9999px",
                  padding: "6px 12px",
                  paddingRight: "36px",
                  fontSize: "14px",
                  height: "35px",
                  minHeight: "35px",
                  color: "#475569",
                },
              }}
            />

            <Select
              placeholder="Must have Features"
              value={featuresFilter}
              onChange={setFeaturesFilter}
              data={[
                { value: "all", label: "Must have Features" },
                { value: "Balcony", label: "Balcony" },
                { value: "Parking", label: "Parking" },
              ]}
              rightSection={<IconChevronDown size={16} />}
              styles={{
                input: {
                  border: "1px solid #E2E8F0",
                  borderRadius: "9999px",
                  padding: "6px 12px",
                  paddingRight: "36px",
                  fontSize: "14px",
                  height: "35px",
                  minHeight: "35px",
                  color: "#475569",
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Building Tabs and Status Badges */}
      <div className=" mb-3">
        {/* Tabs */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            {buildings.map((building, index) => (
              <button
                key={building.id}
                onClick={() => handleTabChange(String(index))}
                className={`px-5 py-2.5 border-b border-[#10D1FC] text-sm  transition-all ${activeTab === String(index)
                  ? 'bg-[#EBFEFF] text-[#475569] font-bold '
                  : 'bg-white text-text-[#475569'
                  }`}
              >
                {building.buildingName}
                {building.projectName}
                {/* {activeTab === String(index) && (
                  <IconX
                    size={14}
                    className="inline-block ml-2 cursor-pointer hover:text-gray-300"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle close if needed
                    }}
                  />
                )} */}
              </button>
            ))}
          </div>


        </div>

        {/* Status Badges - Static */}
        <div className=" flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Required vs Actual Units for Current Building */}
            {(() => {
              const currentBuilding = buildings.find(b => b.id === selectedBuildingId);
              if (currentBuilding && currentBuilding.totalUnits > 0) {
                const currentBuildingUnits = units.filter(u => u.buildingId === selectedBuildingId);
                const actualUnits = currentBuildingUnits.length;
                const requiredUnits = currentBuilding.totalUnits;
                const isComplete = actualUnits >= requiredUnits;

                return (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${isComplete
                      ? 'bg-[#E4FFDB] border-[#7BFF4F]'
                      : 'bg-[#FEF3C7] border-[#FCD34D]'
                    }`}>
                    <Calendar className="w-4 h-4 text-[#475569]" />
                    <span className="text-sm font-medium text-[#475569]">
                      {currentBuilding.buildingName}: {actualUnits}/{requiredUnits} Units
                      {!isComplete && (
                        <span className="text-red-600 font-bold ml-1">
                          ({requiredUnits - actualUnits} required)
                        </span>
                      )}
                    </span>
                  </div>
                );
              }
              return null;
            })()}

            {/* Total Units */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFE7F6] border border-[#FF86D3]">
              <Calendar className="w-4 h-4 text-[#475569]" />
              <span className="text-sm font-medium text-[#475569]">
                {statusCounts.total} Total Units
              </span>
            </div>

            {/* Sold Out */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#E4FFDB] border border-[#7BFF4F]">
              <Calendar className="w-4 h-4 text-[#475569]" />
              <span className="text-sm font-medium text-[#475569]">
                {statusCounts.sold} Sold Out
              </span>
            </div>

            {/* Pending */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#EBFEFF] border border-[#5DE8FF]">
              <Calendar className="w-4 h-4 text-[#475569]" />
              <span className="text-sm font-medium text-[#475569]">
                {statusCounts.pending} Pending
              </span>
            </div>

            {/* Available */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FEFEE8] border border-[#FFF050]">
              <Calendar className="w-4 h-4 text-[#475569]" />
              <span className="text-sm font-medium text-[#475569]">
                {statusCounts.available} Available
              </span>
            </div>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={handleAddUnit}
            disabled={!selectedBuildingId}
            styles={{
              root: {
                border: "1px solid #10D1FC",
                background: "#10D1FC",
                color: "#fff"
              }
            }}
            className={classesBtn.buttonNext}
          >
            Add New Unit
          </Button>
        </div>
      </div>

      {/* Units Accordion */}
      <div >
        {currentBuildingUnits.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">No units found</div>
            <p className="text-gray-500 text-sm">
              Start by adding your first unit
            </p>
          </div>
        ) : (
          <Accordion
            withChevron={false}
            styles={{
              item: {
                border: '1px solid #CBD5E1',
                background: "white",

                borderRadius: '12px',
                marginBottom: '12px',

              },
              content: {
                padding: '0 20px 20px 20px',

              }
            }}
          >
            {currentBuildingUnits.map((unit) => (
              <Accordion.Item key={unit.id} value={String(unit.id)}  >
                <Accordion.Control chevron={<div></div>} style={{ borderRadius: '12px' }} >
                  <div className="flex flex-col gap-4 w-full pr-4  ">
                    {/* Top Row - Existing Header */}
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-[#111827]">
                            {unit.unitNumber}
                            {unit.copiedFrom && unit.copiedFrom !== unit.unitNumber && (
                              <span className="text-xs font-normal text-[#6B7280] ml-2">
                                (from {unit.copiedFrom})
                              </span>
                            )}
                          </span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(unit.availabilityStatus)}`}>
                          {unit.availabilityStatus}
                        </span>
                        <span className="text-lg font-bold text-[#111827]">{unit.unitPrice}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditUnit(unit);
                          }}
                          className="p-1 border border-[#D1D5DB] "
                        >
                          <FiEdit size={16} className="text-[#1E293B]" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateUnit(unit);
                          }}
                          className="p-1 border border-[#D1D5DB] rounded-[4px]"
                        >
                          <FiCopy size={16} className="text-[#1E293B]" />
                        </button>
                        {/* <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewBusinessCard(unit);
                          }}
                          className="p-1 border border-[#D1D5DB] rounded-[4px]"
                        >
                          <FiEye size={16} className="text-[#1E293B]" />
                        </button> */}

                        <div
                          className="flex items-center gap-2 ml-4 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewBusinessCard(unit);
                          }}
                        >
                          <Avatar
                            src={
                              unit.contactAvatar ||
                              (user?.role === 'superadmin' && userId && userProfile ? (userProfile.profileImage || userProfile.avatar) : null) ||
                              (user?.role === 'superadmin' && project?.owner ? (project.owner.profileImage || project.owner.avatar) : null) ||
                              (user?.role === 'superadmin' && project?.user ? (project.user.profileImage || project.user.avatar) : null) ||
                              user?.profileImage ||
                              "https://api.dicebear.com/7.x/avataaars/svg?seed=David"
                            }
                            size={32}
                            radius="xl"
                            onError={(e) => {
                              if (e.target.src !== "https://api.dicebear.com/7.x/avataaars/svg?seed=David") {
                                e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=David";
                              }
                            }}
                          />
                          <div>
                            <div className="text-sm font-bold text-[#1F2937]">
                              {unit.contactName ||
                                (user?.role === 'superadmin' && userId && userProfile ? (userProfile.name || userProfile.fullName || userProfile.username) : null) ||
                                (user?.role === 'superadmin' && project?.owner ? (project.owner.name || project.owner.fullName || project.owner.username) : null) ||
                                (user?.role === 'superadmin' && project?.user ? (project.user.name || project.user.fullName || project.user.username) : null) ||
                                user?.name || user?.fullName || 'David Sons'}
                            </div>
                            <div className="text-xs text-[#0891B2] font-[500]">
                              {(() => {
                                // Helper function to format role
                                const formatRole = (role) => {
                                  if (!role) return 'Business Owner';
                                  const roleMap = {
                                    'agent': 'Agent',
                                    'developer': 'Developer',
                                    'private-owner': 'Private Owner',
                                    'owner': 'Owner',
                                    'individual-agent': 'Agent',
                                    'agency': 'Agency',
                                    'marketing-agency': 'Marketing Agency',
                                  };
                                  return roleMap[role.toLowerCase()] || role.charAt(0).toUpperCase() + role.slice(1).replace(/-/g, ' ');
                                };

                                if (unit.contactRole) return unit.contactRole;
                                // Use fetched userProfile if super admin and userId exists
                                if (user?.role === 'superadmin' && userId && userProfile) {
                                  const profileRole = userProfile.role || userProfile.userRole || userProfile.accountType;
                                  return formatRole(profileRole);
                                }
                                if (user?.role === 'superadmin' && project?.owner) {
                                  const ownerRole = project.owner.role || project.owner.userRole || project.owner.accountType;
                                  return formatRole(ownerRole);
                                }
                                if (user?.role === 'superadmin' && project?.user) {
                                  const userRole = project.user.role || project.user.userRole || project.user.accountType;
                                  return formatRole(userRole);
                                }
                                return formatRole(user?.role);
                              })()}
                            </div>
                          </div>
                        </div>

                        <IconChevronDown size={20} className="text-gray-400 ml-2" />
                      </div>
                    </div>

                    {/* Unit Details Grid - Moved to Control */}
                    <div className="grid grid-cols-8 gap-6 pt-4 bg-[#F7FAFC] p-2">
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Floor</div>
                        <div className="text-sm font-semibold text-[#000000]">{unit.floorNumber}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Bedrooms</div>
                        <div className="text-sm font-semibold text-[#000000]">{unit.bedrooms}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Bathrooms</div>
                        <div className="text-sm font-semibold text-[#000000]">{unit.bathrooms}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Balcony</div>
                        <div className="text-sm font-semibold text-[#000000]">
                          {unit.features?.includes('Balcony') ? 'Yes' : 'No'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Parking</div>
                        <div className="text-sm font-semibold text-[#000000]">
                          {unit.features?.includes('Parking') ? '1 space' : 'No'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Size</div>
                        <div className="text-sm font-semibold text-[#000000]">{unit.unitSize}</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Sketch</div>
                        <div className=" w-[20px] h-[20px]">
                          <img src={unit.sketchUrl} alt="sketch" className=" w-full h-full object-cover" />
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#6B7280] mb-1">Air Directions</div>
                        <div className="flex gap-1">
                          {unit.airDirection && unit.airDirection.length > 0 ? (
                            unit.airDirection.map((dir, idx) => (
                              <div
                                key={idx}
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold bg-[#008FBE] text-white `}
                              >
                                {getDirectionIcon(dir)}
                              </div>
                            ))
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Accordion.Control>

                <Accordion.Panel>
                  {/* Floor Plan & Architectural Sketches - Only in Panel */}
                  {unit.sketchUrl && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-3">Floor Plan & Architectural Sketches</h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-xs text-gray-600 mb-3">Architectural Sketch</p>
                        <div className="bg-white rounded-lg p-4 flex items-center justify-center">
                          <img
                            src={unit.sketchUrl}
                            alt="Floor plan"
                            className="max-w-full max-h-96 object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <Button
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}
          styles={{
            root: {
              border: "1px solid #CBD5E1",
              background: "white",
              color: "#475569"
            }
          }}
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
            leftSection={<IconDeviceFloppy size={16} />}
            onClick={handleSaveAsDraft}
            styles={{
              root: {
                border: "1px solid #CBD5E1",
                background: "white",
                color: "#475569"
              }
            }}
            className={classesBtn.buttonBackDraft}
          >
            Save
          </Button>

          <Button
            rightSection={<IconArrowRight size={16} />}
            onClick={handleNext}
            className={classesBtn.buttonNext}
            styles={{
              root: {
                border: "1px solid #10D1FC",
                background: "#10D1FC",
                color: "#fff"
              }
            }}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Modals */}
      <AddEditUnitModal
        opened={addModalOpened || editModalOpened}
        onClose={() => {
          setAddModalOpened(false);
          setEditModalOpened(false);
          setSelectedUnit(null);
        }}
        onSave={handleSaveUnit}
        unit={selectedUnit}
        buildingId={selectedBuildingId}
        propertyId={propertyId}
        isEdit={editModalOpened}
        disabled={createUnits.isPending || updateUnit.isPending}
        building={buildings.find(b => b.id === selectedBuildingId)}
        projectOwner={user?.role === 'superadmin' && userId ? userProfile : (project?.owner || project?.user)}
      />

      <DuplicateUnitModal
        opened={duplicateModalOpened}
        onClose={() => {
          setDuplicateModalOpened(false);
          setSelectedUnit(null);
        }}
        onDuplicate={handleDuplicate}
        unit={selectedUnit}
        disabled={createUnits.isPending}
      />

      {/* Business Card Preview Modal */}
      <Modal
        opened={businessCardModalOpened}
        onClose={() => {
          setBusinessCardModalOpened(false);
          setSelectedContactUnit(null);
        }}
        size="md"
        centered
        withCloseButton={false}
        closeOnClickOutside={true}
        styles={{
          content: {
            background: '#F7FAFC',
            padding: '14px',
          },
          header: {
            display: 'none',
          },
          body: {
            padding: 0,
          },
        }}
      >
        {selectedContactUnit && (
          <div className="space-y-6">
            {/* Business Card Preview Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[16px] font-bold text-[#1E293B]">Business Card Preview:</h3>
                {/* <button
                  onClick={() => {
                    setBusinessCardModalOpened(false);
                    handleEditUnit(selectedContactUnit);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#10D1FC] text-white rounded-full text-sm font-medium hover:bg-[#0EBDE5]  transition-colors"
                >
                  <IconPencil size={16} />
                  <span>Edit</span>
                </button> */}
              </div>

              {/* Business Card */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-sm">
                <div className="flex items-start gap-4">
                  {/* Profile Picture */}
                  <div className="relative flex-shrink-0">
                    <img
                      src={
                        selectedContactUnit.contactAvatar ||
                        (user?.role === 'superadmin' && userId && userProfile ? (userProfile.profileImage || userProfile.avatar) : null) ||
                        (user?.role === 'superadmin' && project?.owner ? (project.owner.profileImage || project.owner.avatar) : null) ||
                        (user?.role === 'superadmin' && project?.user ? (project.user.profileImage || project.user.avatar) : null) ||
                        user?.profileImage ||
                        "https://api.dicebear.com/7.x/avataaars/svg?seed=David"
                      }
                      alt={selectedContactUnit.contactName ||
                        (user?.role === 'superadmin' && userId && userProfile ? (userProfile.name || userProfile.fullName || userProfile.username) : null) ||
                        (user?.role === 'superadmin' && project?.owner ? (project.owner.name || project.owner.fullName || project.owner.username) : null) ||
                        (user?.role === 'superadmin' && project?.user ? (project.user.name || project.user.fullName || project.user.username) : null) ||
                        user?.name || user?.fullName || "Contact"}
                      className="w-20 h-20 rounded-full object-cover"
                      onError={(e) => {
                        if (e.target.src !== "https://api.dicebear.com/7.x/avataaars/svg?seed=David") {
                          e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=David";
                        }
                      }}
                    />
                    {(selectedContactUnit.contactVerified ||
                      (user?.role === 'superadmin' && userId && userProfile && userProfile.verified) ||
                      (user?.role === 'superadmin' && project?.owner && project.owner.verified) ||
                      (user?.role === 'superadmin' && project?.user && project.user.verified)) && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                          <img src="/icons/verify.svg" alt="verified" className="w-3 h-3" />
                        </div>
                      )}
                  </div>

                  {/* Contact Information */}
                  <div className="flex-1">
                    <h4 className="text-[18px] font-bold text-[#1E293B] mb-1">
                      {selectedContactUnit.contactName ||
                        (user?.role === 'superadmin' && userId && userProfile ? (userProfile.name || userProfile.fullName || userProfile.username) : null) ||
                        (user?.role === 'superadmin' && project?.owner ? (project.owner.fullName || project.owner.username) : null) ||
                        (user?.role === 'superadmin' && project?.user ? (project.user.fullName || project.user.username) : null) ||
                        user?.name || user?.fullName || 'David Sons'}
                    </h4>
                    <p className="text-[14px] text-[#10D1FC] font-medium mb-2">
                      {(() => {
                        // Helper function to format role
                        const formatRole = (role) => {
                          if (!role) return 'Business Owner';
                          const roleMap = {
                            'agent': 'Agent',
                            'developer': 'Developer',
                            'private-owner': 'Private Owner',
                            'owner': 'Owner',
                            'individual-agent': 'Agent',
                            'agency': 'Agency',
                            'marketing-agency': 'Marketing Agency',
                          };
                          return roleMap[role.toLowerCase()] || role.charAt(0).toUpperCase() + role.slice(1).replace(/-/g, ' ');
                        };

                        if (selectedContactUnit.contactRole) return selectedContactUnit.contactRole;
                        // Use fetched userProfile if super admin and userId exists
                        if (user?.role === 'superadmin' && userId && userProfile) {
                          const profileRole = userProfile.role || userProfile.userRole || userProfile.accountType;
                          return formatRole(profileRole);
                        }
                        if (user?.role === 'superadmin' && project?.owner) {
                          const ownerRole = project.owner.role || project.owner.userRole || project.owner.accountType;
                          return formatRole(ownerRole);
                        }
                        if (user?.role === 'superadmin' && project?.user) {
                          const userRole = project.user.role || project.user.userRole || project.user.accountType;
                          return formatRole(userRole);
                        }
                        return formatRole(user?.role);
                      })()}
                    </p>
                    <p className="text-[14px] text-[#475569] font-medium mb-3">
                      Skyline Real Estate
                    </p>

                    <div className="flex items-center gap-2 mb-2">
                      <PiPhoneThin className="w-4 h-4 text-[#475569]" />
                      <a
                        href={`tel:${getContactPhone()}`}
                        className="text-[14px] text-[#475569] hover:text-[#10D1FC] hover:underline transition-colors"
                      >
                        {getContactPhone()}
                      </a>
                    </div>

                    {/* Add Email Display */}
                    <div className="flex items-center gap-2 mb-2">
                      <MdOutlineMail className="w-4 h-4 text-[#475569]" />
                      <a
                        href={`mailto:${getContactEmail()}`}
                        className="text-[14px] text-[#475569] hover:text-[#10D1FC] hover:underline transition-colors"
                      >
                        {getContactEmail()}
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <MdOutlineCalendarToday className="w-4 h-4 text-[#475569]" />
                      <span className="text-[14px] text-[#475569]">
                        Available for inquiries
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1E293B] mb-4">Quick Contact</h3>
                  <div className="flex items-center justify-center gap-4">
                    {/* Phone */}
                    <a
                      href={`tel:${getContactPhone()}`}
                      className="w-12 h-12 bg-[#E9FFE9] rounded-full flex items-center justify-center hover:bg-[#D9FFD9] transition-colors"
                      title={`Call ${getContactPhone()}`}
                    >
                      <PiPhoneThin className="w-5 h-5 text-[#16A34A]" />
                    </a>

                    {/* Email */}
                    <a
                      href={`mailto:${getContactEmail()}`}
                      className="w-12 h-12 bg-[#E6F8FF] rounded-full flex items-center justify-center hover:bg-[#D9F3FF] transition-colors"
                      title={`Email ${getContactEmail()}`}
                    >
                      <MdOutlineMail className="w-5 h-5 text-[#00AEEB]" />
                    </a>

                    {/* WhatsApp */}
                    <a
                      href={`https://wa.me/${formatPhoneForWhatsApp(getContactWhatsApp())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-12 h-12 bg-[#E9FFE9] rounded-full flex items-center justify-center hover:bg-[#D9FFD9] transition-colors"
                      title={`WhatsApp ${getContactWhatsApp()}`}
                    >
                      <BsWhatsapp className="w-5 h-5 text-[#16A34A]" />
                    </a>
                  </div>
                </div>
              </div>

            </div>

            {/* Quick Contact Section */}

          </div>
        )}
      </Modal>
    </div>
  );
};

export default UnitsStep;