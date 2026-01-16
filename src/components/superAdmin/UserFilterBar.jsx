import React, { useEffect, useState, useMemo } from 'react';
import { Search, Mail, Power, Trash2 } from 'lucide-react';
import { Button, TextInput } from '@mantine/core';
import { BiUserPlus } from 'react-icons/bi';
import FilterTab from './UserFilterTab';
import classes from '../../styles/Demo.module.css';
import classesBtn from '../../styles/Button.module.css';

const UserFilterBar = ({
    totalUsers,
    selectedCount,
    onSelectionAction,
    onAddUser,
    onFilterChange,
    currentFilters,
    roleCounts = {},
    areSelectedUsersActive = false,
    areSelectedUsersInactive = false,
}) => {
    const [searchValue, setSearchValue] = useState(currentFilters?.search || '');

    // Extract count values for dependency tracking
    const allCount = roleCounts.all ?? 0;
    const developerCount = roleCounts.developer ?? 0;
    const agentCount = roleCounts.agent ?? 0;
    const ownerCount = roleCounts['private-owner'] ?? 0;
    const marketerCount = roleCounts.marketer ?? 0;
    const userCount = roleCounts.user ?? 0;

    // Role tabs with dynamic counts from API roleCounts - memoized to prevent re-renders when counts haven't changed
    const roles = useMemo(() => [
        { label: 'All Users', value: 'all', count: allCount || totalUsers || 0 },
        { label: 'Developers', value: 'developer', count: developerCount },
        { label: 'Marketer', value: 'marketer', count: marketerCount },
        // { label: 'Agencies', value: 'agency', count: roleCounts.agency || 0 },
        { label: 'Agents', value: 'agent', count: agentCount },
        { label: 'Owners', value: 'private-owner', count: ownerCount },
        // { label: 'Marketing Companies', value: 'marketing', count: roleCounts.marketing || 0 },
        { label: 'Website Users', value: 'website-users', count: userCount },
        
    ], [allCount, developerCount, agentCount, ownerCount, userCount, totalUsers]);

    // Debounced search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchValue !== currentFilters?.search) {
                onFilterChange({
                    search: searchValue,
                    role: currentFilters?.role,
                });
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [searchValue]);

    // Sync search value with URL changes
    useEffect(() => {
        if (currentFilters?.search !== searchValue) {
            setSearchValue(currentFilters?.search || '');
        }
    }, [currentFilters?.search]);

    const handleRoleChange = (role) => {
        onFilterChange({
            search: currentFilters?.search,
            role,
        });
    };



    return (
        <div className="bg-white rounded-xl drop-shadow-sm border border-[#E5E7EB]">
            {/* Header */}
            <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-[#1E293B]">Users</h2>
                    <span className="w-5 h-5 flex items-center justify-center mt-1 font-semibold border rounded-full border-[#CBD5E1] text-[#475569] text-[10px] leading-4">
                        {allCount || totalUsers || 0}
                    </span>
                    <div className="relative ">
                        <TextInput
                             placeholder={ 'Search users...'}
                            value={searchValue}
                            styles={{
                                input: {
                                    paddingLeft: 46,
                                    height: 30,
                                    paddingTop: 0,
                                    paddingBottom: 0,
                                    width: '600px',
                                    maxWidth: '100%',
                                     paddingRight:48,
                                    
                                },
                            }}
                            radius="xl"
                            leftSection={
                                <div className="bg-[#10D1FC] w-7 h-7 rounded-full flex items-center justify-center absolute right-3 left-3 top-1/2 -translate-y-1/2">
                                    <Search className="w-4 h-4 text-[#FFFFFF] pointer-events-none z-10 " />
                                </div>
                            }
                            onChange={(e) => setSearchValue(e.target.value)}
                            classNames={classes}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Selection Actions */}
                    {selectedCount > 0 && (
                        <div className="flex items-center gap-3 mr-4 animate-in fade-in duration-200">
                            {/* Email Button */}
                            <button
                                onClick={() => onSelectionAction('email')}
                                className="w-8 h-8 flex items-center justify-center rounded-full border border-[#FACC15] bg-[#FEFCE8] text-[#FACC15] hover:bg-[#FDE68A] transition-colors"
                                title="Send Email"
                            >
                                <Mail className="w-5 h-5" />
                            </button>

                            {/* Activate/Deactivate Button */}
                            {areSelectedUsersActive ? (
                                <button
                                    onClick={() => onSelectionAction('deactivate')}
                                    className="w-8 h-8 flex items-center justify-center rounded-full border border-[#EF4444] bg-[#FEF2F2] text-[#EF4444] hover:bg-[#FCA5A5] transition-colors"
                                    title="Deactivate"
                                >
                                    <Power className="w-5 h-5" />
                                </button>
                            ) : (
                                <button
                                    onClick={() => onSelectionAction('activate')}
                                    className="w-8 h-8 flex items-center justify-center rounded-full border border-[#22C55E] bg-[#ECFDF5] text-[#22C55E] hover:bg-[#BBF7D0] transition-colors"
                                    title="Activate"
                                >
                                    <Power className="w-5 h-5" />
                                </button>
                            )}

                            {/* Delete Button */}
                            <button
                                onClick={() => onSelectionAction('delete')}
                                className="w-8 h-8 flex items-center justify-center rounded-full border border-[#EF4444] bg-[#FEF2F2] text-[#EF4444] hover:bg-[#FCA5A5] transition-colors"
                                title="Delete"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>

                            <div className="w-px h-6 bg-gray-200" />
                        </div>
                    )}

                    {/* Search Bar */}
                   

                    {/* Add User Button */}
                    <Button
                        onClick={onAddUser}
                        styles={{
                            root: {
                                border: '1px solid #10D1FC',
                                background: '#10D1FC',
                                color: '#fff',
                                height: '38px',
                            },
                        }}
                        className={classesBtn.buttonNext}
                        leftSection={<BiUserPlus className="size-6" />}
                    >
                        Add New
                    </Button>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center justify-between gap-2 p-3 overflow-x-auto">
                {roles.map((role) => (
                    <FilterTab
                        key={role.value}
                        label={role.label}
                        count={role.count}
                        isActive={currentFilters?.role === role.value}
                        onClick={() => handleRoleChange(role.value)}
                    />
                ))}
            </div>
        </div>
    );
};

export default UserFilterBar;