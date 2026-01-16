import { Carousel } from "@mantine/carousel"
import { HOUSE_IMAGES } from "../../constants"

export function BottomCarousel() {
    return (
        <div dir="auto" className="w-full   pb-5">
            <div className="  ">
                <Carousel
                    withIndicators={false}
                    slideSize={{ base: "100%", sm: "50%", md: "33.333333%", lg: "30%" }}
                    slideGap={{ base: "xs", sm: "md" }}
                    emblaOptions={{ loop: true, align: "start" }}
                    controlsOffset="xs"
                    withControls={false}
                >
                    {HOUSE_IMAGES.map((house) => (
                        <Carousel.Slide key={house.id}>
                            <div className="relative h-[290px] cursor-default  w-full  rounded-[22px] transition-shadow duration-300">
                                <img
                                    src={house.src || "/placeholder.svg"}
                                    alt={house.alt}
                                    className="object-cover h-full w-full rounded-[22px]"
                                />
                            </div>
                        </Carousel.Slide>
                    ))}
                </Carousel>
            </div>
        </div>
    )
}
