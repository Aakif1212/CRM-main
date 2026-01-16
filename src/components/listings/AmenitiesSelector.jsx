import { Checkbox } from "@mantine/core";

const AmenitiesSelector = ({ selectedAmenities = [], onAmenitiesChange, roomType = "" }) => {
    const handleAmenityToggle = (amenity) => {
        const newAmenities = selectedAmenities.includes(amenity)
            ? selectedAmenities.filter((a) => a !== amenity)
            : [...selectedAmenities, amenity];
        onAmenitiesChange(newAmenities);
    };

    // Original amenities list (used when roomType is not provided)
    const originalCategories = [
        {
            title: "Food, Cooking & Kitchen Tools",
            items: [
                { value: "Oven", icon: "/icons/oven.svg" },
                { value: "Microwave", icon: "/icons/microwave.svg" },
                { value: "Refrigerator", icon: "/icons/refrigerator.svg" },
                { value: "Sink", icon: "/icons/sink.svg" },
                { value: "Garbage disposal", icon: "/icons/recycle-bin.svg" },
                { value: "Dining area / Table", icon: "/icons/table.svg" },
            ],
        },
        {
            title: "Lifestyle",
            items: [
                { value: "Swimming Pool", icon: "/icons/swimming-pool.svg" },
                { value: "Gym / Fitness", icon: "/icons/gym.svg" },
                { value: "Hot Tub / Jacuzzi", icon: "/icons/bath-tub.svg" },
                { value: "Kids area", icon: "/icons/park.svg" },
                { value: "Sports Court", icon: "/icons/park.svg" },
            ],
        },
        {
            title: "Hygiene & Bathroom Features",
            items: [
                { value: "Bathtub", icon: "/icons/bath-tub.svg" },
                { value: "Washing machine", icon: "/icons/washer.svg" },
                { value: "Storage space", icon: "/icons/storage.svg" },
                { value: "Sink / Vanity", icon: "/icons/sink.svg" },
                { value: "Shower (Rain / Handheld / Both)", icon: "/icons/Shower.svg" },
            ],
        },
        {
            title: "Living & Relaxation Spaces",
            items: [
                { value: "Sofa / Couch", icon: "/icons/sofa.svg" },
                { value: "AC / Heater", icon: "/icons/air-source-heat-pump.svg" },
                { value: "Fireplace", icon: "/icons/fireplace.svg" },
                { value: "TV / Entertainment system", icon: "/icons/tv.png" },
                { value: "Smart lighting", icon: "/icons/smart-light.svg" },
            ],
        },
                {
            title: "Safety & Security (Building)",
            items: [
                { value: "24/7 Security", icon: "/icons/security.svg" },
                { value: "CCTV Surveillance", icon: "/icons/cctv-camera.svg" },
                { value: "Fire Safety System", icon: "/icons/KitchenAmenities/fire.svg" },
                { value: "Secure Entry System", icon: "/icons/access-svgrepo-com.svg" },
                { value: "Emergency Exits", icon: "/icons/emergency-exit-svgrepo-com.svg" },
            ],
        },

        // {
        //     title: "Recreation & Wellness (Building)",
        //     items: [
        //         { value: "Swimming Pool", icon: "/icons/swimming-pool.svg" },
        //         { value: "Gym / Fitness Center", icon: "/icons/gym.svg" },
        //         { value: "Yoga / Wellness Room", icon: "/icons/room-service.svg" },
        //         { value: "Spa / Sauna", icon: "/icons/sauna.svg" },
        //         { value: "Hot Tub / Jacuzzi", icon: "/icons/bath-tub.svg" },
        //     ],
        // },
        // {
        //     title: "Family & Community Areas (Building)",
        //     items: [
        //         { value: "Kids Play Area", icon: "/icons/play-area.svg" },
        //         { value: "Community Lounge", icon: "/icons/lounge.svg" },
        //         { value: "Games / Recreation Room", icon: "/icons/Laundry Room Amenities/game-icons--sink.svg" },
        //         { value: "Outdoor Seating Area", icon: "/icons/seats-at-the-hall-svgrepo-com.svg" },
        //         { value: "BBQ Area", icon: "/icons/bbq-svgrepo-com.svg" },
        //     ],
        // },
        // {
        //     title: "Accessibility & Mobility (Building)",
        //     items: [
        //         { value: "Elevator / Lift", icon: "/icons/elevator.svg" },
        //         { value: "Wheelchair Accessible", icon: "/icons/wheel-chair.svg" },
        //         { value: "Access Ramps", icon: "/icons/access-svgrepo-com.svg" },
        //         { value: "Wide Corridors", icon: "/icons/zoom-out-svgrepo-com.svg" },
        //         { value: "Accessible Restrooms", icon: "/icons/room-service.svg" },
        //     ],
        // },
        // {
        //     title: "Safety & Security (Building)",
        //     items: [
        //         { value: "24/7 Security", icon: "/icons/security.svg" },
        //         { value: "CCTV Surveillance", icon: "/icons/cctv-camera.svg" },
        //         { value: "Fire Safety System", icon: "/icons/KitchenAmenities/fire.svg" },
        //         { value: "Secure Entry System", icon: "/icons/access-svgrepo-com.svg" },
        //         { value: "Emergency Exits", icon: "/icons/emergency-exit-svgrepo-com.svg" },
        //     ],
        // },
        // {
        //     title: "Parking & Transport (Building)",
        //     items: [
        //         { value: "Car Parking", icon: "/icons/parking.svg" },
        //         { value: "Bicycle Parking", icon: "/icons/Garage Amenities/bicycle.svg" },
        //         { value: "EV Charging Station", icon: "/icons/Garage Amenities/charging-station.svg" },
        //         { value: "Visitor Parking", icon: "/icons/parking-area.svg" },
        //     ],
        // },

    ];

    // Define all amenities by room type with sub-categories (only used when roomType is provided)
    const allAmenitiesByRoomType = {
        // Room Amenities - for Master Bedrooms, Guest Bedroom, Children's Bedroom, Bedroom, Living Room
        "room": [
            {
                title: "Comfort & Storage",
                items: [
                    { value: "Ensuite Bathroom", icon: "/icons/RoomAmenities/bathtub.svg" },
                    { value: "Built-in Wardrobes", icon: "/icons/RoomAmenities/coat-hanger.svg" },
                    { value: "Hardwood / Tiled Flooring", icon: "/icons/RoomAmenities/square-half.svg" },
                    { value: "Workspace / Desk", icon: "/icons/RoomAmenities/notebook.svg" },
                ],
            },
            {
                title: "Lighting & Windows",
                items: [
                    { value: "Large Windows / Natural Light", icon: "/icons/RoomAmenities/sun.svg" },
                    { value: "Blackout Curtains", icon: "/icons/RoomAmenities/material-symbols-light--curtains-closed-outline.svg" },
                ],
            },
            {
                title: "Climate Control",
                items: [
                    { value: "AC Split Unit", icon: "/icons/RoomAmenities/Air conditioning.svg" },
                    { value: "Room Heating", icon: "/icons/RoomAmenities/thermometer.svg" },
                    { value: "Ceiling Fan", icon: "/icons/RoomAmenities/fan.svg" },
                ],
            },
            {
                title: "Entertainment & Technology",
                items: [
                    { value: "Flat-screen TV", icon: "/icons/RoomAmenities/television.svg" },
                    { value: "Cable / Satellite TV", icon: "/icons/RoomAmenities/broadcast.svg" },
                    { value: "WiFi / Internet Access", icon: "/icons/RoomAmenities/wifi-high.svg" },
                    { value: "Intercom Access", icon: "/icons/RoomAmenities/phone.svg" },
                ],
            },
            {
                title: "Additional Features",
                items: [
                    { value: "Soundproof Walls", icon: "/icons/RoomAmenities/waves.svg" },
                    { value: "Balcony Access", icon: "/icons/RoomAmenities/door-open.svg" },
                ],
            },
        ],
        // Bathroom Amenities
        "bathroom": [
            {
                title: "Bathing Facilities",
                items: [
                    { value: "Shower", icon: "/icons/BathroomAmenities/shower.svg" },
                    { value: "Bathtub", icon: "/icons/BathroomAmenities/bathtub.svg" },
                    { value: "Hot Water", icon: "/icons/BathroomAmenities/thermometer.svg" },
                ],
            },
            {
                title: "Personal Care",
                items: [
                    { value: "Hairdryer", icon: "/icons/BathroomAmenities/wind.svg" },
                    { value: "Towels Provided", icon: "/icons/BathroomAmenities/towel.svg" },
                    { value: "Toiletries", icon: "/icons/BathroomAmenities/flask.svg" },
                    { value: "Toilet Paper / Tissue", icon: "/icons/BathroomAmenities/toilet-paper.svg" },
                ],
            },
        ],
        // Kitchen Amenities
        "kitchen": [
            {
                title: "Major Appliances",
                items: [
                    { value: "Refrigerator", icon: "/icons/KitchenAmenities/cil--fridge.svg" },
                    { value: "Microwave", icon: "/icons/KitchenAmenities/material-symbols-light--microwave-gen-outline-rounded.svg" },
                    { value: "Stove / Cooktop", icon: "/icons/KitchenAmenities/fire.svg" },
                    { value: "Oven", icon: "/icons/KitchenAmenities/oven.svg" },
                ],
            },
            {
                title: "Small Appliances",
                items: [
                    { value: "Toaster", icon: "/icons/KitchenAmenities/lucide-lab--toaster.svg" },
                    { value: "Electric Kettle", icon: "/icons/KitchenAmenities/mdi--kettle-steam-outline.svg" },
                    { value: "Coffee Maker / Espresso", icon: "/icons/KitchenAmenities/material-symbols-light--coffee-maker-outline.svg" },
                ],
            },
            {
                title: "Dining & Utensils",
                items: [
                    { value: "Dining Table", icon: "/icons/KitchenAmenities/desk.svg" },
                    { value: "Utensils / Cutlery", icon: "/icons/KitchenAmenities/fork-knife.svg" },
                ],
            },
        ],
        // Dining Room Amenities
        "dining": [
            {
                title: "Furniture",
                items: [
                    { value: "Dining Table", icon: "/icons/Dining Amenities/desk.svg" },
                    { value: "Chairs / Seating", icon: "/icons/Dining Amenities/chair.svg" },
                    { value: "Buffet / Sideboard", icon: "/icons/Dining Amenities/dresser.svg" },
                    { value: "Serving Cart", icon: "/icons/Dining Amenities/suitcase.svg" },
                ],
            },
            {
                title: "Dining Accessories",
                items: [
                    { value: "Dining Set / Dinnerware", icon: "/icons/Dining Amenities/fork-knife.svg" },
                    { value: "Table Linen / Napkins", icon: "/icons/Dining Amenities/towel.svg" },
                ],
            },
            {
                title: "Lighting & Decor",
                items: [
                    { value: "Chandelier / Ceiling Light", icon: "/icons/Dining Amenities/lamp.svg" },
                    { value: "Wall Art / Decor", icon: "/icons/Dining Amenities/image.svg" },
                ],
            },
        ],
        // Home Office / Study Amenities
        "office": [
            {
                title: "Furniture",
                items: [
                    { value: "Desk", icon: "/icons/Home Office  Study Amenities/desk.svg" },
                    { value: "Office Chair", icon: "/icons/Home Office  Study Amenities/chair.svg" },
                    { value: "Bookshelf", icon: "/icons/Home Office  Study Amenities/hugeicons--bookshelf-02.svg" },
                    { value: "Storage Cabinet", icon: "/icons/Home Office  Study Amenities/dresser.svg" },
                ],
            },
            {
                title: "Technology & Equipment",
                items: [
                    { value: "Computer / Workstation", icon: "/icons/Home Office  Study Amenities/desktop.svg" },
                    { value: "Printer / Scanner", icon: "/icons/Home Office  Study Amenities/printer.svg" },
                    { value: "High-speed Internet", icon: "/icons/Home Office  Study Amenities/wifi-high.svg" },
                ],
            },
            {
                title: "Office Accessories",
                items: [
                    { value: "Desk Lamp", icon: "/icons/Home Office  Study Amenities/lamp.svg" },
                    { value: "Whiteboard / Pinboard", icon: "/icons/Home Office  Study Amenities/chalkboard.svg" },
                ],
            },
        ],
        // Laundry Room Amenities
        "laundry": [
            {
                title: "Appliances",
                items: [
                    { value: "Washing Machine", icon: "/icons/Laundry Room Amenities/washing-machine.svg" },
                    { value: "Dryer", icon: "/icons/dryer.svg" },
                ],
            },
            {
                title: "Laundry Accessories",
                items: [
                    { value: "Laundry Basket", icon: "/icons/Laundry Room Amenities/marketeq--laundry-basket-2.svg" },
                    { value: "Iron", icon: "/icons/Laundry Room Amenities/streamline--iron.svg" },
                    { value: "Ironing Board", icon: "/icons/Laundry Room Amenities/lucide-lab--ironing-board.svg" },
                    { value: "Clothesline / Drying Rack", icon: "/icons/Laundry Room Amenities/coat-hanger.svg" },
                ],
            },
            {
                title: "Utilities",
                items: [
                    { value: "Sink / Utility Basin", icon: "/icons/Laundry Room Amenities/game-icons--sink.svg" },
                    { value: "Detergent / Cleaning Supplies", icon: "/icons/Laundry Room Amenities/hand-soap.svg" },
                ],
            },
        ],
        // Garage Amenities
        "garage": [
            {
                title: "Parking & Vehicles",
                items: [
                    { value: "Parking Space", icon: "/icons/Garage Amenities/car.svg" },
                    { value: "Electric Car Charging", icon: "/icons/Garage Amenities/charging-station.svg" },
                    { value: "Bike Rack", icon: "/icons/Garage Amenities/bicycle.svg" },
                ],
            },
            {
                title: "Storage & Tools",
                items: [
                    { value: "Tool Rack", icon: "/icons/Garage Amenities/toolbox.svg" },
                    { value: "Storage Shelves", icon: "/icons/Garage Amenities/hugeicons--bookshelf-02.svg" },
                    { value: "Workbench", icon: "/icons/Garage Amenities/hammer.svg" },
                ],
            },
            {
                title: "Security & Access",
                items: [
                    { value: "Automatic Door", icon: "/icons/Garage Amenities/door.svg" },
                    { value: "Security Camera", icon: "/icons/Garage Amenities/camera.svg" },
                ],
            },
        ],
        // Basement Amenities
        "basement": [
            {
                title: "Storage & Organization",
                items: [
                    { value: "Storage Shelves", icon: "/icons/Basement Amenities/hugeicons--bookshelf-02.svg" },
                ],
            },
            {
                title: "Recreation & Entertainment",
                items: [
                    { value: "Recreation Area", icon: "/icons/Basement Amenities/game-controller.svg" },
                    { value: "Home Theater", icon: "/icons/Basement Amenities/projector-screen.svg" },
                    { value: "Gym Area", icon: "/icons/Basement Amenities/barbell.svg" },
                ],
            },
            {
                title: "Special Features",
                items: [
                    { value: "Wine Cellar", icon: "/icons/Basement Amenities/champagne.svg" },
                    { value: "Workshop", icon: "/icons/Basement Amenities/hammer.svg" },
                    { value: "Extra Bedroom", icon: "/icons/Basement Amenities/bed.svg" },
                    { value: "Boiler / Utility Systems", icon: "/icons/Basement Amenities/gear.svg" },
                ],
            },
        ],
        // Storage Room Amenities
        "storage": [
            {
                title: "Storage Solutions",
                items: [
                    { value: "Shelving Units", icon: "/icons/Storage Room Amenities/hugeicons--bookshelf-02.svg" },
                    { value: "Storage Boxes", icon: "/icons/Storage Room Amenities/archive.svg" },
                    { value: "Closet Space", icon: "/icons/Storage Room Amenities/hugeicons--wardrobe-02.svg" },
                    { value: "Lockable Cabinets", icon: "/icons/Storage Room Amenities/lock.svg" },
                ],
            },
            {
                title: "Specialized Storage",
                items: [
                    { value: "Seasonal Item Storage", icon: "/icons/Storage Room Amenities/sun.svg" },
                    { value: "Luggage Storage", icon: "/icons/Storage Room Amenities/suitcase.svg" },
                    { value: "Cleaning Supplies Area", icon: "/icons/Storage Room Amenities/broom.svg" },
                ],
            },
        ],
        // Nursery Amenities
        "nursery": [
            {
                title: "Baby Furniture",
                items: [
                    { value: "Crib", icon: "/icons/Nursery Amenities/baby-carriage.svg" },
                    { value: "Changing Table", icon: "/icons/Nursery Amenities/first-aid-kit.svg" },
                    { value: "Rocking Chair", icon: "/icons/Nursery Amenities/chair.svg" },
                    { value: "Wardrobe for Baby Clothes", icon: "/icons/Nursery Amenities/hoodie.svg" },
                ],
            },
            {
                title: "Baby Care & Safety",
                items: [
                    { value: "Baby Monitor", icon: "/icons/Nursery Amenities/octicon--broadcast-24.svg" },
                    { value: "Night Light", icon: "/icons/Nursery Amenities/lamp.svg" },
                ],
            },
            {
                title: "Play & Storage",
                items: [
                    { value: "Toy Storage", icon: "/icons/Nursery Amenities/puzzle-piece.svg" },
                    { value: "Soft Play Mat", icon: "/icons/Nursery Amenities/grid-nine.svg" },
                ],
            },
        ],
    };

    // Map room type to amenity categories
    const getAmenityCategories = (roomType) => {
        if (!roomType) return [];

        const normalizedType = roomType.toLowerCase().trim();

        // Room amenities for bedrooms and living room
        // Master Bedroom, Guest Room, Child Room, and Bedroom are all of the same room category
        if (normalizedType.includes("master bedroom") ||
            normalizedType.includes("guest room") ||
            normalizedType.includes("guest bedroom") ||
            normalizedType.includes("child room") ||
            normalizedType.includes("children's bedroom") ||
            normalizedType === "bedroom" ||
            normalizedType === "living room") {
            return allAmenitiesByRoomType.room;
        }

        // Bathroom
        if (normalizedType === "bathroom") {
            return allAmenitiesByRoomType.bathroom;
        }

        // Kitchen
        if (normalizedType === "kitchen") {
            return allAmenitiesByRoomType.kitchen;
        }

        // Dining Room
        if (normalizedType === "dining room") {
            return allAmenitiesByRoomType.dining;
        }

        // Home Office / Study
        if (normalizedType.includes("office") || normalizedType.includes("study")) {
            return allAmenitiesByRoomType.office;
        }

        // Laundry Room
        if (normalizedType === "laundry room") {
            return allAmenitiesByRoomType.laundry;
        }

        // Garage
        if (normalizedType === "garage") {
            return allAmenitiesByRoomType.garage;
        }

        // Basement
        if (normalizedType === "basement") {
            return allAmenitiesByRoomType.basement;
        }

        // Storage Room
        if (normalizedType === "storage room") {
            return allAmenitiesByRoomType.storage;
        }

        // Nursery
        if (normalizedType === "nursery") {
            return allAmenitiesByRoomType.nursery;
        }

        // Default: return empty array
        return [];
    };

    // If roomType is provided, use room-specific amenities; otherwise use original categories
    const useRoomTypeFiltering = roomType && roomType.trim() !== "";

    if (useRoomTypeFiltering) {
        // Get amenity categories for current room type
        const roomCategories = getAmenityCategories(roomType);

        // If no amenities found for this room type, show message
        if (roomCategories.length === 0) {
            return (
                <div className="text-center py-8 text-gray-500">
                    No amenities available for this room type
                </div>
            );
        }

        return (
            <div className="flex flex-col gap-6">
                {roomCategories.map((category) => (
                    <div key={category.title}>
                        <h3 className="text-base font-semibold text-gray-800 mb-3">
                            {category.title}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {category.items.map((amenity) => (
                                <div
                                    key={amenity.value}
                                    className={`flex items-center gap-3 p-3 rounded-full border-2 transition-colors cursor-pointer ${selectedAmenities.includes(amenity.value)
                                        ? "border-[#5DE8FF] bg-[#EBFEFF]"
                                        : "border-gray-200 hover:border-gray-300"
                                        }`}
                                    onClick={() => handleAmenityToggle(amenity.value)}
                                >
                                    <img
                                        src={amenity.icon || "/placeholder.svg"}
                                        alt={amenity.value}
                                        className="w-5 h-5 text-gray-600 flex-shrink-0"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                    <span className="text-sm text-gray-700 flex-1">{amenity.value}</span>
                                    <Checkbox
                                        color="#5DE8FF"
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
    }

    // Use original categories when roomType is not provided (for building/property amenities)
    const categories = originalCategories;

    return (
        <div className="flex flex-col gap-6">
            {categories.map((category) => (
                <div key={category.title}>
                    <h3 className="text-base font-semibold text-gray-800 mb-3">
                        {category.title}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {category.items.map((amenity) => (
                            <div
                                key={amenity.value}
                                className={`flex items-center gap-3 p-3 rounded-full border-2 transition-colors cursor-pointer ${selectedAmenities.includes(amenity.value)
                                    ? "border-[#5DE8FF] bg-[#EBFEFF]"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                                onClick={() => handleAmenityToggle(amenity.value)}
                            >
                                <img
                                    src={amenity.icon || "/placeholder.svg"}
                                    alt={amenity.value}
                                    className="w-5 h-5 text-gray-600 flex-shrink-0"
                                    onError={(e) => {
                                        // Fallback to a default icon if image fails to load
                                        e.target.style.display = 'none';
                                    }}
                                />
                                <span className="text-sm text-gray-700 flex-1">{amenity.value}</span>
                                <Checkbox
                                    color="#5DE8FF"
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

export default AmenitiesSelector;
