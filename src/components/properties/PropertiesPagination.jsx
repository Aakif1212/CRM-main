import React from 'react';
import { Pagination as MantinePagination } from '@mantine/core';

const PropertiesPagination = ({
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    itemLabel = 'Items', // Dynamic label: 'Listings', 'Projects', 'Drafts', etc.
}) => {
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    return (
        <div className="flex items-center justify-between px-6 py-4">
            <div className="text-sm text-gray-600">
                Showing <span className="font-medium">{startItem}-{endItem}</span> of <span className="font-medium">{totalItems}</span> {itemLabel}
            </div>

            <div className="flex items-center gap-4">
                <MantinePagination
                    value={currentPage}
                    onChange={onPageChange}
                    total={totalPages}
                    color="#10D1FC"
                    radius="md"
                    withEdges
                    styles={{
                        control: {
                            borderColor: '#e5e7eb',
                            '&[data-active]': {
                                backgroundColor: '#10D1FC',
                                borderColor: '#10D1FC',
                                color: 'white',
                            },
                            '&:hover:not([data-active])': {
                                backgroundColor: '#f3f4f6',
                            },
                        },
                    }}
                />

                {totalPages > 1 && (
                    <button
                        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${currentPage === totalPages
                                ? 'text-gray-300 cursor-not-allowed'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                    >
                        Next
                    </button>
                )}
            </div>
        </div>
    );
};

export default PropertiesPagination;

