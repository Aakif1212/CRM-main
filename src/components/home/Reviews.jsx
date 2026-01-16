import { Carousel } from "@mantine/carousel"
import { IconArrowLeft, IconArrowRight, IconStar } from "@tabler/icons-react"
import { useState } from "react"
import { clientReviews } from "../../constants"

const Reviews = () => {
    const [embla, setEmbla] = useState(null)
    const [activeSlide, setActiveSlide] = useState(0)

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, index) => (
            <IconStar
                key={index}
                size={16}
                fill={index < rating ? "#006557" : "none"}
                stroke={index < rating ? "#006557" : "#006557"}
                className="mr-1"
            />
        ))
    }

    return (
        <div dir="auto">
            <Carousel
                withIndicators={false}
                withControls={false}
                height="auto"
                slideSize={{ base: "100%", sm: "50%", md: "40%" }}
                slideGap={{ base: "md", sm: "lg" }}
                emblaOptions={{ loop: true, align: "center" }}
                getEmblaApi={setEmbla}
                onSlideChange={setActiveSlide}
            >
                {clientReviews.map((review, index) => {
                    const isCenter = index === activeSlide

                    return (
                        <Carousel.Slide key={review.id}>
                            <div
                                className={`rounded-t-[8px] rounded-b-[33px]  h-full py-7 pr-7 mx-2 transition-all duration-300 
                  ${isCenter
                                        ? "bg-gradient-to-tr from-[#E7FFFF] to-white scale-110"
                                        : "bg-gray-100 border-gray-200 grayscale scale-90"
                                    }`}
                            >
                                <div className="flex items-start space-x-4">
                                    {/* Avatar */}
                                    <div className="flex-shrink-0">
                                        <img
                                            src={review.avatar || "/placeholder.svg"}
                                            alt={review.name}
                                            className={`w-[170px] h-[200px] rounded-2xl object-cover transition-all duration-300 ${isCenter ? "" : "grayscale"
                                                }`}
                                        />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1">
                                        <h3
                                            className={`font-semibold text-lg mb-1 transition-all duration-300 ${isCenter ? "text-gray-900" : "text-[#2A2A2A]"
                                                }`}
                                        >
                                            {review.name}
                                        </h3>

                                        <div className="flex items-center mb-3">{renderStars(review.rating)}</div>
                                        <div className=" h-[1px] w-full bg-[#006557] mb-2" />

                                        <p
                                            className={`text-sm leading-relaxed transition-all duration-300 ${isCenter ? "text-[#535353]" : "text-gray-400"
                                                }`}
                                        >
                                            {review.review}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Carousel.Slide>
                    )
                })}
            </Carousel>

            {/* Controls */}
            <div className="flex justify-center items-center mt-8 space-x-4">
                <button
                    onClick={() => embla?.scrollPrev()}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-200"
                >
                    <IconArrowLeft size={16} className="text-gray-700" />
                </button>

                <button
                    onClick={() => embla?.scrollNext()}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-200"
                >
                    <IconArrowRight size={16} className="text-gray-700" />
                </button>
            </div>
        </div>
    )
}

export default Reviews
