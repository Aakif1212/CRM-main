import React from "react";
import { Modal, Group } from "@mantine/core";
import { HiOutlineExclamationTriangle } from "react-icons/hi2";

const DiscardConfirmationModal = ({ opened, onClose, onConfirm, listingType = 'listing', isLoading }) => {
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
          <div className="bg-red-50 size-10 border border-red-200 rounded-full mb-2 flex items-center justify-center">
            <HiOutlineExclamationTriangle className="w-5 h-5 text-red-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-800 text-start">
            Discard {listingType === 'project' ? 'Project' : 'Listing'}
          </h2>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-[#475569]">
          Are you sure you want to discard this {getTypeLabel()}? This action cannot be undone.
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
            className="bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white text-[14px] py-2 px-5 rounded-full"
          >
            {isLoading ? "Discarding..." : "Yes, Discard"}
          </button>
        </Group>
      </div>
    </Modal>
  );
};

export default DiscardConfirmationModal;

