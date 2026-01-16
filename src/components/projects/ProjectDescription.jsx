import { IconPencil } from '@tabler/icons-react';

const ProjectDescription = ({ description = '', setActiveStep }) => {
    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mb-3">
            <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                    <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                    <h3 className="text-[22px] font-bold text-[#1E293B]">Description</h3>
                </div>

                <button
                    onClick={() => setActiveStep(2)}
                    type="button"
                    className="flex items-center gap-2 text-[#01A3FE]  transition-colors"
                >
                    <IconPencil size={18} />
                    <span className="text-sm font-medium">Edit</span>
                </button>
            </div>
            <div>
                <p className="font-[400] text-[16px] leading-[24px] text-[#000000]">
                    {description || 'No description available.'}
                </p>

            </div>
        </div>
    );
};

export default ProjectDescription;