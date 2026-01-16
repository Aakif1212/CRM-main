import React, { memo, useCallback } from 'react';
import { FaList } from "react-icons/fa";
import { HiOutlineMap } from "react-icons/hi";
import { MdOutlineViewColumn } from "react-icons/md";

const ViewToggle = ({ currentView, onViewChange, activeTab, className = "" }) => {
    const handleListClick = useCallback(() => {
        onViewChange('list');
    }, [onViewChange]);

    const handleMapClick = useCallback(() => {
        onViewChange('map');
    }, [onViewChange]);

    const handleSplitClick = useCallback(() => {
        onViewChange('split');
    }, [onViewChange]);

    return (
        <div className={`flex bg-[#F1F5F9]   px-2 py-1 rounded-3xl items-center gap-2 ${className}`} style={{ willChange: 'auto' }}>
            <button
                onClick={handleListClick}
                className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ease-in-out font-normal ${currentView === 'list'
                    ? 'bg-white '
                    : ''
                    }`}
                style={{ fontFamily: 'inherit' }}
            >
                <FaList size={13} className={`transition-colors duration-200 ${currentView === "list" ? "text-[#10D1FC]" : "text-[#475569]"}`} />
                <span className={`text-[12px] transition-colors duration-200 ${currentView === 'list'
                    ? 'text-[#1E293B] font-bold'
                    : 'text-[#475569] font-bold'
                    }`}>List View</span>
            </button>

            {activeTab !== 'drafts' && (
                <button
                    onClick={handleMapClick}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ease-in-out font-normal ${currentView === 'map'
                        ? 'bg-white '
                        : ''
                        }`}
                    style={{ fontFamily: 'inherit' }}
                >
                    <HiOutlineMap size={16} className={`transition-colors duration-200 ${currentView === "map" ? "text-[#10D1FC]" : "text-[#475569]"}`} />
                    <span className={`text-[12px] transition-colors duration-200 ${currentView === 'map'
                        ? 'text-[#1E293B] font-bold'
                        : 'text-[#475569] font-bold'
                        }`}>Map View</span>
                </button>
            )}

            {activeTab !== 'drafts' && (
                <button
                    onClick={handleSplitClick}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ease-in-out font-normal ${currentView === 'split'
                        ? 'bg-white '
                        : ''
                        }`}
                    style={{ fontFamily: 'inherit' }}
                >
                    <MdOutlineViewColumn size={16} className={`transition-colors duration-200 ${currentView === "split" ? "text-[#10D1FC]" : "text-[#475569]"}`} />
                    <span className={`text-[12px] transition-colors duration-200 ${currentView === 'split'
                        ? 'text-[#1E293B] font-bold'
                        : 'text-[#475569] font-bold'
                        }`}>Split View</span>
                </button>
            )}
        </div>
    );
};

export default memo(ViewToggle);

