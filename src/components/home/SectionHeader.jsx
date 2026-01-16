const SectionHeader = ({
  title = "Your All-in-One",
  description = "Real Estate Solution",
  increaseBottomSpace = false,
}) => {
  return (
    <>
      <div className="py-[70px] mx-[60px] relative my-5">
        <img
          src="/images/vector-line-1.png"
          alt="decorative line"
          className="w-full h-auto"
        />

        <div className="absolute top-[40%] md:top-[45%] -translate-y-1/2 right-0  max-w-[250px] md:max-w-[350px]">
          <h1 className="text-[clamp(18px,2vw,40px)] font-bold text-[#475569] mb-0 md:mb-2">
            {title}
          </h1>
          <p className="text-[clamp(12px,2vw,24px)] text-[#475569] font-medium">
            {description}
          </p>
        </div>
      </div>
    </>
    // <div dir="auto" className="w-full  px-[60px] py-[70px]  relative">

    //     <div className="flex justify-end">
    //         {/* Right side - Text content */}
    //         <div className="text-right max-w-[350px]">
    //             <h1 className="text-4xl md:text-[40px] font-bold text-[#475569] mb-2">{title}</h1>
    //             <p className="text-xl md:text-2xl text-[#475569] font-medium">{description}</p>
    //         </div>
    //     </div>
    //     <div className={` ${increaseBottomSpace ? " -mt-20" : " -mt-24"} `}>
    //         <img src="/images/vector-line-1.png" alt="decorative line" className="w-full h-auto " />
    //     </div>

    // </div>
  );
};

export default SectionHeader;
