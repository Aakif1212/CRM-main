import { Group, Stack, TextInput, Button, Select } from "@mantine/core";
import { useForm } from "@mantine/form";
import React from "react";
import { useModal } from "../../hooks/useModal";
import classes from "../../styles/Demo.module.css";
import { IoChevronDown } from "react-icons/io5";

const roomTypeData = [
  "Master Bedroom",
  "Guest Room",
  "Child Room",
  "Bedroom",
  "Bathroom",
  "Kitchen",
  "Dining Room",
  "Living Room",
  "Study",
  "Laundry Room",
  "Garage",
  "Basement",
  "Storage Room",
  "Nursery",
];

const AddRoom = ({ onAddRoom }) => {
  const { closeCreateListingModal } = useModal();
  const addRoomForm = useForm({
    initialValues: {
      roomType: "",
      roomName: "",
    },
    validate: {
      roomType: (value) =>
        value.trim().length > 0 ? null : "Room type is required",
    },
  });

  const onSubmit = (e) => {
    e.preventDefault();
    const validation = addRoomForm.validate();
    if (validation.hasErrors) return;
    const { roomType, roomName } = addRoomForm.values;
    if (typeof onAddRoom === "function") {
      onAddRoom({
        roomType,
        roomName,
        amenities: [
          { id: 1, name: "Bed" },
          { id: 2, name: "Lamps" },
          { id: 3, name: "AC" },
          { id: 4, name: "Mirror" },
          { id: 5, name: "Mattress" },
          { id: 6, name: "Curtains" },
          { id: 7, name: "Heater" },
          { id: 8, name: "Washroom" },
          { id: 9, name: "Wardrobe" },
        ],
        directionsAndView: [
          {
            direction: "North",
            views: [
              { id: "sea_view", name: "Sea View", images: [] },
              { id: "beach", name: "Beach", images: [] },
              { id: "city", name: "City", images: [] },
              { id: "buildings", name: "Buildings", images: [] },
              { id: "garden", name: "Garden", images: [] },
              { id: "balcony", name: "Balcony", images: [] },
              { id: "park", name: "Park", images: [] },
              { id: "church", name: "Church", images: [] },
              { id: "market", name: "Market", images: [] },
              { id: "river", name: "River", images: [] },
              { id: "seaview", name: "Sea view", images: [] },
              { id: "other", name: "Other", images: [] },
            ],
          },
          {
            direction: "East",
            views: [
              { id: "garden", name: "Garden", images: [] },
              { id: "balcony", name: "Balcony", images: [] },
              { id: "church", name: "Church", images: [] },
              { id: "market", name: "Market", images: [] },
              { id: "other", name: "Other", images: [] },
            ],
          },
          {
            direction: "South",
            views: [
              { id: "seaview", name: "Sea view", images: [] },
              { id: "buildings", name: "Buildings", images: [] },
              { id: "other", name: "Other", images: [] },
            ],
          },
          {
            direction: "West",
            views: [
              { id: "mountains", name: "Mountains", images: [] },
              { id: "park", name: "Park", images: [] },
              { id: "other", name: "Other", images: [] },
            ],
          },
        ],
      });
    }
    closeCreateListingModal();
  };

  return (
    <>
      <form autoComplete="on" onSubmit={onSubmit}>
        <Stack gap="lg" mt={10}>
          <Select
            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
            label="Room Type"
            classNames={classes}
            withAsterisk
            data={roomTypeData}
            radius="xl"
            placeholder="e.g., Living Room, Bedroom, Kitchen, Bathroom"
            size="lg"
            searchable
            nothingFoundMessage="No options"
            comboboxProps={{ withinPortal: true }}
            {...addRoomForm.getInputProps("roomType")}
            styles={{
              label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
              input: { padding: '10px 12px', paddingLeft: 36 },
            }}
          />
          <TextInput
            label={<p>Room Name <span className="font-medium text-brand-muted">(Optional)</span></p>}
            classNames={classes}
            placeholder="Give your room a custom name"
            radius="xl"
            size="lg"
            {...addRoomForm.getInputProps("roomName")}
            styles={{
              label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
              input: { padding: '10px 12px', paddingLeft: 36 },
            }}
          />
          <Group justify="right " mt="md">
            <Button
              variant="default"
              radius="xl"
              size="lg"
              className="!border-brand-gray transition-colors !text-black hover:!bg-brand-gray/50"
              onClick={() => closeCreateListingModal()}
            >
              Cancel
            </Button>

            <Button
              variant="default"
              radius="xl"
              size="lg"
              className="hover:!bg-white hover:!text-primary !bg-primary !text-white  !border-primary !transition-colors"
              type="submit"
            >
              Continue
            </Button>
          </Group>
        </Stack>
      </form>
    </>
  );
};

export default AddRoom;
