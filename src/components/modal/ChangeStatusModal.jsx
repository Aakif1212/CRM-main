import React from "react";
import { Modal, Group } from "@mantine/core";
import { HiOutlineInformationCircle } from "react-icons/hi2";

const ChangeStatusModal = ({ opened, onClose, onConfirm, currentStatus, newStatus, listingType = 'listing', isLoading }) => {
  const getStatusLabel = (status) => {
    return status || 'current status';
  };

  const getTypeLabel = () => {
    return listingType === 'project' ? 'project' : 'listing';
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="md"
      radius="lg"
      styles={{
        root: { padding: '0px' },
        body: { padding: '4px' },
        title: { padding: '0px 0px 0px 0px' },
        content: { padding: '16px' },
      }}
      title={
        <div>
          <div className="bg-blue-50 size-10 border border-blue-200 rounded-full mb-2 flex items-center justify-center">
            <HiOutlineInformationCircle className="w-5 h-5 text-blue-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-800 text-start">
            Change Status
          </h2>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-[#475569]">
          Are you sure you want to change this {getTypeLabel()}'s status from <span className="font-semibold">{getStatusLabel(currentStatus)}</span> to <span className="font-semibold">{getStatusLabel(newStatus)}</span>?
        </p>

        <Group justify="end">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="border border-[#CBD5E1] hover:border-[#475569] text-[14px] text-[#475569] py-2 px-5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-[14px] py-2 px-5 rounded-full"
          >
            {isLoading ? "Changing..." : "Yes, Change"}
          </button>
        </Group>
      </div>
    </Modal>
  );
};

export default ChangeStatusModal;

