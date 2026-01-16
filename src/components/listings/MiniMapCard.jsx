import { Select } from '@mantine/core';
import { useState } from 'react';
import { IoChevronDown } from "react-icons/io5";

export default function MiniMapCard() {
    const [selectedMetric, setSelectedMetric] = useState('Performance Metrics');

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-sm mx-auto">
            {/* Property Image */}
            <div className="relative h-48 bg-gradient-to-br from-orange-300 to-blue-400">
                <img
                    src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2075&q=80"
                    alt="Luxury Modern Villa"
                    className="w-full h-full object-cover"
                />
                {/* For Sale Badge */}
                <div className="absolute top-4 right-4">
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        For Sale
                    </span>
                </div>
            </div>

            {/* Property Details */}
            <div className="p-4">
                {/* Header with Title and Select */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 mr-4">
                        <h2 className="text-lg font-semibold text-gray-900 mb-1">
                            Luxury Modern Villa in Herzliya Pituach
                        </h2>
                    </div>
                    <div className="flex-shrink-0">
                        <Select
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            data={[
                                'Performance Metrics',
                                'Price History',
                                'Market Analysis',
                                'Rental Yield',
                                'Investment ROI'
                            ]}
                            value={selectedMetric}
                            onChange={setSelectedMetric}
                            size="sm"
                            styles={{
                                input: {
                                    fontSize: '12px',
                                    padding: '4px 8px',
                                    minHeight: '28px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                },
                                dropdown: {
                                    fontSize: '12px',
                                },
                            }}
                            className="w-36"
                        />
                    </div>
                </div>

                {/* Location */}
                <div className="flex items-center mb-4">
                    <svg className="w-4 h-4 text-blue-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-gray-600">
                        Marina Boulevard 15, Herzliya Pituach
                    </span>
                </div>

                {/* Price */}
                <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-gray-900">$15,000,000</span>
                    <span className="text-sm text-gray-500">Per Sale</span>
                </div>

                {/* Property Features */}
                <div className="flex justify-between items-center text-sm text-gray-600">
                    <div className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 21l4-4 4 4M8 3l4 4 4-4" />
                        </svg>
                        4 Bed
                    </div>
                    <div className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10v11M20 10v11" />
                        </svg>
                        3 Bath
                    </div>
                    <div className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4a1 1 0 011-1h4M4 8l4-4M4 8h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V8z" />
                        </svg>
                        3,720 sqm
                    </div>
                </div>
            </div>
        </div>
    );
}