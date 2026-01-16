// components/modal/ActivateUsersModal.js
import React from "react";
import { Modal, Group } from "@mantine/core";
import { Power } from "lucide-react";

const ActivateUsersModal = ({
  opened,
  onClose,
  onConfirm,
  usersCount,
  action,
  isLoading
}) => {
  const isActivating = action === 'activate';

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
        <div className="">
          <div className={`size-10 rounded-full mb-2 border border-[#CBD5E1] flex items-center justify-center ${isActivating ? 'bg-[#ECFDF5] border-[#21C45D]' : 'bg-[#FEF2F2] border-[#EF4444]'
            }`}>
            <Power className={`w-5 h-5 ${isActivating ? 'text-[#22C55E]' : 'text-[#EF4444]'
              }`} />
          </div>
          <h2 className="text-lg font-bold text-gray-800 text-start">
            {isActivating ? 'Activate' : 'Deactivate'} User{usersCount > 1 ? 's' : ''}
          </h2>
        </div>
      }
    >
      <div className="space-y-2">
        <p className="text-[#475569]">
          Are you sure you want to {isActivating ? 'activate' : 'deactivate'} {' '}
          {usersCount === 1 ? 'this user' : `all ${usersCount} selected users`}?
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
            onClick={() => onConfirm(isActivating)}
            disabled={isLoading}
            className={`${isActivating
                ? 'bg-[#22C55E] hover:bg-[#16A34A] disabled:bg-[#86EFAC]'
                : 'bg-[#EF4444] hover:bg-[#DC2626] disabled:bg-[#FCA5A5]'
              } text-white text-[14px] py-2 px-5 rounded-full`}
          >
            {isLoading ? 'Processing...' : `Yes, ${isActivating ? 'Activate' : 'Deactivate'}`}
          </button>
        </Group>
      </div>
    </Modal>
  );
};

export default ActivateUsersModal;