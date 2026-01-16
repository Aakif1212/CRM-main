import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Select,
  Popover,
  RangeSlider,
  NumberInput,
  Checkbox,
} from "@mantine/core";
import { IoSearch, IoChevronDown, IoChevronUp } from "react-icons/io5";
import { TbAdjustmentsHorizontal } from "react-icons/tb";
import classes from "../../styles/Demo.module.css";
import { DollarSign } from "lucide-react";
import ViewToggle from "./ViewToggle";

const PropertiesFilterBar = ({
  role = "superadmin",
  searchValue,
  onSearchChange,
  sortBy,
  onSortChange,
  statusFilter,
  onStatusChange,
  propertyFilter,
  onPropertyChange,
  unitTypeFilter,
  onUnitTypeChange,
  stayTypeFilter,
  onStayTypeChange,
  currentView,
  onViewChange,
  activeTab,
  onTabChange,
  tabCounts,
  priceRangeFilter,
  onPriceRangeChange,
  amenitiesFilter,
  onAmenitiesChange,
  projectPresentation,
  onProjectPresentationChange,
  airDirectionFilter,
  onAirDirectionChange,
  roleFilter,
  onRoleChange,
  listings = [],
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showRefineFilters, setShowRefineFilters] = useState(false);
  const [priceRangePopoverOpened, setPriceRangePopoverOpened] = useState(false);
  const [amenitiesPopoverOpened, setAmenitiesPopoverOpened] = useState(false);
  const updateTimeoutRef = useRef(null);
  const previousPriceRangeRef = useRef(null);

  // Local state for search input to allow smooth typing
  const [localSearchValue, setLocalSearchValue] = useState(searchValue);
  const searchDebounceRef = useRef(null);

  // Sync local search value with prop when it changes externally (e.g., from URL)
  useEffect(() => {
    setLocalSearchValue(searchValue);
  }, [searchValue]);

  // Handle amenities filter - convert string to array if needed and use local state
  const getInitialAmenities = () => {
    if (Array.isArray(amenitiesFilter)) {
      return amenitiesFilter;
    }
    if (amenitiesFilter && amenitiesFilter !== "all") {
      // Handle comma-separated string from URL (e.g., "parking,elevator")
      if (
        typeof amenitiesFilter === "string" &&
        amenitiesFilter.includes(",")
      ) {
        return amenitiesFilter
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean);
      }
      return [amenitiesFilter];
    }
    return [];
  };

  const [selectedAmenities, setSelectedAmenities] =
    useState(getInitialAmenities);
  const isUserInteractingRef = useRef(false);
  const lastPropValueRef = useRef(amenitiesFilter);

  // Sync local state with prop when it changes externally (only when not user-initiated)
  useEffect(() => {
    // Don't sync if user is currently interacting (clicking checkboxes)
    if (isUserInteractingRef.current) {
      lastPropValueRef.current = amenitiesFilter;
      return;
    }

    // Only sync if the prop actually changed (not just a re-render with same value)
    const propChanged =
      JSON.stringify(lastPropValueRef.current) !==
      JSON.stringify(amenitiesFilter);
    if (!propChanged) {
      return;
    }

    lastPropValueRef.current = amenitiesFilter;
    const newAmenities = getInitialAmenities();
    setSelectedAmenities((prev) => {
      const prevStr = JSON.stringify([...prev].sort());
      const newStr = JSON.stringify([...newAmenities].sort());
      // Only update if the prop actually changed (not just a re-render)
      if (prevStr !== newStr) {
        return newAmenities;
      }
      return prev;
    });
  }, [amenitiesFilter]);

  // Helper function to extract price from a listing
  const extractPrice = (listing) => {
    if (!listing) return null;

    // For units, use unit price
    if (listing.unit && listing.unit.unitPrice) {
      const priceStr = listing.unit.unitPrice.toString().trim();
      const priceMatch = priceStr.match(/(\d+(?:\.\d+)?)/);
      if (priceMatch) {
        const priceValue = parseFloat(priceMatch[1]);
        if (!isNaN(priceValue) && priceValue > 0) {
          return priceValue;
        }
      }
    }

    // For projects, calculate lowest unit price
    const isProject = listing.developer || listing.listingType === "project";
    if (
      isProject &&
      listing.units &&
      Array.isArray(listing.units) &&
      listing.units.length > 0
    ) {
      const prices = listing.units
        .map((unit) => {
          if (unit && unit.unitPrice) {
            const priceStr = unit.unitPrice.toString().trim();
            const priceMatch = priceStr.match(/(\d+(?:\.\d+)?)/);
            if (priceMatch) {
              const priceValue = parseFloat(priceMatch[1]);
              if (!isNaN(priceValue) && priceValue > 0) {
                return priceValue;
              }
            }
          }
          return null;
        })
        .filter((p) => p !== null && p > 0);

      if (prices.length > 0) {
        return Math.min(...prices);
      }
    }

    // For regular listings, use listing price
    if (listing.price) {
      const priceValue =
        typeof listing.price === "number"
          ? listing.price
          : parseFloat(listing.price.toString().replace(/[^0-9.]/g, ""));
      if (!isNaN(priceValue) && priceValue > 0) {
        return priceValue;
      }
    }

    return null;
  };

  // Extract all prices from listings
  const allPrices = useMemo(() => {
    return listings
      .map(extractPrice)
      .filter((price) => price !== null && price > 0);
  }, [listings]);

  // Fixed price range
  const FIXED_MIN_PRICE = 1; // Set to 1 by default so filter triggers when only max changes
  const FIXED_MAX_PRICE = 100000000;
  const minPrice = FIXED_MIN_PRICE;
  const maxPrice = FIXED_MAX_PRICE;

  // Initialize local price range - use prop if available, otherwise use fixed min/max
  const [localPriceRange, setLocalPriceRange] = useState(() => {
    if (
      priceRangeFilter &&
      Array.isArray(priceRangeFilter) &&
      priceRangeFilter.length === 2
    ) {
      return priceRangeFilter;
    }
    return [minPrice, maxPrice];
  });

  // Sync local state with prop when it changes externally
  useEffect(() => {
    if (
      priceRangeFilter &&
      Array.isArray(priceRangeFilter) &&
      priceRangeFilter.length === 2
    ) {
      // Convert to numbers in case they come as strings from URL
      const newRange = [
        Number(priceRangeFilter[0]),
        Number(priceRangeFilter[1]),
      ];

      // Validate that both values are valid numbers
      if (!isNaN(newRange[0]) && !isNaN(newRange[1])) {
        const clampedRange = [
          Math.max(minPrice, Math.min(newRange[0], maxPrice)),
          Math.min(maxPrice, Math.max(newRange[1], minPrice)),
        ];

        // Only update if the range actually changed (prevents unnecessary re-renders)
        setLocalPriceRange((prev) => {
          if (prev[0] === clampedRange[0] && prev[1] === clampedRange[1]) {
            return prev; // No change, return previous to avoid re-render
          }
          return clampedRange;
        });
      }
    } else if (!priceRangeFilter || priceRangeFilter === null) {
      // Only reset to default if not already at default
      setLocalPriceRange((prev) => {
        if (prev[0] === minPrice && prev[1] === maxPrice) {
          return prev; // Already at default
        }
        return [minPrice, maxPrice];
      });
    }
  }, [priceRangeFilter, minPrice, maxPrice]);

  // Helper function to normalize price range - return null only if both values are at default
  const normalizePriceRange = (range) => {
    if (!range || !Array.isArray(range) || range.length !== 2) {
      return null;
    }
    // If both values are at default (1 to 100000000), return null to exclude from URL/API
    // If only one value is set, still return the range to apply the filter
    if (range[0] === FIXED_MIN_PRICE && range[1] === FIXED_MAX_PRICE) {
      return null;
    }
    return range;
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  // Remove or comment out this useEffect (around line 90-95):
  // useEffect(() => {
  //     // Reset refine filters when switching to map view
  //     if (currentView === 'map' && showRefineFilters) {
  //         setShowRefineFilters(false);
  //     }
  // }, [currentView]);

  const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "price_high", label: "Price High to Low" },
    { value: "price_low", label: "Price Low to High" },
    { value: "name_a-z", label: "Name A-Z" },
    { value: "name_z-a", label: "Name Z-A" },
  ];

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "published", label: "Published" },

    { value: "in_review", label: "In Review" },
  ];

  const propertyOptions = [
    { value: "all", label: "All Properties" },
    { value: "apartment", label: "Apartment" },
    { value: "house", label: "House" },
    { value: "room", label: "Room" },
    { value: "studio", label: "Studio" },
    { value: "villa", label: "Villa" },
    { value: "townhouse", label: "Townhouse" },
    { value: "penthouse", label: "Penthouse" },
    { value: "building", label: "Building" },
  ];

  const unitTypeOptions = [
    { value: "all", label: "All Unit Types" },
    { value: "Residential", label: "Residential" },
    { value: "Commercial", label: "Commercial" },
    { value: "Office", label: "Office" },
    { value: "Retail", label: "Retail" },
  ];

  // Determine if we should show unit type filter
  // Show when presentAs=unit (individual units) for "projects" and "all" tabs
  // Never show on "listings" tab (listings use property type, not unit type)
  const showUnitTypeFilter = projectPresentation === "individual" && activeTab !== "listings";

  // Determine if we should show property type filter
  // Show on "all" tab always (even when showing individual units)
  // Show on "listings" tab (listings use property type)
  // Never show on "projects" tab (only unit types allowed there)
  const showPropertyTypeFilter = activeTab === "all" || activeTab === "listings";

  // Determine if we should show stay type filter
  // Show on "listings" tab (listings have stay types: for-sale, for-rent, short_term)
  // Show on "all" tab (can include listings)
  // Never show on "projects" tab (projects don't have stay types)
  const showStayTypeFilter = activeTab === "all" || activeTab === "listings";

  const stayTypeOptions = [
    { value: "all", label: "All Stay Types" },
    { value: "short_term", label: "Short Term" },
    { value: "for-sale", label: "For Sale" },
    { value: "for-rent", label: "For Rent" },
  ];

  const roleOptions = [
    { value: "all", label: "All Roles" },

    { value: "agent", label: "Agent" },
    { value: "marketer", label: "Marketer" },
    { value: "developer", label: "Developer" },
    { value: "private-owner", label: "Private Owner" },
  ];

  // const amenitiesOptions = [
  //     { value: 'all', label: 'All' },
  //     // Security & Safety
  //     { value: 'shelter', label: 'Shelter', group: 'Security & Safety' },
  //     { value: '24/7_security_guard', label: '24/7 Security Guard', group: 'Security & Safety' },
  //     { value: 'security_system_cctv', label: 'Security System / CCTV', group: 'Security & Safety' },
  //     { value: 'fire_alarm', label: 'Fire Alarm', group: 'Security & Safety' },
  //     { value: 'keycard_entry', label: 'Keycard Entry', group: 'Security & Safety' },
  //     // Lifestyle
  //     { value: 'swimming_pool', label: 'Swimming Pool', group: 'Lifestyle' },
  //     { value: 'gym_fitness', label: 'Gym / Fitness', group: 'Lifestyle' },
  //     { value: 'hot_tub_jacuzzi', label: 'Hot Tub / Jacuzzi', group: 'Lifestyle' },
  //     { value: 'kids_area', label: 'Kids Area', group: 'Lifestyle' },
  //     { value: 'sports_court', label: 'Sports Court', group: 'Lifestyle' },
  //     // Parking & Transport
  //     { value: 'underground_parking', label: 'Underground Parking', group: 'Parking & Transport' },
  //     { value: 'guest_parking', label: 'Guest Parking', group: 'Parking & Transport' },
  //     { value: 'bicycle_storage', label: 'Bicycle Storage', group: 'Parking & Transport' },
  //     { value: 'ev_charging_point', label: 'EV Charging Point', group: 'Parking & Transport' },
  //     // Common Areas & Services
  //     { value: 'lobby_reception_area', label: 'Lobby / Reception Area', group: 'Common Areas & Services' },
  //     { value: 'elevator', label: 'Elevator', group: 'Common Areas & Services' },
  //     { value: 'barbecue_area', label: 'Barbecue Area', group: 'Common Areas & Services' },
  //     { value: 'shared_lounge', label: 'Shared Lounge', group: 'Common Areas & Services' },
  //     { value: 'laundry_room', label: 'Laundry Room', group: 'Common Areas & Services' },
  //     // Accessibility & Comfort
  //     { value: 'wheelchair_accessible', label: 'Wheelchair Accessible', group: 'Accessibility & Comfort' },
  //     { value: 'air_conditioning', label: 'Air Conditioning', group: 'Accessibility & Comfort' },
  //     { value: 'high_speed_internet', label: 'High Speed Internet', group: 'Accessibility & Comfort' },
  //     { value: 'recycling_area', label: 'Recycling Area', group: 'Accessibility & Comfort' },
  //     { value: 'storage_units_lockers', label: 'Storage Units / Lockers', group: 'Accessibility & Comfort' }
  // ];

  // Simple flat list of amenities for MultiSelect
  const amenitiesOptions = [
    { value: "Shelter", label: "Shelter" },
    { value: "24/7 Security Guard", label: "24/7 Security Guard" },
    { value: "Security System / CCTV", label: "Security System / CCTV" },
    { value: "Keycard Entry", label: "Keycard Entry" },
    { value: "Fire Alarm", label: "Fire Alarm" },
    { value: "Swimming Pool", label: "Swimming Pool" },
    { value: "Gym / Fitness", label: "Gym / Fitness" },
    { value: "Hot Tub / Jacuzzi", label: "Hot Tub / Jacuzzi" },
    { value: "Sports Court", label: "Sports Court" },
    { value: "Kids Area", label: "Kids Area" },
    { value: "Underground Parking", label: "Underground Parking" },
    { value: "Guest Parking", label: "Guest Parking" },
    { value: "EV Charging Point", label: "EV Charging Point" },
    { value: "Bicycle Storage", label: "Bicycle Storage" },
    { value: "Lobby / Reception Area", label: "Lobby / Reception Area" },
    { value: "Shared Lounge", label: "Shared Lounge" },
    { value: "Laundry Room", label: "Laundry Room" },
    { value: "Elevator", label: "Elevator" },
    { value: "Barbecue Area", label: "Barbecue Area" },
    { value: "Air Conditioning", label: "Air Conditioning" },
    { value: "Wheelchair Accessible", label: "Wheelchair Accessible" },
    { value: "Recycling Area", label: "Recycling Area" },
    { value: "Storage Units / Lockers", label: "Storage Units / Lockers" },
    { value: "High Speed Internet", label: "High Speed Internet" },
  ];

  const airDirectionOptions =
    role === "developer"
      ? [
        { value: "any", label: "Any" },
        { value: "north", label: "North" },
        { value: "south", label: "South" },
        { value: "east", label: "East" },
        { value: "west", label: "West" },
      ]
      : [
        { value: "any", label: "Any" },
        { value: "north", label: "North" },
        { value: "south", label: "South" },
        { value: "east", label: "East" },
        { value: "west", label: "West" },
      ];

  const currentPriceRange = localPriceRange;

  // Bar heights for histogram visualization - bigger bars
  const BAR_HEIGHTS = [
    "h-[16px]",
    "h-[24px]",
    "h-[32px]",
    "h-[20px]",
    "h-[28px]",
    "h-[38px]",
    "h-[44px]",
    "h-[32px]",
    "h-[24px]",
    "h-[30px]",
    "h-[38px]",
    "h-[44px]",
    "h-[50px]",
    "h-[38px]",
    "h-[32px]",
    "h-[28px]",
    "h-[24px]",
    "h-[20px]",
    "h-[16px]",
    "h-[14px]",
  ];
  const barCount = BAR_HEIGHTS.length;

  // Calculate histogram distribution from actual prices
  const priceDistribution = useMemo(() => {
    if (allPrices.length === 0 || maxPrice <= minPrice) {
      // Return empty distribution if no prices or invalid range
      return new Array(barCount).fill(0);
    }

    // Create bins for histogram
    const bins = new Array(barCount).fill(0);
    const priceRange = maxPrice - minPrice;
    const binSize = priceRange / barCount;

    allPrices.forEach((price) => {
      // Find which bin this price belongs to
      let binIndex = Math.floor((price - minPrice) / binSize);

      // Handle edge case where price equals maxPrice
      if (binIndex >= barCount) {
        binIndex = barCount - 1;
      }

      if (binIndex >= 0 && binIndex < barCount) {
        bins[binIndex]++;
      }
    });

    return bins;
  }, [allPrices, minPrice, maxPrice, barCount]);

  // Find max count for normalization
  const maxCount = useMemo(() => {
    return priceDistribution.length > 0 ? Math.max(...priceDistribution) : 1;
  }, [priceDistribution]);

  // Memoize histogram bars to prevent flickering during slider movement
  const histogramBars = useMemo(() => {
    if (maxPrice <= minPrice) {
      // Return empty bars if invalid range
      return BAR_HEIGHTS.map((heightClass, i) => ({
        key: i,
        className: `w-[14px] rounded-sm bg-[#CFF5FC]`,
        style: { height: "14px", minHeight: "14px" },
      }));
    }

    const priceRange = maxPrice - minPrice;
    const binSize = priceRange / barCount;

    return BAR_HEIGHTS.map((heightClass, i) => {
      const binStart = minPrice + i * binSize;
      const binEnd = minPrice + (i + 1) * binSize;
      const rangeMin = currentPriceRange[0] ?? minPrice;
      const rangeMax = currentPriceRange[1] ?? maxPrice;

      // Check if bin overlaps with selected range
      const isActive = !(binEnd < rangeMin || binStart > rangeMax);

      // Calculate bar height based on actual price distribution
      const count = priceDistribution[i] || 0;
      const normalizedHeight = maxCount > 0 ? count / maxCount : 0;
      // Calculate dynamic height: minimum 14px, maximum 50px based on distribution
      const dynamicHeight =
        normalizedHeight > 0
          ? Math.max(14, Math.floor(14 + 36 * normalizedHeight))
          : 14;

      const className = `w-[14px] rounded-sm transition-all duration-200 ease-in-out ${isActive ? "bg-[#00C8FF]" : "bg-[#CFF5FC]"
        }`;
      return {
        key: i,
        className,
        style: {
          height: `${dynamicHeight}px`,
          minHeight: "14px",
          transition:
            "height 0.2s ease-in-out, background-color 0.2s ease-in-out",
        },
      };
    });
  }, [
    currentPriceRange,
    barCount,
    maxPrice,
    minPrice,
    priceDistribution,
    maxCount,
    BAR_HEIGHTS,
  ]);

  // Role-based tabs
  const tabs =
    role === "developer" || role === "owner"
      ? [
        { key: "all", label: "All", count: tabCounts?.all || 0 },
        { key: "drafts", label: "Drafts", count: tabCounts?.drafts || 0 },
      ]
      : [
        { key: "all", label: "All", count: tabCounts?.all || 0 },
        {
          key: "listings",
          label: "Listings",
          count: tabCounts?.listings || 0,
        },
        {
          key: "projects",
          label: "Projects",
          count: tabCounts?.projects || 0,
        },
        { key: "drafts", label: "Drafts", count: tabCounts?.drafts || 0 },
      ];

  // Hide search and filters when in draft tab
  const isDraftTab = activeTab === "drafts";

  // Handle search input change with debouncing
  const handleSearchChange = (value) => {
    // Update local state immediately for smooth typing
    setLocalSearchValue(value);

    // Clear any pending debounced update
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    // Debounce the parent update (300ms delay)
    searchDebounceRef.current = setTimeout(() => {
      if (onSearchChange) {
        onSearchChange(value);
      }
    }, 300);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  return (
    <div className="">
      <div className="bg-white shadow-xs p-2 rounded-lg mx-5 border border-[#F1F5F9]">
        {/* Top Section - Tabs and Presentation Mode */}
        <div className="flex items-center justify-between mb-4">
          {/* Left - Tabs */}
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`relative px-4 py-2 rounded-lg transition-all`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold leading-5 text-[15px] rounded-lg transition-all ${activeTab === tab.key
                      ? "text-[#10D1FC]"
                      : "text-[#475569]"
                      }`}
                  >
                    {tab.label}
                  </span>
                  <span
                    className={`text-[10px] flex font-semibold items-center justify-center w-6 h-6 rounded-full ${activeTab === tab.key
                      ? "bg-[#10D1FC] text-white"
                      : "bg-[#F8FAFC] text-[#475569]"
                      }`}
                  >
                    {tab.count || 0}
                  </span>
                </div>
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10D1FC]" />
                )}
              </button>
            ))}
          </div>

          {/* Right - Project Presentation Options - Show for developer, or for agent/superadmin on projects/all tabs (not on drafts/listings) */}
          {((role === "developer" || role === "marketer") &&
            activeTab !== "drafts" &&
            activeTab !== "listings") ||
            ((role === "agent" || role === "superadmin") &&
              (activeTab === "projects" || activeTab === "all")) ? (
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-[#94A3B8] font-semibold">
                Project presentation:
              </span>
              <div className="flex items-center gap-2 bg-[#F1F5F9] rounded-lg p-1">
                <button
                  onClick={() => onProjectPresentationChange?.("whole")}
                  className={`px-3 py-1 rounded-lg transition-all flex items-center justify-center ${projectPresentation === "whole" ? "bg-white shadow-sm" : ""
                    }`}
                >
                  <span className="text-[11px] leading-4 font-medium text-[#334155]">
                    As a Whole
                  </span>
                </button>
                <button
                  onClick={() => onProjectPresentationChange?.("individual")}
                  className={`px-3 py-1 rounded-lg transition-all flex items-center justify-center ${projectPresentation === "individual"
                    ? "bg-white shadow-sm"
                    : ""
                    }`}
                >
                  <span className="text-[11px] leading-4 font-medium text-[#334155]">
                    Units Individually
                  </span>
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Bottom Section - Search and Filters - Hide in draft tab */}
        {!isDraftTab && (
          <>
            <div className="flex items-center gap-4 w-full">
              {/* Left side: Search and Filters (scrollable) */}
              <div className="flex items-center gap-4 flex-1 min-w-0 overflow-hidden">
                {/* Search Input */}
                <div
                  className={`border h-[35px] ${isFocused
                    ? "border-[#10D1FC] shadow-[0_0_2px_4px_#CCFAFF]"
                    : "border-[#CBD5E1] hover:border-[#94A3B8]"
                    } bg-white flex-shrink-0 min-w-[200px] sm:min-w-[300px] flex items-center px-2 py-1.5 rounded-full transition-all duration-200`}
                >
                  <div className="text-white size-6 cursor-pointer bg-[#10D1FC] p-2 rounded-full flex items-center justify-center flex-shrink-0">
                    <IoSearch size={16} />
                  </div>
                  <input
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    type="text"
                    value={localSearchValue}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search listings..."
                    className="flex-1 w-full min-w-0 text-sm outline-none bg-transparent placeholder:text-gray-400 placeholder:text-[14px] px-3"
                  />
                </div>

                {/* Divider */}
                <div className="hidden lg:block h-6 w-px bg-[#CBD5E1] flex-shrink-0"></div>

                {/* Filter Selects */}
                <div
                  className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto scroll-hidden-container"
                  style={{
                    scrollbarWidth: 'none', /* Firefox */
                    msOverflowStyle: 'none', /* IE and Edge */
                  }}
                >
                  {/* Role Filter - Only for superadmin */}
                  {role === "superadmin" && (
                    <div className="relative inline-flex items-center justify-center">
                      <Select
                        data={roleOptions}
                        value={roleFilter || "all"}
                        onChange={onRoleChange}
                        placeholder=""
                        rightSection={
                          <IoChevronDown size={14} className="text-gray-400" />
                        }
                        styles={{
                          root: {
                            width: "fit-content",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          },
                          input: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "123px",
                            padding: "6px 28px",
                            fontSize: "11px",
                            color: "#475569",
                            backgroundColor: "white",
                            height: "32px",
                            paddingLeft: "39px",
                            paddingRight: "39px",
                            "&:hover": {
                              borderColor: "#94A3B8",
                            },
                            "&:focus": {
                              borderColor: "#CBD5E1",
                              boxShadow: "none",
                            },
                          },
                          rightSection: {
                            width: "14px",
                            pointerEvents: "none",
                          },
                          dropdown: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "8px",
                          },
                          item: {
                            fontSize: "13px",
                            padding: "6px 10px",
                            "&[data-selected]": {
                              backgroundColor: "#EFF6FF",
                              color: "#1D4ED8",
                            },
                          },
                        }}
                      />

                      <span className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                        Role:
                      </span>
                    </div>
                  )}


                  {/* Unit Type Filter - Show when displaying individual units */}
                  {showUnitTypeFilter && (
                    <div className="relative inline-flex items-center justify-center">
                      <Select
                        data={unitTypeOptions}
                        value={unitTypeFilter || "all"}
                        onChange={onUnitTypeChange}
                        classNames={classes}
                        placeholder=""
                        rightSection={
                          <IoChevronDown size={14} className="text-gray-400" />
                        }
                        styles={{
                          root: {
                            width: "fit-content",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          },
                          input: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "123px",
                            padding: "6px 28px",
                            fontSize: "11px",
                            color: "#475569",
                            backgroundColor: "white",
                            height: "32px",
                            paddingLeft: "39px",
                            paddingRight: "39px",
                            "&:hover": {
                              borderColor: "#94A3B8",
                            },
                            "&:focus": {
                              borderColor: "#CBD5E1",
                              boxShadow: "none",
                            },
                            "&:focus-within": {
                              boxShadow: "none",
                            },
                          },
                          rightSection: {
                            width: "14px",
                            pointerEvents: "none",
                          },
                          dropdown: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                          },
                          item: {
                            fontSize: "13px",
                            padding: "6px 10px",
                            "&[data-selected]": {
                              backgroundColor: "#EFF6FF",
                              color: "#1D4ED8",
                            },
                            "&[data-hovered]": {
                              backgroundColor: "#F8FAFC",
                            },
                          },
                        }}
                      />

                      <span className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                        Unit Type:
                      </span>
                    </div>
                  )}


                  {/* Property Type Filter - Show for listings, not for projects tab */}
                  {showPropertyTypeFilter && (
                    <div className="relative inline-block">
                      <Select
                        data={propertyOptions}
                        value={propertyFilter || "all"}
                        onChange={onPropertyChange}
                        classNames={classes}
                        placeholder=""
                        rightSection={
                          <IoChevronDown size={14} className="text-gray-400" />
                        }
                        styles={{
                          root: {
                            width: "fit-content",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            "&:focus-within": {
                              outline: "none",
                              boxShadow: "none",
                            },
                          },
                          input: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "123px",

                            /* ⬅️ Reserve space for the absolute span (LTR + RTL safe) */
                            paddingLeft: "57px",
                            paddingRight: "25px",

                            fontSize: "11px",
                            color: "#475569",
                            backgroundColor: "white",
                            height: "32px",
                            textAlign: "center",

                            "&:hover": {
                              borderColor: "#94A3B8",
                            },
                            "&:focus": {
                              borderColor: "#CBD5E1",
                              boxShadow: "none",
                              outline: "none",
                            },

                          },
                          rightSection: {
                            width: "14px",
                            pointerEvents: "none",
                          },
                          wrapper: {
                            width: "fit-content",
                          },
                          dropdown: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                          },
                          item: {
                            fontSize: "13px",
                            padding: "6px 10px",
                            "&[data-selected]": {
                              backgroundColor: "#EFF6FF",
                              color: "#1D4ED8",
                            },
                            "&[data-hovered]": {
                              backgroundColor: "#F8FAFC",
                            },
                          },
                        }}
                      />

                      {/* ⛔ span left EXACTLY the same */}
                      <span className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                        Property Type:
                      </span>
                    </div>
                  )}


                  <div className="relative inline-flex items-center">
                    <Select
                      data={statusOptions}
                      value={statusFilter || "all"}
                      onChange={onStatusChange}
                      placeholder=""
                      rightSection={
                        <IoChevronDown size={14} className="text-gray-400" />
                      }
                      styles={{
                        root: {
                          width: "fit-content",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        },
                        input: {
                          border: "1px solid #CBD5E1",
                          borderRadius: "123px",
                          paddingLeft: "46px",
                          paddingRight: "43px",
                          fontSize: "11px",
                          color: "#475569",
                          backgroundColor: "white",
                          width: "fit-content",
                          minWidth: "unset",
                          height: "32px",
                          display: "flex",
                          "&:hover": {
                            borderColor: "#94A3B8",
                          },
                          "&:focus": {
                            borderColor: "#CBD5E1",
                            boxShadow: "none",
                            outline: "none",
                          },
                        },
                        rightSection: {
                          width: "14px",
                          paddingRight: "2px",
                          display: "flex",
                          alignItems: "center", // 🔹 vertically center the chevron
                        },
                        wrapper: {
                          width: "fit-content",
                        },
                        dropdown: {
                          border: "1px solid #CBD5E1",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                        },
                        item: {
                          fontSize: "13px",
                          padding: "6px 10px",
                          "&[data-selected]": {
                            backgroundColor: "#EFF6FF",
                            color: "#1D4ED8",
                          },
                          "&[data-hovered]": {
                            backgroundColor: "#F8FAFC",
                          },
                        },
                      }}
                    />

                    {/* ⛔ span stays EXACTLY the same */}
                    <span className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                      Status:
                    </span>
                  </div>


                  {showStayTypeFilter && (
                    <div className="relative inline-block">
                      <Select
                        data={stayTypeOptions}
                        value={stayTypeFilter || "all"}
                        onChange={onStayTypeChange}
                        placeholder=""
                        rightSection={
                          <IoChevronDown size={14} className="text-gray-400" />
                        }
                        styles={{
                          root: {
                            width: "fit-content",
                            display: "inline-block",
                          },
                          wrapper: {
                            width: "fit-content",
                            paddingRight: "0 !important",
                          },
                          input: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "123px",

                            /* 🔥 RTL + LTR safe spacing for label */
                            paddingLeft: "62px",
                            paddingRight: "55px",

                            fontSize: "11px",
                            color: "#475569",
                            backgroundColor: "white",
                            width: "fit-content",
                            minWidth: "unset",
                            height: "32px",

                            "&:hover": {
                              borderColor: "#94A3B8",
                            },
                            "&:focus": {
                              borderColor: "#CBD5E1",
                              boxShadow: "none",
                              outline: "none",
                            },
                          },
                          rightSection: {
                            width: "14px",
                            paddingRight: "2px",
                          },
                          dropdown: {
                            border: "1px solid #CBD5E1",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                          },
                          item: {
                            fontSize: "13px",
                            padding: "6px 10px",
                            "&[data-selected]": {
                              backgroundColor: "#EFF6FF",
                              color: "#1D4ED8",
                            },
                            "&[data-hovered]": {
                              backgroundColor: "#F8FAFC",
                            },
                          },
                        }}
                      />

                      {/* ⛔ span unchanged */}
                      <span className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                        Stay type:
                      </span>
                    </div>
                  )}

                  {/* Air Direction Filter - For all roles */}
                </div>
              </div>

              {/* Refine Filters Button - Always visible on the right */}
              <button
                onClick={() => setShowRefineFilters(!showRefineFilters)}
                className={`flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full transition-colors flex-shrink-0 ${showRefineFilters
                  ? "bg-[#10D1FC] text-white border-[#10D1FC]"
                  : ""
                  }`}
              >
                <TbAdjustmentsHorizontal
                  size={18}
                  className={
                    showRefineFilters ? "text-white" : "text-[#475569]"
                  }
                />
                <span
                  className={`text-sm font-medium text-[12px] ${showRefineFilters ? "text-white" : "text-[#475569]"
                    }`}
                >
                  {showRefineFilters ? "Close " : "Refine "}
                </span>
                {showRefineFilters ? (
                  <IoChevronUp size={14} className="text-white" />
                ) : (
                  <IoChevronDown size={14} className="text-[#475569]" />
                )}
              </button>
            </div>

            {showRefineFilters && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-[#475569]">
                    Refine further:
                  </span>

                  {/* Price Range */}
                  <Popover
                    opened={priceRangePopoverOpened}
                    onChange={setPriceRangePopoverOpened}
                    position="bottom"
                    width={400}
                    withArrow
                  >
                    <Popover.Target>
                      <button
                        onClick={() =>
                          setPriceRangePopoverOpened(!priceRangePopoverOpened)
                        }
                        className="flex  gap-2 px-3 py-2 border  border-gray-300 rounded-full  min-w-[200px] max-w-[200px]  hover:border-[#94A3B8] transition-colors w-auto justify-between "
                      >
                        <span className="text-xs font-medium text-[#475569] whitespace-nowrap overflow-x-hidden">
                          Price Range:{" "}
                          {Number(currentPriceRange[0]) === minPrice &&
                            Number(currentPriceRange[1]) === maxPrice
                            ? "Any"
                            : `$${Number(
                              currentPriceRange[0]
                            ).toLocaleString()}-$${Number(
                              currentPriceRange[1]
                            ).toLocaleString()}`}
                        </span>
                        <IoChevronDown
                          size={16}
                          className="text-gray-400 flex-shrink-0"
                        />
                      </button>
                    </Popover.Target>
                    <Popover.Dropdown>
                      <div className="">
                        <p className="text-base font-bold text-[#1E293B] mb-3">
                          Price range
                        </p>

                        {/* Histogram Bars - Bigger */}
                        <div className="h-[56px] flex items-end gap-[2px] justify-center mb-3 w-full">
                          {histogramBars.map((bar) => (
                            <div
                              key={bar.key}
                              className={bar.className}
                              style={bar.style}
                            />
                          ))}
                        </div>

                        {/* Range Slider */}
                        <RangeSlider
                          value={currentPriceRange}
                          onChange={(value) => {
                            // Update local state immediately for smooth slider movement
                            const newRange = [
                              Math.max(
                                FIXED_MIN_PRICE,
                                Math.min(value[0], FIXED_MAX_PRICE)
                              ),
                              Math.min(
                                FIXED_MAX_PRICE,
                                Math.max(value[1], FIXED_MIN_PRICE)
                              ),
                            ];

                            setLocalPriceRange(newRange);

                            // DON'T call onPriceRangeChange here - wait for onChangeEnd
                          }}
                          onChangeEnd={(value) => {
                            // Clear any pending updates
                            if (updateTimeoutRef.current) {
                              clearTimeout(updateTimeoutRef.current);
                            }

                            const newRange = [
                              Math.max(
                                FIXED_MIN_PRICE,
                                Math.min(value[0], FIXED_MAX_PRICE)
                              ),
                              Math.min(
                                FIXED_MAX_PRICE,
                                Math.max(value[1], FIXED_MIN_PRICE)
                              ),
                            ];

                            setLocalPriceRange(newRange);

                            // NOW call the main filter update (this triggers actual filtering)
                            // Normalize to null if at default values to exclude from URL/API
                            if (onPriceRangeChange) {
                              onPriceRangeChange(normalizePriceRange(newRange));
                            }
                          }}
                          min={FIXED_MIN_PRICE}
                          max={FIXED_MAX_PRICE}
                          step={Math.max(
                            1,
                            Math.floor(
                              (FIXED_MAX_PRICE - FIXED_MIN_PRICE) / 1000
                            )
                          )}
                          styles={{
                            root: {
                              width: "100%",
                            },
                            track: {
                              backgroundColor: "#CFF5FC",
                              height: "5px",
                            },
                            bar: {
                              backgroundColor: "#00C8FF",
                              height: "5px",
                              transition: "all 0.2s ease-in-out",
                            },
                            thumb: {
                              width: "18px",
                              height: "18px",
                              borderColor: "#00C8FF",
                              backgroundColor: "#ffffff",
                              borderWidth: "2px",
                              boxShadow: "0 2px 6px rgba(0, 200, 255, 0.3)",
                              transition: "all 0.2s ease-in-out",
                            },
                          }}
                        />

                        {/* Price Input Fields */}
                        <div className="flex items-end gap-3">
                          <div className="flex-1">
                            <label className="text-sm font-medium text-gray-700 mb-2 block">
                              From
                            </label>
                            <div className="relative flex items-center border border-gray-300 rounded-full overflow-hidden">
                              <div className="flex items-center justify-center px-3 bg-gray-50 border-r border-gray-300">
                                <DollarSign className="w-4 h-4 text-gray-600" />
                              </div>
                              <NumberInput
                                value={currentPriceRange[0]}
                                maxlength={9}
                                onChange={(value) => {
                                  // Limit to 9 characters
                                  const valueStr = value?.toString() || '';
                                  let numValue;

                                  if (valueStr.length > 9) {
                                    // Truncate to 9 characters
                                    const truncatedStr = valueStr.slice(0, 9);
                                    numValue = Number(truncatedStr);
                                  } else {
                                    numValue = Number(value);
                                  }

                                  // Handle empty or invalid values
                                  if (
                                    isNaN(numValue) ||
                                    numValue === null ||
                                    numValue === undefined
                                  ) {
                                    return;
                                  }

                                  // If value exceeds 100000000, reset to 100000000 immediately
                                  if (numValue > FIXED_MAX_PRICE) {
                                    numValue = FIXED_MAX_PRICE;
                                    // Update the range immediately with the corrected value
                                    const correctedRange = [
                                      FIXED_MAX_PRICE,
                                      currentPriceRange[1],
                                    ];
                                    setLocalPriceRange(correctedRange);

                                    // Clear any pending updates
                                    if (updateTimeoutRef.current) {
                                      clearTimeout(updateTimeoutRef.current);
                                    }

                                    // Update parent immediately
                                    if (onPriceRangeChange) {
                                      onPriceRangeChange(
                                        normalizePriceRange(correctedRange)
                                      );
                                    }
                                    return;
                                  }

                                  // Clamp to valid range (0 to 100000000)
                                  let clampedValue = Math.max(
                                    FIXED_MIN_PRICE,
                                    Math.min(numValue, FIXED_MAX_PRICE)
                                  );

                                  // Ensure min doesn't exceed max (but allow equal for edge case)
                                  if (clampedValue > currentPriceRange[1]) {
                                    clampedValue = Math.max(
                                      FIXED_MIN_PRICE,
                                      currentPriceRange[1]
                                    );
                                  }

                                  const newRange = [
                                    clampedValue,
                                    currentPriceRange[1],
                                  ];
                                  setLocalPriceRange(newRange);

                                  // Clear any pending updates
                                  if (updateTimeoutRef.current) {
                                    clearTimeout(updateTimeoutRef.current);
                                  }

                                  // Update parent immediately to trigger filter
                                  // The filter should apply even if only one value is set
                                  if (onPriceRangeChange) {
                                    onPriceRangeChange(
                                      normalizePriceRange(newRange)
                                    );
                                  }
                                }}
                                onBlur={() => {
                                  // Ensure final update on blur
                                  if (updateTimeoutRef.current) {
                                    clearTimeout(updateTimeoutRef.current);
                                  }
                                  if (onPriceRangeChange) {
                                    onPriceRangeChange(
                                      normalizePriceRange(localPriceRange)
                                    );
                                  }
                                }}
                                min={FIXED_MIN_PRICE}
                                max={FIXED_MAX_PRICE}
                                hideControls
                                allowNegative={false}
                                styles={{
                                  input: {
                                    border: "none",
                                    borderRadius: "0",
                                    padding: "8px 16px",
                                    fontSize: "14px",
                                    height: "40px",
                                    color: "#1E293B",
                                    transition: "all 0.2s ease-in-out",
                                    boxShadow: "none",
                                  },
                                }}
                              />
                            </div>
                          </div>
                          <div className="flex-1">
                            <label className="text-sm font-medium text-gray-700 mb-2 block">
                              To
                            </label>
                            <div className="relative flex items-center border border-gray-300 rounded-full overflow-hidden">
                              <div className="flex items-center justify-center px-3 bg-gray-50 border-r border-gray-300">
                                <DollarSign className="w-4 h-4 text-gray-600" />
                              </div>
                              <NumberInput
                                value={currentPriceRange[1]}
                                maxlength={9}
                                onChange={(value) => {
                                  // Limit to 9 characters
                                  const valueStr = value?.toString() || '';
                                  let numValue;

                                  if (valueStr.length > 9) {
                                    // Truncate to 9 characters
                                    const truncatedStr = valueStr.slice(0, 9);
                                    numValue = Number(truncatedStr);
                                  } else {
                                    numValue = Number(value);
                                  }

                                  // Handle empty or invalid values
                                  if (
                                    isNaN(numValue) ||
                                    numValue === null ||
                                    numValue === undefined
                                  ) {
                                    return;
                                  }

                                  // If value exceeds 100000000, reset to 100000000 immediately
                                  if (numValue > FIXED_MAX_PRICE) {
                                    // Update the range immediately with the corrected value
                                    const correctedRange = [
                                      currentPriceRange[0],
                                      FIXED_MAX_PRICE,
                                    ];
                                    setLocalPriceRange(correctedRange);

                                    // Clear any pending updates
                                    if (updateTimeoutRef.current) {
                                      clearTimeout(updateTimeoutRef.current);
                                    }

                                    // Update parent immediately
                                    if (onPriceRangeChange) {
                                      onPriceRangeChange(
                                        normalizePriceRange(correctedRange)
                                      );
                                    }
                                    return;
                                  }

                                  // Clamp to valid range (0 to 100000000)
                                  let clampedValue = Math.max(
                                    FIXED_MIN_PRICE,
                                    Math.min(numValue, FIXED_MAX_PRICE)
                                  );

                                  // Ensure max doesn't go below min (but allow equal for edge case)
                                  if (clampedValue < currentPriceRange[0]) {
                                    clampedValue = Math.min(
                                      FIXED_MAX_PRICE,
                                      currentPriceRange[0]
                                    );
                                  }

                                  const newRange = [
                                    currentPriceRange[0],
                                    clampedValue,
                                  ];
                                  setLocalPriceRange(newRange);

                                  // Clear any pending updates
                                  if (updateTimeoutRef.current) {
                                    clearTimeout(updateTimeoutRef.current);
                                  }

                                  // Update parent immediately to trigger filter
                                  // The filter should apply even if only one value is set
                                  if (onPriceRangeChange) {
                                    onPriceRangeChange(
                                      normalizePriceRange(newRange)
                                    );
                                  }
                                }}
                                onBlur={() => {
                                  // Ensure value doesn't exceed 100000000 on blur
                                  if (localPriceRange[1] > FIXED_MAX_PRICE) {
                                    const correctedRange = [
                                      localPriceRange[0],
                                      FIXED_MAX_PRICE,
                                    ];
                                    setLocalPriceRange(correctedRange);
                                    if (onPriceRangeChange) {
                                      onPriceRangeChange(
                                        normalizePriceRange(correctedRange)
                                      );
                                    }
                                    return;
                                  }

                                  // Ensure final update on blur
                                  if (updateTimeoutRef.current) {
                                    clearTimeout(updateTimeoutRef.current);
                                  }
                                  if (onPriceRangeChange) {
                                    onPriceRangeChange(
                                      normalizePriceRange(localPriceRange)
                                    );
                                  }
                                }}
                                min={FIXED_MIN_PRICE}
                                max={FIXED_MAX_PRICE}
                                hideControls
                                allowNegative={false}
                                styles={{
                                  input: {
                                    border: "none",
                                    borderRadius: "0",
                                    padding: "8px 16px",
                                    fontSize: "14px",
                                    height: "40px",
                                    color: "#1E293B",
                                    transition: "all 0.2s ease-in-out",
                                    boxShadow: "none",
                                  },
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Popover.Dropdown>
                  </Popover>

                  {/* Amenities */}
                  <div className="relative inline-block">
                    <Popover
                      opened={amenitiesPopoverOpened}
                      onChange={setAmenitiesPopoverOpened}
                      position="bottom-start"
                      withArrow
                      shadow="md"
                      width={280}
                      withinPortal
                    >
                      <Popover.Target>
                        <div
                          className="relative cursor-pointer"
                          onClick={() =>
                            setAmenitiesPopoverOpened(!amenitiesPopoverOpened)
                          }
                        >
                          <div
                            className="border border-[#CBD5E1] rounded-[123px]  py-2 pl-[75px] pr-2 bg-white hover:border-[#94A3B8] focus-within:border-[#CBD5E1] focus-within:shadow-none transition-colors  "
                            style={{
                              minHeight: "36px",
                              display: "flex",
                              alignItems: "center",
                              width: "fit-content",
                            }}
                          >
                            <span className="text-xs text-[#475569] min-w-[100px] whitespace-nowrap">
                              {selectedAmenities.length === 0
                                ? "All Amenities"
                                : selectedAmenities.length === 1
                                  ? "1 selected"
                                  : `${selectedAmenities.length} selected`}
                            </span>
                            <IoChevronDown
                              size={16}
                              className={`text-gray-400 transition-transform ${amenitiesPopoverOpened ? "rotate-180" : ""
                                }`}
                            />
                          </div>
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                            Amenities:
                          </span>
                        </div>
                      </Popover.Target>
                      <Popover.Dropdown>
                        <div className=" max-h-[300px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          <div className=" space-y-1">
                            {amenitiesOptions.map((amenity) => (
                              <div
                                key={amenity.value}
                                className="flex items-center  py-1.5 hover:bg-[#F8FAFC] rounded cursor-pointer"
                                onClick={() => {
                                  isUserInteractingRef.current = true;
                                  const newSelected =
                                    selectedAmenities.includes(amenity.value)
                                      ? selectedAmenities.filter(
                                        (v) => v !== amenity.value
                                      )
                                      : [...selectedAmenities, amenity.value];
                                  setSelectedAmenities(newSelected);
                                  // Pass array directly to parent
                                  onAmenitiesChange(
                                    newSelected.length > 0 ? newSelected : []
                                  );
                                  if (newSelected.length === 0) {
                                    setAmenitiesPopoverOpened(false);
                                  }
                                  // Reset the flag after parent has time to update
                                  // Use requestAnimationFrame to ensure state updates are processed
                                  requestAnimationFrame(() => {
                                    setTimeout(() => {
                                      isUserInteractingRef.current = false;
                                    }, 200);
                                  });
                                }}
                              >
                                <Checkbox
                                  checked={selectedAmenities.includes(
                                    amenity.value
                                  )}
                                  onChange={() => { }}
                                  size="sm"
                                  styles={{
                                    root: {
                                      cursor: "pointer",
                                    },
                                    input: {
                                      cursor: "pointer",
                                      borderColor: selectedAmenities.includes(
                                        amenity.value
                                      )
                                        ? "#10D1FC"
                                        : "#CBD5E1",
                                      backgroundColor:
                                        selectedAmenities.includes(
                                          amenity.value
                                        )
                                          ? "#10D1FC"
                                          : "white",
                                    },
                                  }}
                                />
                                <span className="ml-2 text-xs text-[#475569]">
                                  {amenity.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </Popover.Dropdown>
                    </Popover>
                  </div>

                  {/* Air Direction */}
                  <div className="relative inline-block">
                    <Select
                      data={airDirectionOptions}
                      value={airDirectionFilter || "any"}
                      onChange={onAirDirectionChange}
                      placeholder=""
                      rightSection={
                        <IoChevronDown size={16} className="text-gray-400" />
                      }
                      styles={{
                        root: {
                          width: "fit-content",
                          display: "inline-block",
                        },
                        input: {
                          border: "1px solid #CBD5E1",
                          borderRadius: "123px",
                          padding: "8px 4px 8px 95px",
                          fontSize: "12px",
                          color: "#475569",
                          backgroundColor: "white",
                          width: "fit-content",
                          minWidth: "unset",
                          paddingRight: "24px",
                          "&:hover": {
                            borderColor: "#94A3B8",
                          },
                          "&:focus": {
                            borderColor: "#CBD5E1",
                            boxShadow: "none",
                            outline: "none",
                          },
                        },
                        rightSection: {
                          width: "16px",
                          paddingRight: "4px",
                          paddingLeft: "0",
                        },
                        dropdown: {
                          border: "1px solid #CBD5E1",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        },
                        item: {
                          fontSize: "14px",
                          padding: "8px 12px",
                          "&[data-selected]": {
                            backgroundColor: "#EFF6FF",
                            color: "#1D4ED8",
                          },
                          "&[data-hovered]": {
                            backgroundColor: "#F8FAFC",
                          },
                        },
                      }}
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                      Air Direction:
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sort and View Controls */}
      {!isDraftTab && (
        <div className="flex items-center justify-between mt-2 mx-5">
          {/* Left Side - View Toggle */}
          {currentView !== "map" && (
            <div className="flex bg-white p-2 rounded-3xl items-center gap-2">
              <span className="text-sm text-gray-600 flex items-center gap-2">
                <TbAdjustmentsHorizontal size={16} className="text-[#1E293B]" />
                Sort By :
              </span>

              <Select
                value={sortBy}
                onChange={onSortChange}
                data={sortOptions}
                rightSection={
                  <svg width="7" height="6" viewBox="0 0 5 3" fill="none">
                    <path d="M0 0L2.5 2.5L5 0H0Z" fill="#1E293B" />
                  </svg>
                }
                styles={{
                  input: {
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    height: "auto",
                    minHeight: "auto",
                    cursor: "pointer",
                    fontSize: "14px",
                    color: "#1E293B",
                    display: "flex",
                    alignItems: "center",
                  },
                  section: { pointerEvents: "none" },
                  wrapper: { display: "inline-block" },
                }}
                classNames={{
                  input: "hover:opacity-80 transition-opacity",
                }}
                comboboxProps={{
                  withinPortal: true,
                  shadow: "md",
                }}
              />
            </div>
          )}

          {/* Right Side - Sort By */}
          {currentView !== "map" && (
            <ViewToggle
              currentView={currentView}
              onViewChange={onViewChange}
              activeTab={activeTab}
            />
          )}
        </div>

      )}
    </div>
  );
};

export default PropertiesFilterBar;
