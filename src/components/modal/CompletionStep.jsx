import { Box, Button } from '@mantine/core';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { useNavigate } from 'react-router-dom';
import { BiCheckDouble } from "react-icons/bi";
import { FaArrowRightLong } from "react-icons/fa6";
import classesBtn from '../../styles/Button.module.css';
import { useAuth } from '../../providers/AuthProvider';

const CompletionStep = () => {
    const { closeModal, resetStore } = useOnboardingStore();
    const navigate = useNavigate();
    const { user } = useAuth();


    const handleGoToDashboard = () => {

        resetStore();
        closeModal();
        navigate('/dashboard');
    };

    const handleAddListing = () => {
        resetStore();
        closeModal();
        
        // Navigate based on user role
        const role = user?.role;
        
        if (role === 'developer') {
            navigate('/developer/upload-project');
        } else if (role === 'private-owner' || role === 'owner') {
            navigate('/private-owner/create-listing');
        } else if (role === 'agent') {
            navigate('/agent/add-project');
        } else if (role === 'marketer') {
            navigate('/marketer/upload-project');
        } else {
            // Fallback to dashboard if role doesn't match
            navigate('/dashboard');
        }
    };

    const getCompletionMessage = () => {
        switch (user?.role) {
            case 'private-owner':
                return 'Your account has been successfully set up. You can now manage listings.';
            case 'agent':
                return 'Your account has been successfully set up. You can now manage listings, projects, clients and more.';
            case 'developer':
                return 'Your account has been successfully set up. You can now upload and manage your projects, clients and more on LifeMatch.';
            default:
                return 'Your account has been successfully set up. You can now manage listings.';
        }
    };

    const getAddButtonText = () => {
        const role = user?.role;
        
        if (role === 'developer' || role === 'agent' || role === 'marketer') {
            return 'Add First Project';
        } else if (role === 'private-owner' || role === 'owner') {
            return 'Add First Listing';
        } else {
            return 'Add First Listing'; // Default fallback
        }
    };

    return (
        <Box
            p={30}
            style={{
                display: 'flex',
                alignItems: "center",
                justifyContent: "space-between",
                gap: "20px",
            }}
        >
            <div className='flex-1'>
                <div className='w-[60px] h-[60px] text-white flex items-center justify-center rounded-full bg-[#22C55E]'>
                    <BiCheckDouble className='size-7' />
                </div>

                <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-8'>
                    You are all set!
                </h2>
                <p className='text-[#1E293B] font-[500] text-[16px] leading-6'>
                    {getCompletionMessage()}
                </p>

                <Button
                    styles={{
                        root: {
                            border: "1px solid #10D1FC",
                            background: "#10D1FC",
                            color: "#fff",
                            marginTop: 30
                        }
                    }}
                    fullWidth
                    className={classesBtn.buttonNext}
                    onClick={handleGoToDashboard}
                >
                    Go to Dashboard
                </Button>

                <Button
                    styles={{
                        root: {
                            border: "1px solid #EBFEFF",
                            background: "#EBFEFF",
                            color: "#10D1FC",
                            marginTop: 10
                        }
                    }}
                    fullWidth
                    onClick={handleAddListing}
                    rightSection={<FaArrowRightLong />}
                >
                    {getAddButtonText()}
                </Button>
            </div>
            <div className='flex-1'>
                <img src="/images/completion-img.png" alt="" />
            </div>
        </Box>
    );
};

export default CompletionStep;
