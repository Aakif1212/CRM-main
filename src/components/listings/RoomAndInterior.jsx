import React, { useState } from 'react';
import AmenitiesComponent from '../shared/AmenitiesComponent';
import { IconPencil } from '@tabler/icons-react';

const RoomAndInterior = ({ rooms = [], setActiveStep }) => {
    // Take the first 3 rooms, or fewer if less than 3 are available
    const displayRooms = rooms.slice(0, 3);

    // State to track which room's amenities to show (default to first room)
    const [activeRoomIndex, setActiveRoomIndex] = useState(0);

    // Placeholder image with consistent aspect ratio
    const placeholderImage = 'https://via.placeholder.com/400x300';

    // Ensure 3 slots in the grid, filling with placeholders if needed
    const gridRooms = [...displayRooms, ...Array(3 - displayRooms.length).fill({})].slice(0, 3);


    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mb-3">
            <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                    <h3 className="text-[22px] font-bold text-[#1E293B]">Room & Interior</h3>
                </div>

                <button
                    onClick={() => setActiveStep(4)}
                    type="button"
                    className="flex items-center gap-2 text-[#01A3FE]  transition-colors"
                >
                    <IconPencil size={18} />
                    <span className="text-sm font-medium">Edit</span>
                </button>
            </div>
            <div className="grid grid-cols-3 h-[250px] space-x-3 mb-4">
                {gridRooms.map((room, index) => (
                    <div
                        key={index}
                        className={`relative overflow-hidden cursor-pointer transition-opacity ${
                            activeRoomIndex === index && room.roomType ? 'opacity-100' : 'opacity-70 hover:opacity-90'
                        }`}
                        onClick={() => room.roomType && setActiveRoomIndex(index)}
                    >
                        {room?.roomImages && (
                            <img
                                src={room.roomImages?.[0] || placeholderImage}
                                alt={room.roomType}
                                className="w-full h-full object-cover rounded-[11px]"
                            />
                        )}
                        {room.roomType && (
                            <div className="absolute bottom-2 left-2 bg-[#10D1FC] text-white px-5 py-1 rounded-full text-[16px]">
                                {room.roomType}
                            </div>
                        )}
                    </div>
                ))}
            </div>
            <AmenitiesComponent
                amenities={displayRooms[activeRoomIndex]?.roomAmenities ?? []}
                className="border-t border-[#CBD5E1] mt-6"
            />
        </div>
    );
};

export default RoomAndInterior;