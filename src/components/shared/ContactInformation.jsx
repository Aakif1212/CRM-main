import React, { useState } from 'react';
import { TextInput, Switch } from '@mantine/core';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { AiOutlineUser } from "react-icons/ai";
import classes from '../../styles/Demo.module.css';
import { useAuth } from '../../providers/AuthProvider';
import { IconUser } from '@tabler/icons-react';


const ContactInformation = ({ form, listing, project }) => {
    const { user } = useAuth();
    const [imageError, setImageError] = useState(false);



    // For superAdmin, get profile image from listing/project owner, otherwise use current user
    const getProfileImage = () => {
        if (user?.role === 'superadmin') {
            // Check listing owner first
            if (listing?.owner) {
                return listing.owner.profileImage || listing.owner.avatar || user?.profileImage;
            }
            // Check project owner
            if (project?.owner) {
                return project.owner.profileImage || project.owner.avatar || user?.profileImage;
            }
            // Check project user
            if (project?.user) {
                return project.user.profileImage || project.user.avatar || user?.profileImage;
            }
        }
        // Default to current user's profile image
        return user?.profileImage;
    };

    const profileImage = getProfileImage();
    const showIcon = !profileImage || imageError;

    const isHebrew = language === "he" || language === "il";


    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mb-3">
            <div className="flex items-center gap-2 mb-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[22px] font-bold text-[#1E293B]">Contact Information</h3>
            </div>
            <div className="flex items-start gap-6">
                {/* Profile Image */}
                <div className="flex-shrink-0">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#10D1FC] bg-[#EBFEFF] flex items-center justify-center">
                        {showIcon ? (
                            <IconUser size={64} color="#10D1FC" />
                        ) : (
                            <img
                                src={profileImage}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={() => setImageError(true)}
                            />
                        )}
                    </div>
                </div>

                {/* Contact Form */}
                <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Phone Number */}
                        <div>
                            <label className="block text-sm font-bold text-[#475569] mb-2">
                                Phone Number <span className="text-red-500">*</span>
                            </label>
                            <div
                                className={`relative ${isHebrew ? "rtl" : "ltr"}`}
                                dir={isHebrew ? "rtl" : "ltr"}
                            >
                                <div className="phone-input-wrapper">
                                    <PhoneInput
                                        international
                                        defaultCountry="IL"
                                        value={form.values.contactNumber}
                                        onChange={(value) =>
                                            form.setFieldValue("contactNumber", value)
                                        }
                                        className="phone-input-custom"
                                        placeholder="+44 (000)000-0000"
                                    />
                                </div>

                                {form.errors.contactNumber && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {form.errors.contactNumber}
                                    </p>
                                )}
                            </div>

                        </div>

                        {/* Email */}
                        <div>
                            <TextInput
                                label="Email"
                                disabled
                                readOnly
                                placeholder="umama333@gmail.com"
                                required
                                classNames={classes}
                                radius="xl"
                                leftSection={
                                    <AiOutlineUser className=' size-5' />
                                }
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                    input: { padding: '10px 12px', paddingLeft: 36, paddingRight: 36 },
                                }}
                                {...form.getInputProps('email')}
                            />
                        </div>
                    </div>

                    {/* WhatsApp Number with Toggle */}
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <Switch
                                checked={form.values.whatsappEnabled}
                                onChange={(event) => form.setFieldValue('whatsappEnabled', event.currentTarget.checked)}
                                color="#10D1FC"
                                size="sm"
                            />
                            <label className="block text-sm font-bold text-[#111827]">
                                WhatsApp Number <span className="text-[#6B7280] text-[14px] font-[400]">(optional)</span>
                            </label>

                        </div>
                        <div className={`phone-input-wrapper ${!form.values.whatsappEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
                            <PhoneInput
                                international
                                defaultCountry="IL"
                                value={form.values.whatsappNumber}
                                onChange={(value) => form.setFieldValue('whatsappNumber', value)}
                                className="phone-input-custom"
                                placeholder="+444.44.44444"
                                disabled={!form.values.whatsappEnabled}
                            />
                        </div>
                        {form.errors.whatsappNumber && form.values.whatsappEnabled && (
                            <p className="text-red-500 text-xs mt-1">{form.errors.whatsappNumber}</p>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .phone-input-wrapper {
                    position: relative;
                }
                
                .phone-input-custom .PhoneInputInput {
                    border: 1px solid #CBD5E1;
                    border-radius: 24px;
                    padding: 10px 12px 10px 52px;
                    font-size: 14px;
                    width: 100%;
                    outline: none;
                    transition: border-color 0.2s;
                }
                
                .phone-input-custom .PhoneInputInput:focus {
                    border-color: #10D1FC;
                    box-shadow: 0 0 0 1px #10D1FC;
                }
                    
                .phone-input-custom .PhoneInputCountry {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    z-index: 1;
                }
                
                .phone-input-custom .PhoneInputCountryIcon {
                    width: 24px;
                    height: 18px;
                    border-radius: 2px;
                    overflow: hidden;
                    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
                }
                
                .phone-input-custom .PhoneInputCountrySelectArrow {
                    color: #475569;
                    margin-left: 4px;
                }
            `}</style>
        </div>
    );
};

export default ContactInformation;