import { BottomCarousel } from "../../components/home/BottomCarousel"
import CTASection from "../../components/home/CTASection"
import FeaturesSection from "../../components/home/FeaturesSection"
import HeroSection from "../../components/home/HeroSection"
import LandingFooter from "../../components/home/LandingFooter"
import LandingNavbar from "../../components/home/LandingNavbar"
import Reviews from "../../components/home/Reviews"
import SectionHeader from "../../components/home/SectionHeader"
import StorySection from "../../components/home/StorySection"
import UserTypeCards from "../../components/home/UserTypeCards"
import VideoSection from "../../components/home/VideoSection"
import { userTypeCards } from "../../constants"



const LandingPage = () => {
    return (
        <div className=' flex flex-col'>
            <LandingNavbar />
            <HeroSection />
            <SectionHeader title='Your All-in-One' description='Real Estate Solution' />
            <FeaturesSection />
            <SectionHeader title='Choose Your Path' description='Tailored Solution For Every Step of property provider' increaseBottomSpace={true} />
            <UserTypeCards cards={userTypeCards} />
            <VideoSection />
            <StorySection />
            <Reviews />
            <CTASection />
            <BottomCarousel />
            <LandingFooter />
        </div>
    )
}

export default LandingPage