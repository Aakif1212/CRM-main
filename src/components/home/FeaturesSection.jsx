import { featuresData } from "../../constants"

const FeaturesSection = () => {
    return (
        <div className="mx-auto px-[60px]">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {featuresData.map((feature) => {
                    const IconComponent = feature.icon

                    // Extract hex color (since your bgColor is like "bg-[#BFF3FF]")
                    const color = feature.bgColor.includes("bg-[")
                        ? feature.bgColor.replace("bg-[", "").replace("]", "")
                        : feature.bgColor

                    return (
                        <div
                            key={feature.id}
                            className="rounded-xl px-7 py-6 cursor-pointer border-1 border-transparent hover:border-1 hover:border-[#C2CDD5] transition-all hover:drop-shadow-xl"
                            style={{
                                background: `linear-gradient(to top right, ${color} 65%, white 100%)`
                            }}
                        >
                            {/* Icon */}
                            <div className="mb-5">
                                <div className="w-11 h-11 rounded-full border bg-[#F8FAFC] border-[#475569] flex items-center justify-center">
                                    <IconComponent className="w-6 h-6 text-gray-600" />
                                </div>
                            </div>

                            {/* Title */}
                            <h3 className="text-[23px] leading-[30px] font-bold text-[#475569] mb-2">
                                {feature.title.split(" ").map((word, i) => (
                                    <span key={i} className="flex flex-col">
                                        {word}
                                    </span>
                                ))}
                            </h3>

                            {/* Subtitle (if exists) */}
                            {feature.subtitle && (
                                <p className="text-sm text-gray-600 mb-2">{feature.subtitle}</p>
                            )}

                            {/* Description */}
                            <p className="text-gray-600 text-[18px] leading-7">
                                {feature.description}
                            </p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default FeaturesSection
