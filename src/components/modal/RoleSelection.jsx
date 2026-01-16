import { accountTypeCards } from "../../constants";
import { useModalStore } from "../../stores/useModalStore";
import { useUserRoleStore } from "../../stores/useUserRoleStore";

const RoleSelection = ({ className = "" }) => {
    const { setModalView } = useModalStore();
    const { setUserRole } = useUserRoleStore();

    return (
        <section className={`  ${className}`}>
            <div className="mx-auto">
                <div className="text-center mb-5">
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Who are you creating this account for?
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {accountTypeCards.map((card) => (
                        <div
                            key={card.id}
                            className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                        >
                            {/* Card Image */}
                            <div className="relative h-[190px] overflow-hidden">
                                <img
                                    src={card.image || "/placeholder.svg"}
                                    alt={card.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Card Content */}
                            <div className="p-4 -mt-4 z-[20] bg-white relative rounded-t-3xl">
                                {/* Icon */}
                                <div className="flex justify-center mb-1 ">
                                    <div className="w-6 h-6  rounded-full flex items-center justify-center text-2xl">
                                        <img
                                            src={card.icon || "/placeholder.svg"}
                                            alt={card.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                </div>

                                {/* Title */}
                                <h3 className="text-[20px] font-bold text-[#111827] leading-[32px] text-center mb-1">
                                    {card.title}
                                </h3>

                                {/* Description */}
                                <p className="text-[#4B5563] text-center mb-6 text-[15px] leading-relaxed">
                                    {card.description}
                                </p>

                                {/* Features List */}
                                <ul className="space-y-2 mb-4">
                                    {card.features.map((feature, index) => (
                                        <li
                                            key={index}
                                            className="flex items-center text-gray-700"
                                        >
                                            <svg
                                                className="w-5 h-5 text-[#10D1FC] mr-3 flex-shrink-0"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                            <span className="text-[#374151] text-[14px]">
                                                {feature}
                                            </span>
                                        </li>
                                    ))}
                                </ul>

                                {/* Sign Up Button */}
                                <button
                                    onClick={() => {
                                        setUserRole(card.role);
                                        setModalView("auth", "signup", { role: card.role });
                                    }}
                                    className="w-full bg-[#10D1FC] cursor-pointer text-[15px] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                                >
                                    List Your Property
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default RoleSelection;
