import React from 'react';
import { Select } from '@mantine/core';
import { IoChevronDown } from 'react-icons/io5';
import { HiOutlineMail } from 'react-icons/hi';
import { HiCheckCircle } from 'react-icons/hi2';
import { FaRegTrashCan } from 'react-icons/fa6';

const BulkActionsBar = ({
    selectedCount,
    totalCount,
    itemType,
    onClearSelection,
    onSelectAll,
    onShare,
    onDelete,
    isAllSelected,
    showStatusDropdown = false,
    onStatusChange = null,
    onSendEmail = null,
    leftOffset = '100px',
    role = 'superadmin' // Add role prop to determine if Send Email should be shown
}) => {
    if (selectedCount === 0) {
        return null;
    }

    return (
        <div className={`fixed bottom-0 right-0 rounded-xl z-50 bg-white shadow-lg`} style={{ left: leftOffset }}>
            <div className="w-full max-w-full h-[68px]  border-t rounded-xl border-gray-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onClearSelection}
                        className="w-8 h-8 rounded-lg bg-[#10D1FC] hover:bg-[#0EBDE5] flex items-center justify-center transition-colors shadow-sm"
                        title="Clear selection"
                    >
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <div className="h-6 w-px bg-gray-300"></div>
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (onSelectAll) {
                                onSelectAll();
                            }
                        }}
                        className="flex items-center gap-2.5 cursor-pointer group bg-transparent border-none p-0"
                        type="button"
                    >
                        <div className={`w-5 h-5 flex items-center justify-center transition-all ${
                            isAllSelected 
                                ? 'bg-[#10D1FC] rounded' 
                                : 'bg-white border-2 border-gray-300 rounded-full hover:border-[#10D1FC]'
                        }`}>
                            {isAllSelected && (
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                        </div>
                        <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">
                            Select All
                        </span>
                    </button>
                    <div className="text-sm font-semibold">
                        <span className="text-[#10D1FC]">{selectedCount}</span>
                        <span className="text-gray-600"> / {totalCount} {itemType}{selectedCount !== 1 ? 's' : ''} selected</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* Send Email button - Only show for superadmin */}
                    {role === 'superadmin' && onSendEmail && (
                        <button
                            onClick={onSendEmail}
                            className="flex items-center gap-2 px-4 py-2 border-2 border-orange-500 rounded-full hover:bg-orange-50 transition-all"
                        >
                            <HiOutlineMail className="w-4 h-4 text-orange-500" />
                            <span className="text-sm font-semibold text-orange-500">Send Email</span>
                        </button>
                    )}
                    {showStatusDropdown && onStatusChange && (
                        <Select
                            rightSection={<IoChevronDown size={14} className="text-green-500" />}
                            data={[
                               { value: 'published', label: 'Published' },
        { value: 'draft', label: 'Draft' },
        { value: 'in_review', label: 'In Review' },
                            ]}
                            placeholder="Status"
                            onChange={onStatusChange}
                            styles={{
                                input: {
                                    border: '2px solid #22C55E',
                                    borderRadius: '9999px',
                                    padding: '8px 16px',
                                    paddingLeft: '30px',
                                    fontSize: '14px',
                                    color: '#22C55E',
                                    fontWeight: 600,
                                    backgroundColor: 'white',
                                    height: 'auto',
                                    minHeight: 'auto',
                                    lineHeight: '1.25rem',
                                    width: '140px',
                                },
                                rightSection: {
                                    pointerEvents: 'none',
                                    marginRight: '4px',
                                },
                                leftSection: {
                                    marginLeft: '4px',
                                },
                                placeholder: {
                                    color: '#22C55E',
                                },
                            }}
                            leftSection={<HiCheckCircle size={16} className="text-green-500" />}
                            classNames={{
                                input: 'text-green-500',
                            }}
                        />
                    )}
                    <button
                        onClick={onDelete}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-red-500 rounded-full hover:bg-red-50 transition-all"
                    >
                        <FaRegTrashCan className="w-4 h-4 text-red-500" />
                        <span className="text-sm font-semibold text-red-500">Delete</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BulkActionsBar;

