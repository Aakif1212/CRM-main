import React from 'react';
import clsx from 'clsx';

const UserFilterTab = React.memo(({ label, count, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap',
                isActive
                    ? 'bg-[#10D1FC] text-white rounded-full'
                    : ' bg-white text-[#475569] hover:bg-gray-100'
            )}
        >
            <span className="font-medium">{label}</span>
            <span
                className={clsx(
                    ' w-6 h-6 flex items-center justify-center text-[10px] rounded-full font-bold',
                    isActive ? 'bg-cyan-500 text-white' : 'bg-[#CBD5E1] text-[#475569]'
                )}
            >
                {count}
            </span>
        </button>
    );
});

UserFilterTab.displayName = 'UserFilterTab';

export default UserFilterTab;



