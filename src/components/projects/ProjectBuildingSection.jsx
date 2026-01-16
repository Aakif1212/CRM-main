import { IconPencil } from "@tabler/icons-react";
import AmenitiesComponent from "../shared/AmenitiesComponent";
import { Accordion } from "@mantine/core";

const ProjectBuildingSection = ({ buildings = [], setActiveStep }) => {
    if (!buildings || buildings.length === 0) {
        return null;
    }


    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mt-3">


            <Accordion
                variant="separated"
                style={{

                    border: "none"
                }}
            >
                {buildings.map((building, index) => (
                    <Accordion.Item key={building.id || index} value={building.buildingName}>
                        <Accordion.Control style={{
                            background: "white",
                            border: "none",
                        }}>
                            <div className=" flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                                    <h3 className="text-[22px] font-bold text-[#1E293B]">{building.buildingName}</h3>
                                </div>
                                {setActiveStep && (
                                    <button
                                        onClick={() => setActiveStep(3)}
                                        className="flex items-center gap-2 text-[#10D1FC] text-[14px] font-medium hover:text-[#0EA8D0] transition-colors"
                                    >
                                        <IconPencil size={16} />
                                        Edit
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-8 gap-4 p-4 bg-white border-b border-[#E2E8F0]">
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Total Units</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.totalUnits}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Floor</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.totalFloors}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Property Type</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.buildingType}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Country</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.country}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">City</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.city}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Street</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.streetAddress}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Street Number</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.streetNumber}</p>
                                </div>
                                <div>
                                    <p className="text-[#6B7280] font-[400] text-[14px]">Neighbourhood</p>
                                    <p className="text-[#1E293B] font-semibold text-[14px] truncate">{building.neighborhood}</p>
                                </div>
                            </div>
                        </Accordion.Control>
                        <Accordion.Panel style={{
                            border: "none"
                        }}>
                            {/* Basic Information Grid */}


                            {/* Facilities Grid */}
                            <div className="grid grid-cols-4 gap-4 p-4 border-b border-[#E2E8F0]">
                                {building.hasElevator && (
                                    <div>
                                        <p className="text-[#6B7280] font-[400] text-[14px]">Elevator</p>
                                        <p className="text-[#1E293B] font-semibold text-[14px]">
                                            Yes ({building.elevatorQuantity} quantity)
                                        </p>
                                    </div>
                                )}
                                {building.hasStorageRoom && (
                                    <div>
                                        <p className="text-[#6B7280] font-[400] text-[14px]">Storage Room</p>
                                        <p className="text-[#1E293B] font-semibold text-[14px]">
                                            Yes ({building.storageQuantity} quantity)
                                        </p>
                                    </div>
                                )}
                                {building.hasParking && (
                                    <div>
                                        <p className="text-[#6B7280] font-[400] text-[14px]">Parking</p>
                                        <p className="text-[#1E293B] font-semibold text-[14px]">
                                            Yes ({building.parkingQuantity})
                                        </p>
                                    </div>
                                )}
                                {building.hasAccessibilityFeatures && building.accessibilityFeatures && (
                                    <div className="">
                                        <p className="text-[#6B7280] font-[400] text-[14px]">Accessibility Features</p>
                                        <p className="text-[#1E293B] font-semibold text-[14px]">
                                            {building.accessibilityFeatures.join(', ')}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Amenities Section */}
                            {(
                                <AmenitiesComponent
                                    amenities={building.amenities}
                                    className="border-t border-[#E2E8F0]"
                                />
                            )}
                        </Accordion.Panel>
                    </Accordion.Item>
                ))}
            </Accordion>
        </div>
    );
};

export default ProjectBuildingSection;