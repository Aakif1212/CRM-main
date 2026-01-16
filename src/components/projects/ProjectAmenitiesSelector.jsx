import React from "react";
import { Checkbox } from "@mantine/core";

const ProjectAmenitiesSelector = ({
  selectedAmenities = [],
  onAmenitiesChange,
}) => {
  const handleAmenityToggle = (amenity) => {
    const newAmenities = selectedAmenities.includes(amenity)
      ? selectedAmenities.filter((a) => a !== amenity)
      : [...selectedAmenities, amenity];
    onAmenitiesChange(newAmenities);
  };

  // Use your given list, grouped by categories for UI
 
  const categories = [
    {
      title: "Security & Safety",
      items: [
        { value: "Shelter", icon: "/icons/Tent.png" },
        { value: "24/7 Security Guard", icon: "/icons/dishwasher-safe.png" },
        { value: "Security System / CCTV", icon: "/icons/cctv-camera.svg" },
        { value: "Fire Alarm", icon: "/icons/smoke-detector.svg" },
        { value: "Keycard Entry", icon: "/icons/no-entry.svg" },
      ],
    },
    {
      title: "Lifestyle",
      items: [
        { value: "Swimming Pool", icon: "/icons/swimming-pool.svg" },
        { value: "Gym / Fitness", icon: "/icons/gym.svg" },
        { value: "Hot Tub / Jacuzzi", icon: "/icons/bath-tub.svg" },
        { value: "Kids Area", icon: "/icons/play-area.svg" },
        { value: "Sports Court", icon: "/icons/basketball-court.png" },
      ],
    },
    {
      title: "Parking & Transport",
      items: [
        { value: "Underground Parking", icon: "/icons/parking.svg" },
        { value: "Guest Parking", icon: "/icons/parking-area.svg" },
        { value: "Bicycle Storage", icon: "/icons/vehicle.svg" },
        { value: "EV Charging Point", icon: "/icons/vehicle.svg" },
      ],
    },
    {
      title: "Common Areas & Services",
      items: [
        {
          value: "Lobby / Reception Area",
          icon: "/icons/lobby.svg",
        },
        { value: "Elevator", icon: "/icons/elevator.svg" },
        { value: "Barbecue Area", icon: "/icons/grill.svg" },
        { value: "Shared Lounge", icon: "/icons/lounge.svg" },
        { value: "Laundry Room", icon: "/icons/washer.svg" },
      ],
    },
    {
      title: "Accessibility & Comfort",
      items: [
        { value: "Wheelchair Accessible", icon: "/icons/wheel-chair.svg" },
        { value: "Air Conditioning", icon: "/icons/Group.svg" },
        { value: "High Speed Internet", icon: "/icons/browser.svg" },
        { value: "Recycling Area", icon: "/icons/recycle.svg" },
        { value: "Storage Units / Lockers", icon: "/icons/cabinet.svg" },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {categories.map((category) => (
        <div key={category.title}>
          <h3 className="text-base font-semibold text-gray-800 mb-3">
            {category.title}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3  gap-3">
            {category.items.map((amenity) => (
              <div
                key={amenity.value}
                className={`flex items-center gap-3 p-3 rounded-full border-2 transition-colors cursor-pointer ${
                  selectedAmenities.includes(amenity.value)
                    ? "border-[#5DE8FF] bg-[#EBFEFF]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => handleAmenityToggle(amenity.value)}
              >
                <img
                  src={amenity.icon || "/placeholder.svg"}
                  alt={amenity.value}
                  className="w-5 h-5 text-gray-600 flex-shrink-0"
                />
                <span className="text-sm text-gray-700 flex-1">
                  {amenity.value}
                </span>
                <Checkbox
                  color="#5DE8FF"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "6px",
                    margin: "0px",
                  }}
                  checked={selectedAmenities.includes(amenity.value)}
                  onChange={() => handleAmenityToggle(amenity.value)}
                  className="pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectAmenitiesSelector;
