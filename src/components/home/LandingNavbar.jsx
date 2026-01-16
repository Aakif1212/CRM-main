import { useModal } from "../../hooks/useModal";
import NavButton from "./NavButton";

const LandingNavbar = () => {
    const { openAuthModal } = useModal();

    const handleHowItWorksClick = () => {
        const videoSection = document.getElementById('video-section');
        if (videoSection) {
            videoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <nav className='sticky top-0 left-0 right-0 z-[130] bg-white md:bg-gradient-to-b from-[#1BF1FB] to-[#01A3FE] py-2 md:py-3  md:shadow-md  px-4 md:px-4 xl:px-12'>
            <div className='flex justify-between items-center'>
                <div className='flex items-center cursor-pointer space-x-2'>
                    <img src={"/images/logo.png"} alt='Logo' className='w-10 h-10' />
                    <span translate="no" className='text-white text-[20px] font-bold'>LifeMatch.</span>
                </div>
                <div className=' flex items-center gap-5'>
                    {/* Previous functionality: onClick={() => openOnboardingModal({}, "How LifeMatch Works")} */}
                    <NavButton 
                        title="How it works" 
                        onClick={handleHowItWorksClick}
                    />
                    <NavButton title="Sign Up" onClick={() => openAuthModal('role_selection', {}, 'Choose an Account Type')} />
                    <NavButton title="Log In" onClick={() => openAuthModal('login', {}, 'Welcome back!')} />
                </div>
            </div>
        </nav>
    );
};

export default LandingNavbar