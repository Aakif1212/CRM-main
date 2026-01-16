import React, { useState } from 'react';
import { Modal, Button } from '@mantine/core';

// Original amenities list
const originalAmenitiesList = [
    { value: "Oven", icon: "/icons/oven.svg" },
    { value: "Microwave", icon: "/icons/microwave.svg" },
    { value: "Refrigerator", icon: "/icons/refrigerator.svg" },
    { value: "Sink", icon: "/icons/sink.svg" },
    { value: "Garbage disposal", icon: "/icons/recycle-bin.svg" },
    { value: "Dining area / Table", icon: "/icons/table.svg" },
    { value: "Swimming Pool", icon: "/icons/swimming-pool.svg" },
    { value: "Gym / Fitness", icon: "/icons/gym.svg" },
    { value: "Hot Tub / Jacuzzi", icon: "/icons/bath-tub.svg" },
    { value: "Kids area", icon: "/icons/play-area.svg" },
    { value: "Kids Area", icon: "/icons/play-area.svg" },
    { value: "Sports Court", icon: "/icons/basketball-court.png" },
    { value: "private bath", icon: "/icons/bath-tub.svg" },
    { value: "Closet / Wardrobe", icon: "/icons/wardrobe 1.svg" },
    { value: "Built-in storage", icon: "/icons/warehouse.svg" },
    { value: "Blackout blinds", icon: "/icons/blinds.svg" },
    { value: "Bathtub", icon: "/icons/bath-tub.svg" },
    { value: "Washing machine", icon: "/icons/washer.svg" },
    { value: "Storage space", icon: "/icons/storage.svg" },
    { value: "Sink / Vanity", icon: "/icons/sink.svg" },
    { value: "Shower (Rain / Handheld / Both)", icon: "/icons/Shower.svg" },
    { value: "Sofa / Couch", icon: "/icons/sofa.svg" },
    { value: "AC / Heater", icon: "/icons/air-source-heat-pump.svg" },
    { value: "Fireplace", icon: "/icons/fireplace.svg" },
    { value: "TV / Entertainment system", icon: "/icons/tv.png" },
    { value: "Smart lighting", icon: "/icons/smart-light.svg" },
    { value: "24/7 Security Guard", icon: "/icons/dishwasher-safe.png" },
    { value: "Shelter", icon: "/icons/Tent.png" },
    { value: "Security System / CCTV", icon: "/icons/cctv-camera.svg" },
    { value: "Fire Alarm", icon: "/icons/smoke-detector.svg" },
    { value: "Keycard Entry", icon: "/icons/no-entry.svg" },
    { value: "Underground Parking", icon: "/icons/parking.svg" },
    { value: "Guest Parking", icon: "/icons/parking-area.svg" },
    { value: "Bicycle Storage", icon: "/icons/Garage Amenities/bicycle.svg" },
    { value: "EV Charging Point", icon: "/icons/vehicle.svg" },
    { value: "Lobby/Reception Area", icon: "/icons/lobby.svg" },
    { value: "Lobby / Reception Area", icon: "/icons/lobby.svg" },
    { value: "Elevator", icon: "/icons/elevator.svg" },
    { value: "Barbecue Area", icon: "/icons/grill.svg" },
    { value: "shared Lounge", icon: "/icons/lounge.svg" },
    { value: "Shared Lounge", icon: "/icons/lounge.svg" },
    { value: "Laundry Room", icon: "/icons/washer.svg" },
    { value: "Wheel Chair Accessible", icon: "/icons/wheel-chair.svg" },
    { value: "Wheelchair Accessible", icon: "/icons/wheel-chair.svg" },
    { value: "Air Conditionning", icon: "/icons/Group.svg" },
    { value: "Air Conditioning", icon: "/icons/Group.svg" },
    { value: "High Speed Internet", icon: "/icons/browser.svg" },
    { value: "Recycling Area", icon: "/icons/recycle.svg" },
    { value: "Storage Units/ Lockers", icon: "/icons/cabinet.svg" },
    { value: "Storage Units / Lockers", icon: "/icons/cabinet.svg" },
];

// Room-specific amenities with their icons
const roomAmenitiesList = [
    // Room Amenities
    { value: "Ensuite Bathroom", icon: "/icons/RoomAmenities/bathtub.svg" },
    { value: "Built-in Wardrobes", icon: "/icons/RoomAmenities/coat-hanger.svg" },
    { value: "Large Windows / Natural Light", icon: "/icons/RoomAmenities/sun.svg" },
    { value: "Blackout Curtains", icon: "/icons/RoomAmenities/material-symbols-light--curtains-closed-outline.svg" },
    { value: "Hardwood / Tiled Flooring", icon: "/icons/RoomAmenities/square-half.svg" },
    { value: "Ceiling Fan", icon: "/icons/RoomAmenities/fan.svg" },
    { value: "Soundproof Walls", icon: "/icons/RoomAmenities/waves.svg" },
    { value: "Flat-screen TV", icon: "/icons/RoomAmenities/television.svg" },
    { value: "Cable / Satellite TV", icon: "/icons/RoomAmenities/broadcast.svg" },
    { value: "AC Split Unit", icon: "/icons/RoomAmenities/Air conditioning.svg" },
    { value: "Workspace / Desk", icon: "/icons/RoomAmenities/notebook.svg" },
    { value: "Balcony Access", icon: "/icons/RoomAmenities/door-open.svg" },
    { value: "Room Heating", icon: "/icons/RoomAmenities/thermometer.svg" },
    { value: "Intercom Access", icon: "/icons/RoomAmenities/phone.svg" },
    { value: "WiFi / Internet Access", icon: "/icons/RoomAmenities/wifi-high.svg" },
    // Bathroom Amenities
    { value: "Shower", icon: "/icons/BathroomAmenities/shower.svg" },
    { value: "Bathtub", icon: "/icons/BathroomAmenities/bathtub.svg" },
    { value: "Hot Water", icon: "/icons/BathroomAmenities/thermometer.svg" },
    { value: "Hairdryer", icon: "/icons/BathroomAmenities/wind.svg" },
    { value: "Towels Provided", icon: "/icons/BathroomAmenities/towel.svg" },
    { value: "Toiletries", icon: "/icons/BathroomAmenities/flask.svg" },
    { value: "Toilet Paper / Tissue", icon: "/icons/BathroomAmenities/toilet-paper.svg" },
    // Kitchen Amenities
    { value: "Refrigerator", icon: "/icons/KitchenAmenities/cil--fridge.svg" },
    { value: "Microwave", icon: "/icons/KitchenAmenities/material-symbols-light--microwave-gen-outline-rounded.svg" },
    { value: "Stove / Cooktop", icon: "/icons/KitchenAmenities/fire.svg" },
    { value: "Oven", icon: "/icons/KitchenAmenities/oven.svg" },
    { value: "Toaster", icon: "/icons/KitchenAmenities/lucide-lab--toaster.svg" },
    { value: "Electric Kettle", icon: "/icons/KitchenAmenities/mdi--kettle-steam-outline.svg" },
    { value: "Coffee Maker / Espresso", icon: "/icons/KitchenAmenities/material-symbols-light--coffee-maker-outline.svg" },
    { value: "Utensils / Cutlery", icon: "/icons/KitchenAmenities/fork-knife.svg" },
    // Dining Room Amenities
    { value: "Dining Table", icon: "/icons/Dining Amenities/desk.svg" },
    { value: "Chairs / Seating", icon: "/icons/Dining Amenities/chair.svg" },
    { value: "Buffet / Sideboard", icon: "/icons/Dining Amenities/dresser.svg" },
    { value: "Serving Cart", icon: "/icons/Dining Amenities/suitcase.svg" },
    { value: "Chandelier / Ceiling Light", icon: "/icons/Dining Amenities/lamp.svg" },
    { value: "Wall Art / Decor", icon: "/icons/Dining Amenities/image.svg" },
    { value: "Dining Set / Dinnerware", icon: "/icons/Dining Amenities/fork-knife.svg" },
    { value: "Table Linen / Napkins", icon: "/icons/Dining Amenities/towel.svg" },
    // Home Office / Study Amenities
    { value: "Desk", icon: "/icons/Home Office  Study Amenities/desk.svg" },
    { value: "Office Chair", icon: "/icons/Home Office  Study Amenities/chair.svg" },
    { value: "Bookshelf", icon: "/icons/Home Office  Study Amenities/hugeicons--bookshelf-02.svg" },
    { value: "Storage Cabinet", icon: "/icons/Home Office  Study Amenities/dresser.svg" },
    { value: "Computer / Workstation", icon: "/icons/Home Office  Study Amenities/desktop.svg" },
    { value: "Desk Lamp", icon: "/icons/Home Office  Study Amenities/lamp.svg" },
    { value: "Printer / Scanner", icon: "/icons/Home Office  Study Amenities/printer.svg" },
    { value: "High-speed Internet", icon: "/icons/Home Office  Study Amenities/wifi-high.svg" },
    { value: "Whiteboard / Pinboard", icon: "/icons/Home Office  Study Amenities/chalkboard.svg" },
    // Laundry Room Amenities
    { value: "Washing Machine", icon: "/icons/Laundry Room Amenities/washing-machine.svg" },
    { value: "Dryer", icon: "/icons/dryer.svg" },
    { value: "Laundry Basket", icon: "/icons/Laundry Room Amenities/marketeq--laundry-basket-2.svg" },
    { value: "Iron", icon: "/icons/Laundry Room Amenities/streamline--iron.svg" },
    { value: "Ironing Board", icon: "/icons/Laundry Room Amenities/lucide-lab--ironing-board.svg" },
    { value: "Detergent / Cleaning Supplies", icon: "/icons/Laundry Room Amenities/hand-soap.svg" },
    { value: "Clothesline / Drying Rack", icon: "/icons/Laundry Room Amenities/coat-hanger.svg" },
    { value: "Sink / Utility Basin", icon: "/icons/Laundry Room Amenities/game-icons--sink.svg" },
    // Garage Amenities
    { value: "Parking Space", icon: "/icons/Garage Amenities/car.svg" },
    { value: "Electric Car Charging", icon: "/icons/Garage Amenities/charging-station.svg" },
    { value: "Bike Rack", icon: "/icons/Garage Amenities/bicycle.svg" },
    { value: "Tool Rack", icon: "/icons/Garage Amenities/toolbox.svg" },
    { value: "Storage Shelves", icon: "/icons/Garage Amenities/hugeicons--bookshelf-02.svg" },
    { value: "Workbench", icon: "/icons/Garage Amenities/hammer.svg" },
    { value: "Automatic Door", icon: "/icons/Garage Amenities/door.svg" },
    { value: "Security Camera", icon: "/icons/Garage Amenities/camera.svg" },
    // Basement Amenities
    { value: "Storage Shelves", icon: "/icons/Basement Amenities/hugeicons--bookshelf-02.svg" },
    { value: "Recreation Area", icon: "/icons/Basement Amenities/game-controller.svg" },
    { value: "Home Theater", icon: "/icons/Basement Amenities/projector-screen.svg" },
    { value: "Gym Area", icon: "/icons/Basement Amenities/barbell.svg" },
    { value: "Wine Cellar", icon: "/icons/Basement Amenities/champagne.svg" },
    { value: "Boiler / Utility Systems", icon: "/icons/Basement Amenities/gear.svg" },
    { value: "Workshop", icon: "/icons/Basement Amenities/hammer.svg" },
    { value: "Extra Bedroom", icon: "/icons/Basement Amenities/bed.svg" },
    // Storage Room Amenities
    { value: "Shelving Units", icon: "/icons/Storage Room Amenities/hugeicons--bookshelf-02.svg" },
    { value: "Storage Boxes", icon: "/icons/Storage Room Amenities/archive.svg" },
    { value: "Closet Space", icon: "/icons/Storage Room Amenities/hugeicons--wardrobe-02.svg" },
    { value: "Lockable Cabinets", icon: "/icons/Storage Room Amenities/lock.svg" },
    { value: "Seasonal Item Storage", icon: "/icons/Storage Room Amenities/sun.svg" },
    { value: "Luggage Storage", icon: "/icons/Storage Room Amenities/suitcase.svg" },
    { value: "Cleaning Supplies Area", icon: "/icons/Storage Room Amenities/broom.svg" },
    // Nursery Amenities
    { value: "Crib", icon: "/icons/Nursery Amenities/baby-carriage.svg" },
    { value: "Changing Table", icon: "/icons/Nursery Amenities/first-aid-kit.svg" },
    { value: "Rocking Chair", icon: "/icons/Nursery Amenities/chair.svg" },
    { value: "Baby Monitor", icon: "/icons/Nursery Amenities/octicon--broadcast-24.svg" },
    { value: "Toy Storage", icon: "/icons/Nursery Amenities/puzzle-piece.svg" },
    { value: "Night Light", icon: "/icons/Nursery Amenities/lamp.svg" },
    { value: "Wardrobe for Baby Clothes", icon: "/icons/Nursery Amenities/hoodie.svg" },
    { value: "Soft Play Mat", icon: "/icons/Nursery Amenities/grid-nine.svg" },
];

// Combine all amenities lists
const amenitiesList = [...originalAmenitiesList, ...roomAmenitiesList];

const AmenitiesComponent = ({ amenities = [], className = 'border-t' }) => {
    const [opened, setOpened] = useState(false);

    const getIcon = (amenity) => {
        if (!amenity) return "/icons/air-conditioning.svg";
        
        const normalizedAmenity = amenity.trim();
        
        // Try exact match first
        let found = amenitiesList?.find(item => item.value === normalizedAmenity);
        
        // If not found, try case-insensitive exact match
        if (!found) {
            found = amenitiesList?.find(item => 
                item.value.toLowerCase().trim() === normalizedAmenity.toLowerCase()
            );
        }
        
        // If still not found, try partial match (for variations)
        if (!found) {
            found = amenitiesList?.find(item => {
                const itemValue = item.value.toLowerCase().trim();
                const searchValue = normalizedAmenity.toLowerCase();
                return searchValue.includes(itemValue) || itemValue.includes(searchValue);
            });
        }
        
        // If still not found, try word-by-word matching for common patterns
        if (!found) {
            const words = normalizedAmenity.toLowerCase().split(/\s+/);
            found = amenitiesList?.find(item => {
                const itemWords = item.value.toLowerCase().split(/\s+/);
                // Check if at least 2 words match
                const matchingWords = words.filter(word => 
                    itemWords.some(itemWord => itemWord.includes(word) || word.includes(itemWord))
                );
                return matchingWords.length >= Math.min(2, words.length);
            });
        }
        
        return found ? found.icon : "/icons/air-conditioning.svg"; // Default icon if not found
    };

    // Show all amenities, even if they're not in the list (they'll get a default icon)
    const validAmenities = amenities?.filter(Boolean) || [];
    const visibleAmenities = validAmenities?.slice(0, 10);
    const remainingAmenities = validAmenities?.slice(10);

    return (
        <div className={className.includes('border') ? className : ' ' + className}>
            <div className="flex items-center w-full flex-wrap gap-3 p-4">
                {visibleAmenities.map((amenity, index) => (
                    <div 
                        key={index} 
                        className="flex flex-col items-center justify-center min-w-[80px] max-w-[120px] flex-shrink-0"
                    >
                        <img 
                            src={getIcon(amenity)} 
                            alt={amenity} 
                            className="w-6 h-7 mb-1 object-contain"
                            onError={(e) => {
                                // Fallback to default icon if image fails to load
                                if (e.target.src !== "/icons/air-conditioning.svg") {
                                    e.target.src = "/icons/air-conditioning.svg";
                                }
                            }}
                        />
                        <span className="text-[12px] text-[#000000] text-center break-words leading-tight">{amenity}</span>
                    </div>
                ))}
                {remainingAmenities.length > 0 && (
                    <div className='ml-auto flex-shrink-0'>
                        <div
                            onClick={() => setOpened(true)}
                            className="bg-white border text-[14px] font-semibold leading-[20px] cursor-pointer border-[#ECC506] text-[#ECC506] px-4 py-2 rounded-full whitespace-nowrap"
                        >
                            Show All Amenities
                        </div>
                    </div>
                )}
            </div>
            <Modal
                opened={opened}
                onClose={() => setOpened(false)}
                title="All Amenities"
                size="lg"
            >
                <div className="grid grid-cols-3 gap-4">
                    {validAmenities.map((amenity, index) => (
                        <div key={index} className="flex items-center space-x-2">
                            <img 
                                src={getIcon(amenity)} 
                                alt={amenity} 
                                className="w-6 h-7 object-contain"
                                onError={(e) => {
                                    // Fallback to default icon if image fails to load
                                    if (e.target.src !== "/icons/air-conditioning.svg") {
                                        e.target.src = "/icons/air-conditioning.svg";
                                    }
                                }}
                            />
                            <span className='text-[12px] text-[#000000]'>{amenity}</span>
                        </div>
                    ))}
                </div>
            </Modal>
        </div>
    );
};

export default AmenitiesComponent;