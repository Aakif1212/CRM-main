// components/modal/DeleteUsersModal.js
import React from "react";
import { Modal, Group } from "@mantine/core";
import { FaRegTrashCan } from "react-icons/fa6";

const DeleteUsersModal = ({ opened, onClose, onConfirm, usersCount, isLoading }) => {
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
          <div className="bg-[#FEE2E2] size-10 border border-[#FF383C] rounded-full mb-2 flex items-center justify-center">
            <FaRegTrashCan className="w-5 h-5 text-[#EF4444]" />
          </div>
          <h2 className="text-lg font-bold text-gray-800 text-start">
            Delete User{usersCount > 1 ? 's' : ''}
          </h2>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-[#475569]">
          Are you sure you want to delete {usersCount} user{usersCount > 1 ? 's' : ''}?
          This action cannot be undone.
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
            className="bg-[#EF4444] hover:bg-[#DC2626] disabled:bg-[#FCA5A5] text-white text-[14px] py-2 px-5 rounded-full"
          >
            {isLoading ? "Deleting..." : "Yes, Delete"}
          </button>
        </Group>
      </div>
    </Modal>
  );
};

export default DeleteUsersModal;