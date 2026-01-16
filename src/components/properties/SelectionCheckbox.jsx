const SelectionCheckbox = ({ isSelected, onSelect, showCheckboxes }) => {
    if (!showCheckboxes && !isSelected) return null;
    if (!onSelect) return null;

    const handleClick = (e) => {
        e.stopPropagation(); // Prevent card click event
        if (onSelect) {
            onSelect();
        }
    };

    return (
        <div className="absolute top-3 left-3 z-20">
            {isSelected ? (
                <div 
                    onClick={handleClick}
                    className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-md cursor-pointer hover:bg-blue-600 transition-all"
                >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            ) : (
                <div 
                    onClick={handleClick}
                    className="w-6 h-6 bg-white/90 border-2 border-gray-300 rounded-full cursor-pointer hover:border-blue-400 transition-all"
                />
            )}
        </div>
    );
};

export default SelectionCheckbox;

