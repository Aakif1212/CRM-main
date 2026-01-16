import { useModal } from "../../hooks/useModal";

const CTASection = () => {
    const { openAuthModal } = useModal();

    return (
        <div className="relative  w-full pt-[40px] pb-[30px] mb-[25px] ">


            {/* Main container */}
            <div className=" px-[60px] pt-[50px] pb-[60px]  relative">
                <div className=" absolute top-0 left-[60px] right-[60px] ">
                    <img src="/images/vector-line-3.png" alt="" className=" w-full" />
                </div>
                {/* Main heading */}
                <h2 className="text-4xl text-center relative z-10 md:text-[38px] font-bold text-gray-800 mb-4 leading-[44px]">
                    Ready to Transform Your Real Estate Business?
                </h2>

                {/* Subtext */}
                <p className="text-lg relative z-10  text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                    Join thousands of property professionals who trust LifeMatch CRM to grow their business. Start your free trial
                    today - no credit card required.
                </p>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 relative z-10  justify-center items-center">
                    <button 
                        onClick={() => openAuthModal('role_selection', {}, 'Choose an Account Type')}
                        className="bg-[#10D1FC] cursor-pointer text-white font-semibold px-14 py-2 rounded-full flex items-center gap-2 transition-colors"
                    >
                        Get Started
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </button>

                    <button className="border-1 cursor-default border-[#10D1FC] text-[#10D1FC]  font-semibold px-14 py-2  rounded-full transition-colors">
                        Contact Us
                    </button>
                </div>
            </div>
        </div>
    )
}

export default CTASection