import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Select,
  Popover,
  RangeSlider,
  NumberInput,
  Checkbox,
} from "@mantine/core";
import { IoSearch, IoChevronDown, IoChevronUp } from "react-icons/io5";
import { FaList } from "react-icons/fa";
import { HiOutlineMap } from "react-icons/hi";
import { MdOutlineViewColumn } from "react-icons/md";
import { TbAdjustmentsHorizontal } from "react-icons/tb";
import classes from "../../styles/Demo.module.css";
import { DollarSign } from "lucide-react";

const MyProjectFilterBar = ({
  searchValue,
  onSearchChange,
  sortBy,
  onSortChange,
  statusFilter,
  onStatusChange,
  propertyFilter,
  onPropertyChange,
  stayTypeFilter,
  onStayTypeChange,
  currentView,
  onViewChange,
  activeTab,
  onTabChange,
  tabCounts,
  roomCountFilter,
  onRoomCountChange,
  priceRangeFilter,
  onPriceRangeChange,
  amenitiesFilter,
  onAmenitiesChange,
  airDirectionFilter,
  onAirDirectionChange,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showRefineFilters, setShowRefineFilters] = useState(false);
  const [priceRangePopoverOpened, setPriceRangePopoverOpened] = useState(false);
  const [amenitiesPopoverOpened, setAmenitiesPopoverOpened] = useState(false);
  const updateTimeoutRef = useRef(null);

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

  // Price range defaults
  const minPrice = 10;
  const maxPrice = 10000000; // 1 billion

  const [localPriceRange, setLocalPriceRange] = useState(
    priceRangeFilter || [minPrice, maxPrice]
  );

  // Sync local state with prop when it changes externally
  useEffect(() => {
    setLocalPriceRange(priceRangeFilter || [minPrice, maxPrice]);
  }, [priceRangeFilter]);

  // Helper function to normalize price range - return null if at default values
  const normalizePriceRange = (range) => {
    if (!range || !Array.isArray(range) || range.length !== 2) {
      return null;
    }
    // If range is at default values (10 to 10000000), return null to exclude from URL/API
    if (range[0] === minPrice && range[1] === maxPrice) {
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
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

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
    { value: "draft", label: "Draft" },
    { value: "in_review", label: "In Review" },
    { value: "inactive", label: "Inactive" },
  ];

  const propertyOptions = [
    { value: "all", label: "All Properties" },
    { value: "apartment", label: "Apartment" },
    { value: "house", label: "House" },
    { value: "condo", label: "Condo" },
    { value: "villa", label: "Villa" },
    { value: "studio", label: "Studio" },
  ];

  const stayTypeOptions = [
    { value: "all", label: "All Stay Types" },
    { value: "short_term", label: "Short Term" },
    { value: "long_term", label: "Long Term" },
    { value: "vacation", label: "Vacation Rental" },
    { value: "business", label: "Business Travel" },
  ];

  const roomCountOptions = [
    { value: "any", label: "Any" },
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3", label: "3" },
    { value: "4", label: "4" },
    { value: "5+", label: "5+" },
  ];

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

  const airDirectionOptions = [
    { value: "any", label: "Any" },
    { value: "north", label: "North" },
    { value: "south", label: "South" },
    { value: "east", label: "East" },
    { value: "west", label: "West" },
    { value: "northeast", label: "Northeast" },
    { value: "northwest", label: "Northwest" },
    { value: "southeast", label: "Southeast" },
    { value: "southwest", label: "Southwest" },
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

  const tabs = [
    { key: "all", label: "All", count: tabCounts?.all || 0 },
    // { key: 'listings', label: 'Listings', count: tabCounts?.listings || 0 },
    // { key: 'projects', label: 'Projects', count: tabCounts?.projects || 0 },
    { key: "drafts", label: "Drafts", count: tabCounts?.drafts || 0 },
  ];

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

  return (
    <div className="">
      <div className=" bg-white shadow-xs p-2 rounded-lg mx-5 border border-[#F1F5F9]">
        {/* Top Section - Tabs and Presentation Mode */}
        <div className="flex items-center justify-between mb-4">
          {/* Left - Tabs */}
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`relative px-4 py-2  rounded-lg transition-all `}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={` font-bold leading-5 text-[15px] rounded-lg transition-all ${
                      activeTab === tab.key
                        ? "text-[#10D1FC]"
                        : "text-[#475569] "
                    }`}
                  >
                    {tab.label}
                  </span>
                  {tab.count > 0 && (
                    <span
                      className={`text-[10px] flex font-semibold items-center justify-center w-6 h-6 rounded-full ${
                        activeTab === tab.key
                          ? "bg-[#10D1FC] text-white"
                          : "bg-[#F8FAFC] text-[#475569]"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </div>
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10D1FC]" />
                )}
              </button>
            ))}
          </div>

          {/* Right - Project Presentation Options */}
          {activeTab === "all" && (
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-[#94A3B8] font-semibold">
                Project presentation:
              </span>
              <div className="flex items-center gap-2 bg-[#F1F5F9] rounded-full p-1">
                <button className="px-3 py-1  bg-white  rounded-full shadow-sm">
                  <span className="text-[11px] leading-2 font-medium text-[#334155]">
                    {" "}
                    As a Whole
                  </span>
                </button>
                <button className="px-3 py-1">
                  <span className="text-[11px] leading-2 font-medium text-[#334155]">
                    Units Individually
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Section - Search and Filters */}
        <div className="flex items-center gap-4">
          {/* Search Input */}
          <div
            className={`border h-[35px] ${
              isFocused
                ? "border-[#10D1FC] shadow-[0_0_2px_4px_#CCFAFF]"
                : "border-[#CBD5E1] hover:border-[#94A3B8]"
            } bg-white flex-1 max-w-md flex items-center px-2 py-1.5 rounded-full transition-all duration-200`}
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

          {/* Filter Selects */}
          <div className="flex items-center gap-3 flex-1">
            <Select
              data={propertyOptions}
              value={propertyFilter}
              onChange={onPropertyChange}
              classNames={classes}
              placeholder="Property Type: All"
              rightSection={
                <IoChevronDown size={16} className="text-gray-400" />
              }
              styles={{
                input: {
                  border: "1px solid #CBD5E1",
                  borderRadius: "123px",
                  padding: "8px 12px",
                  fontSize: "12px",
                  color: "#475569",
                  backgroundColor: "white",
                  minWidth: "160px",
                  "&:hover": {
                    borderColor: "#94A3B8",
                  },
                  "&:focus": {
                    borderColor: "#10D1FC",
                    boxShadow: "0 0 0 1px #10D1FC",
                  },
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

            <Select
              data={statusOptions}
              value={statusFilter}
              onChange={onStatusChange}
              placeholder="Status: Any"
              rightSection={
                <IoChevronDown size={16} className="text-gray-400" />
              }
              styles={{
                input: {
                  border: "1px solid #CBD5E1",
                  borderRadius: "123px",
                  padding: "8px 12px",
                  fontSize: "12px",
                  color: "#475569",
                  backgroundColor: "white",
                  minWidth: "140px",
                  "&:hover": {
                    borderColor: "#94A3B8",
                  },
                  "&:focus": {
                    borderColor: "#10D1FC",
                    boxShadow: "0 0 0 1px #10D1FC",
                  },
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

            <Select
              data={stayTypeOptions}
              value={stayTypeFilter}
              onChange={onStayTypeChange}
              placeholder="Stay type: All"
              rightSection={
                <IoChevronDown size={16} className="text-gray-400" />
              }
              styles={{
                input: {
                  border: "1px solid #CBD5E1",
                  borderRadius: "123px",
                  padding: "8px 12px",
                  fontSize: "12px",
                  color: "#475569",
                  backgroundColor: "white",
                  minWidth: "150px",
                  "&:hover": {
                    borderColor: "#94A3B8",
                  },
                  "&:focus": {
                    borderColor: "#10D1FC",
                    boxShadow: "0 0 0 1px #10D1FC",
                  },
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
          </div>

          {/* Refine Filters Button */}
          <button
            onClick={() => setShowRefineFilters(!showRefineFilters)}
            className={`flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full transition-colors ${
              showRefineFilters
                ? "bg-[#10D1FC] text-white border-[#10D1FC]"
                : ""
            }`}
          >
            <TbAdjustmentsHorizontal
              size={18}
              className={showRefineFilters ? "text-white" : "text-[#475569]"}
            />
            <span
              className={`text-sm font-medium text-[12px] ${
                showRefineFilters ? "text-white" : "text-[#475569]"
              }`}
            >
              {showRefineFilters ? "Close Filters" : "Refine Filters"}
            </span>
            {showRefineFilters ? (
              <IoChevronUp size={14} className="text-white" />
            ) : (
              <IoChevronDown size={14} className="text-[#475569]" />
            )}
          </button>
        </div>

        {/* Refine Further Section */}
        {showRefineFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#475569]">
                Refine further:
              </span>

              {/* Room Count */}
              <div className="relative inline-block">
                <Select
                  data={roomCountOptions}
                  value={roomCountFilter || "any"}
                  onChange={onRoomCountChange}
                  placeholder=""
                  rightSection={
                    <IoChevronDown size={16} className="text-gray-400" />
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
                      padding: "8px 2px 8px 85px",
                      fontSize: "12px",
                      color: "#475569",
                      backgroundColor: "white",
                      width: "fit-content",
                      minWidth: "unset",
                      paddingRight: "20px !important",
                      "&:hover": {
                        borderColor: "#94A3B8",
                      },
                      "&:focus": {
                        borderColor: "#10D1FC",
                        boxShadow: "0 0 0 1px #10D1FC",
                      },
                    },
                    rightSection: {
                      width: "16px !important",
                      paddingRight: "2px !important",
                      paddingLeft: "0 !important",
                      marginRight: "0 !important",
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
                  Room count:
                </span>
              </div>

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
                    className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-full hover:border-[#94A3B8] transition-colors w-auto justify-between"
                  >
                    <span className="text-xs font-medium text-[#475569] whitespace-nowrap">
                      Price Range:{" "}
                      {currentPriceRange[0] === minPrice &&
                      currentPriceRange[1] === maxPrice
                        ? "Any"
                        : `$${currentPriceRange[0]}-$${currentPriceRange[1]}`}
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
                    <div className="h-14 flex items-end gap-[2px] justify-center mb-3 w-full">
                      {BAR_HEIGHTS.map((heightClass, i) => {
                        const barIndex = Math.floor((i / barCount) * maxPrice);
                        const isActive =
                          barIndex >= (currentPriceRange[0] || 0) &&
                          barIndex <= (currentPriceRange[1] || maxPrice);
                        const className = `${heightClass} w-[14px] rounded-sm transition-all duration-300 ease-in-out ${
                          isActive ? "bg-[#00C8FF]" : "bg-[#CFF5FC]"
                        }`;
                        return <div key={i} className={className} />;
                      })}
                    </div>

                    {/* Range Slider */}
                    <RangeSlider
                      value={currentPriceRange}
                      onChange={(value) => {
                        // Handle special case: if min is 0, set max to 0
                        const newRange =
                          value[0] === minPrice ? [minPrice, minPrice] : value;
                        setLocalPriceRange(newRange);

                        // Clear any pending updates
                        if (updateTimeoutRef.current) {
                          clearTimeout(updateTimeoutRef.current);
                        }

                        // Update parent after a short delay for smoothness
                        updateTimeoutRef.current = setTimeout(() => {
                          if (onPriceRangeChange) {
                            onPriceRangeChange(newRange);
                          }
                        }, 100);
                      }}
                      min={minPrice}
                      max={maxPrice}
                      step={1}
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
                            onChange={(value) => {
                              // Limit to 9 characters
                              const valueStr = value?.toString() || '';
                              if (valueStr.length > 9) {
                                // Truncate to 9 characters
                                const truncatedStr = valueStr.slice(0, 9);
                                value = Number(truncatedStr);
                              }
                              
                              let numValue = Number(value);

                              // Prevent negative values - ensure it's at least 0
                              if (isNaN(numValue) || numValue < minPrice) {
                                numValue = minPrice;
                              }

                              let clampedValue = Math.min(
                                Math.max(numValue, minPrice),
                                currentPriceRange[1] - 100
                              );

                              // Special case: if min becomes 0, set max to 0
                              if (clampedValue === minPrice) {
                                clampedValue = minPrice;
                                const newRange = [minPrice, minPrice];
                                setLocalPriceRange(newRange);

                                // Clear any pending updates
                                if (updateTimeoutRef.current) {
                                  clearTimeout(updateTimeoutRef.current);
                                }

                                // Update parent after a short delay
                                updateTimeoutRef.current = setTimeout(() => {
                                  if (onPriceRangeChange) {
                                    onPriceRangeChange(newRange);
                                  }
                                }, 300);
                              } else {
                                const newRange = [
                                  clampedValue,
                                  currentPriceRange[1],
                                ];
                                setLocalPriceRange(newRange);

                                // Clear any pending updates
                                if (updateTimeoutRef.current) {
                                  clearTimeout(updateTimeoutRef.current);
                                }

                                // Update parent after a short delay for smoothness
                                updateTimeoutRef.current = setTimeout(() => {
                                  if (onPriceRangeChange) {
                                    onPriceRangeChange(newRange);
                                  }
                                }, 300);
                              }
                            }}
                            onBlur={() => {
                              // Ensure final update on blur
                              if (updateTimeoutRef.current) {
                                clearTimeout(updateTimeoutRef.current);
                              }
                              if (onPriceRangeChange) {
                                onPriceRangeChange(localPriceRange);
                              }
                            }}
                            min={minPrice}
                            max={currentPriceRange[1] - 100}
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
                            onChange={(value) => {
                              // Limit to 9 characters
                              const valueStr = value?.toString() || '';
                              if (valueStr.length > 9) {
                                // Truncate to 9 characters
                                const truncatedStr = valueStr.slice(0, 9);
                                value = Number(truncatedStr);
                              }
                              
                              let numValue = Number(value);

                              // Prevent negative values - ensure it's at least 0
                              if (isNaN(numValue) || numValue < minPrice) {
                                numValue = minPrice;
                              }

                              let clampedValue = Math.max(
                                Math.min(numValue, maxPrice),
                                currentPriceRange[0] + 100
                              );

                              // If min is 0, max should also be 0
                              if (currentPriceRange[0] === minPrice) {
                                clampedValue = minPrice;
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

                              // Update parent after a short delay for smoothness
                              updateTimeoutRef.current = setTimeout(() => {
                                if (onPriceRangeChange) {
                                  onPriceRangeChange(newRange);
                                }
                              }, 300);
                            }}
                            onBlur={() => {
                              // Ensure final update on blur
                              if (updateTimeoutRef.current) {
                                clearTimeout(updateTimeoutRef.current);
                              }
                              if (onPriceRangeChange) {
                                onPriceRangeChange(localPriceRange);
                              }
                            }}
                            min={
                              currentPriceRange[0] === minPrice
                                ? minPrice
                                : currentPriceRange[0] + 100
                            }
                            max={maxPrice}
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
                  position="bottom-start"
                  withArrow
                  opened={amenitiesPopoverOpened}
                  onClose={() => setAmenitiesPopoverOpened(false)}
                >
                  <Popover.Target>
                    <div
                      onClick={() =>
                        setAmenitiesPopoverOpened(!amenitiesPopoverOpened)
                      }
                      className="border border-[#CBD5E1] rounded-[123px]  py-2 pl-[75px] pr-2 bg-white hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:shadow-[0_0_0_1px_#10D1FC] transition-colors  "
                      style={{
                        minHeight: "36px",
                        display: "flex",
                        alignItems: "center",
                        width: "fit-content",
                        cursor: "pointer",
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
                        className={`text-gray-400 transition-transform ${
                          amenitiesPopoverOpened ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#475569] pointer-events-none z-10 whitespace-nowrap">
                      Amenities:
                    </span>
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
                              const newSelected = selectedAmenities.includes(
                                amenity.value
                              )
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
                              onChange={() => {}}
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
                                  backgroundColor: selectedAmenities.includes(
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
            </div>
          </div>
        )}
      </div>

      {/* Sort and View Controls */}
      <div className="flex items-center justify-between mt-2  mx-5">
        {/* Sort By */}
        {currentView !== "map" && (
          <div className="flex items-center gap-2 ">
            <TbAdjustmentsHorizontal size={18} className="text-[#475569]" />
            <span className="text-sm text-gray-600">Sort By :</span>
            <Select
              data={sortOptions}
              value={sortBy}
              onChange={onSortChange}
              placeholder="Pricing Low to High"
              rightSection={
                <IoChevronDown size={14} className="text-gray-400" />
              }
              styles={{
                input: {
                  border: "none",
                  padding: "0",
                  fontSize: "12px",
                  color: "#475569",
                  backgroundColor: "transparent",
                  minWidth: "180px",
                  fontWeight: 700,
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
          </div>
        )}

        {/* View Toggles */}
        <div className="flex items-center gap-2 pb-1 ml-auto">
          <button
            onClick={() => onViewChange("list")}
            className={`flex items-center gap-2 px-3 py-2 rounded-full  ${
              currentView === "list" ? "bg-white " : ""
            }`}
          >
            <FaList
              size={16}
              className={`${
                currentView === "list" ? "text-[#10D1FC]" : "text-[#475569]"
              }`}
            />
            <span
              className={` text-sm font-bold  ${
                currentView === "list" ? "text-[#1E293B]" : "text-[#475569]"
              }`}
            >
              List View
            </span>
          </button>

          <button
            onClick={() => onViewChange("map")}
            className={`flex items-center gap-2 px-3 py-2 rounded-full  ${
              currentView === "map" ? "bg-white " : ""
            }`}
          >
            <HiOutlineMap
              size={18}
              className={`${
                currentView === "map" ? "text-[#10D1FC]" : "text-[#475569]"
              }`}
            />
            <span
              className={` text-sm font-bold  ${
                currentView === "map" ? "text-[#1E293B]" : "text-[#475569]"
              }`}
            >
              Map View
            </span>
          </button>

          <button
            onClick={() => onViewChange("split")}
            className={`flex items-center gap-2 px-3 py-2 rounded-full  ${
              currentView === "split" ? "bg-white " : ""
            }`}
          >
            <MdOutlineViewColumn
              size={18}
              className={`${
                currentView === "split" ? "text-[#10D1FC]" : "text-[#475569]"
              }`}
            />
            <span
              className={` text-sm font-bold  ${
                currentView === "split" ? "text-[#1E293B]" : "text-[#475569]"
              }`}
            >
              Split View
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyProjectFilterBar;
