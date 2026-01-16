// components/modal/EditUserModal.js
import React, { useState, forwardRef, useRef, useEffect, useMemo } from "react";
import { Modal, TextInput, Select, Group, Switch } from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { AiOutlineUser, AiOutlineMail } from "react-icons/ai";
import { MdOutlineCalendarToday } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import useSuperAdmin from "../../hooks/useSuperAdmin";
import { validateFile, uploadFilesToAWS } from "../../utils/awsHelper";
import { getCountriesFromPhoneLib, parsePhoneNumber } from "../../utils/countryDataFromPhoneLib";
import classes from '../../styles/Demo.module.css';
import { IoChevronDown } from "react-icons/io5";

const CountrySelectItem = forwardRef(({ label, code, countryName, ...others }, ref) => (
  <div ref={ref} {...others}>
    <div className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50">
      <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0" style={{ fontSize: '20px' }}>
        {label}
      </div>
      <span className="text-sm text-gray-700 flex-1">{countryName}</span>
      <span className="text-sm font-bold text-gray-900">{code}</span>
    </div>
  </div>
));

const EditUserModal = ({ opened, onClose, user, onSuccess }) => {
  const { useUpdateUser } = useSuperAdmin();
  const updateUserMutation = useUpdateUser();
  const [previewImage, setPreviewImage] = useState(null);
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [phoneCountryCode, setPhoneCountryCode] = useState('IL');
  const [whatsappCountryCode, setWhatsappCountryCode] = useState('IL');
  const fileInputRef = useRef(null);

  // Get countries from react-phone-number-input library
  const countryCodes = useMemo(() => getCountriesFromPhoneLib(), []);

  const form = useForm({
    initialValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      phoneCountry: "GB",
      whatsapp: "",
      whatsappCountry: "GB",
      role: "",
      accountType: "",
      personalYearsOfExperience: "",
    },
    validate: {
      fullName: (value) => {
        const nameRegex = /^[^\s].{2,39}$/;
        return nameRegex.test(value)
          ? null
          : "Name must be between 3 and 40 characters and must not start with a space.";
      },
      email: (value) => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(value) && value.length <= 40
          ? null
          : "Enter a valid email address and must not exceed 40 characters.";
      },
      role: (value) => (!value ? "Role is required" : null),
    },
  });

  // Get user initial from name
  const getUserInitial = (name) => {
    if (!name) return '';
    const nameParts = name.trim().split(' ');
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  // Initialize form with user data
  useEffect(() => {
    if (user && opened) {
      const phoneData = parsePhoneNumber(user.phoneNumber || '');
      const whatsappData = parsePhoneNumber(user.whatsapp || '');
      
      setPhoneCountryCode(phoneData.countryCode);
      setWhatsappCountryCode(whatsappData.countryCode);
      setWhatsappEnabled(!!user.whatsapp);
      
      if (user.profileImage) {
        setPreviewImage(user.profileImage);
      } else {
        setPreviewImage(null);
      }
      
      form.setValues({
        fullName: user.fullName || "",
        email: user.email || "",
        phoneNumber: phoneData.number,
        phoneCountry: phoneData.countryCode,
        whatsapp: whatsappData.number,
        whatsappCountry: whatsappData.countryCode,
        role: user.role || "",
        accountType: user.accountType || "",
        personalYearsOfExperience: user.personalYearsOfExperience || "",
      });
    }
  }, [user, opened]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file, {
      maxSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
      allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    });

    if (!validation.valid) {
      notifications.show({
        title: 'Invalid File',
        message: validation.error,
        color: 'red',
      });
      return;
    }

    setProfileImageFile(file);

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleProfileImageClick = () => {
    fileInputRef.current?.click();
  };

  // Function to restrict input to numbers only
  const handlePhoneNumberChange = (e, fieldName) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    form.setFieldValue(fieldName, value);
  };

  const handleSubmit = async (values) => {
    if (!user) return;

    let profileImageUrl = user.profileImage || null;

    // Upload image if user selected a new one
    if (profileImageFile) {
      try {
        const dateTime = new Date().getTime();
        profileImageUrl = await uploadFilesToAWS(
          profileImageFile,
          dateTime,
          'profiles',
          'profile-images',
          ''
        );
      } catch (error) {
        console.error('Image upload failed:', error);
        notifications.show({
          title: 'Upload Failed',
          message: 'Failed to upload profile image. Please try again.',
          color: 'red',
        });
        return;
      }
    }

    // Combine country code with phone number
    const phoneCountry = countryCodes.find(c => c.value === phoneCountryCode);
    const whatsappCountry = countryCodes.find(c => c.value === whatsappCountryCode);
    const phoneWithCode = phoneCountry ? `${phoneCountry.code}${values.phoneNumber}` : values.phoneNumber;
    const whatsappWithCode = whatsappEnabled && whatsappCountry ? `${whatsappCountry.code}${values.whatsapp}` : (whatsappEnabled ? values.whatsapp : '');

    const changedFields = {};
    const submitValues = {
      fullName: values.fullName,
      email: values.email,
      phoneNumber: phoneWithCode,
      whatsapp: whatsappWithCode,
      role: values.role,
      accountType: values.accountType,
      personalYearsOfExperience: values.personalYearsOfExperience,
    };

    if (profileImageUrl && profileImageUrl !== user.profileImage) {
      submitValues.profileImage = profileImageUrl;
    }

    // Only send changed fields
    Object.keys(submitValues).forEach(key => {
      if (submitValues[key] !== user[key]) {
        changedFields[key] = submitValues[key];
      }
    });

    if (Object.keys(changedFields).length > 0) {
      await updateUserMutation.mutateAsync({ userId: user.id, userData: changedFields });
      onSuccess();
    }
  };

  const handleClose = () => {
    form.reset();
    // Reset to original user image or null (will show initial)
    if (user?.profileImage && !profileImageFile) {
      setPreviewImage(user.profileImage);
    } else {
      setPreviewImage(null);
    }
    setProfileImageFile(null);
    setWhatsappEnabled(!!user?.whatsapp);
    if (user) {
      const phoneData = parsePhoneNumber(user.phoneNumber || '');
      const whatsappData = parsePhoneNumber(user.whatsapp || '');
      setPhoneCountryCode(phoneData.countryCode);
      setWhatsappCountryCode(whatsappData.countryCode);
    } else {
      setPhoneCountryCode('IL');
      setWhatsappCountryCode('IL');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      size="xl"
      radius="lg"
      styles={{
        body: { padding: '16px' },
        header: { padding: '0px 0px 0 0px' },
      }}
      title={
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-gray-800">
            Edit User
          </h2>
        </div>
      }
    >
      <form onSubmit={form.onSubmit(handleSubmit)} className="space-y-6">
        {/* Profile Upload Section */}
        <div className="flex justify-center">
          <div className="relative">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/jpeg,image/png,image/jpg,image/webp"
              className="hidden"
            />
            <div 
              className="relative block w-24 h-24 rounded-full cursor-pointer hover:opacity-90 transition-opacity"
              onClick={handleProfileImageClick}
            >
              {previewImage || (user?.profileImage) ? (
                <div className="flex items-center justify-center w-full h-full overflow-hidden rounded-full">
                  <img 
                    src={previewImage || user?.profileImage} 
                    alt="Profile" 
                    className="object-cover w-full h-full" 
                  />
                </div>
              ) : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#10D1FC] to-[#0EA5E9] flex items-center justify-center">
                  <span className="text-white text-2xl font-semibold">
                    {getUserInitial(user?.fullName || form.values.fullName || 'U')}
                  </span>
                </div>
              )}
            </div>
            <div className="text-center mt-2 text-sm text-gray-500 cursor-pointer" onClick={handleProfileImageClick}>
              Profile Photo
            </div>
          </div>
        </div>

        {/* Form Fields - Two Columns */}
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role *
              </label>
              <Select
                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                placeholder="Select Role"
                data={[
                  { value: "agent", label: "Agent" },
                  { value: "private-owner", label: "Owner" },
                  { value: "developer", label: "Developer" },
                  { value: "user", label: "User" },
                ]}
                {...form.getInputProps("role")}
                radius="xl"
                size="md"
                classNames={classes}
                searchable={false}
                allowDeselect={false}
                leftSection={<AiOutlineUser className="w-4 h-4 text-gray-400" />}
                styles={{
                  input: { height: '42px', fontSize: '14px' }
                }}
              />
              {form.errors.role && (
                <p className="text-xs text-red-500 mt-1">{form.errors.role}</p>
              )}
            </div>
            
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <div className="relative flex items-center border border-[#CBD5E1] rounded-full overflow-hidden hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:shadow-[0_0_0_1px_#10D1FC] transition-all">
                <div className="relative">
                  <Select
                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                    value={phoneCountryCode}
                    onChange={(value) => {
                      setPhoneCountryCode(value);
                      form.setFieldValue('phoneCountry', value);
                    }}
                    data={countryCodes.map(c => ({
                      value: c.value,
                      label: c.flag,
                      code: c.code,
                      countryName: c.label
                    }))}
                    searchable
                    maxDropdownHeight={200}
                    itemComponent={CountrySelectItem}
                  styles={{
                    input: { 
                      height: '42px',
                      width: '60px',
                      border: 'none',
                      borderRadius: '0',
                      borderRight: '1px solid #CBD5E1',
                      paddingLeft: '8px',
                      paddingRight: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'transparent',
                      textShadow: '0 0 0 transparent',
                      fontSize: '14px'
                    },
                      wrapper: { border: 'none' },
                      section: { 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginLeft: '8px'
                      }
                    }}
                    classNames={classes}
                    leftSection={
                      <span className="text-lg w-5 h-5 rounded-full overflow-hidden flex items-center justify-center" style={{ fontSize: '16px' }}>
                        {countryCodes.find(c => c.value === phoneCountryCode)?.flag || '🇮🇱'}
                      </span>
                    }
                  />
                </div>
                <TextInput
                  placeholder="(000) 000-0000"
                  value={form.values.phoneNumber}
                  onChange={(e) => handlePhoneNumberChange(e, 'phoneNumber')}
                  type="tel"
                  leftSection={
                    <span className="text-sm text-gray-600 font-bold" style={{ fontSize: '14px' }}>
                      {countryCodes.find(c => c.value === phoneCountryCode)?.code || '+972'}
                    </span>
                  }
                  styles={{
                    input: { 
                      height: '42px',
                      border: 'none',
                      borderRadius: '0',
                      paddingLeft: '42px',
                      paddingRight: '12px',
                      fontSize: '14px'
                    },
                    wrapper: { border: 'none' },
                    section: { 
                      paddingLeft: '12px',
                      paddingRight: '4px'
                    }
                  }}
                  classNames={classes}
                  className="flex-1"
                />
              </div>
              {form.errors.phoneNumber && (
                <p className="text-xs text-red-500 mt-1">{form.errors.phoneNumber}</p>
              )}
            </div>
            
          
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <TextInput
                placeholder="Enter name"
                {...form.getInputProps("fullName")}
                radius="xl"
                size="md"
                classNames={classes}
                leftSection={<AiOutlineUser className="w-4 h-4 text-gray-400" />}
                styles={{
                  input: { height: '42px', paddingLeft: '40px', fontSize: '14px' },
                }}
              />
              {form.errors.fullName && (
                <p className="text-xs text-red-500 mt-1">{form.errors.fullName}</p>
              )}
            </div>
            
            <div className="w-full">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                  <label className="text-sm font-medium text-gray-700">
                    WhatsApp Number
                  </label>
                </div>
                <div className="flex items-center gap-2"> 
                  <Switch
                    checked={whatsappEnabled}
                    onChange={(event) => {
                      setWhatsappEnabled(event.currentTarget.checked);
                      if (!event.currentTarget.checked) {
                        form.setFieldValue('whatsapp', '');
                      }
                    }}
                    color="#10D1FC"
                    size="sm"
                  />
                  <span className="text-xs text-gray-500">Optional</span>
                </div>
              </div>
              <div className={`relative flex items-center border border-[#CBD5E1] rounded-full overflow-hidden hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:shadow-[0_0_0_1px_#10D1FC] transition-all ${!whatsappEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="relative">
                  <Select
                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                    value={whatsappCountryCode}
                    onChange={(value) => {
                      setWhatsappCountryCode(value);
                      form.setFieldValue('whatsappCountry', value);
                    }}
                    data={countryCodes.map(c => ({
                      value: c.value,
                      label: c.flag,
                      code: c.code,
                      countryName: c.label
                    }))}
                    searchable
                    maxDropdownHeight={200}
                    disabled={!whatsappEnabled}
                    itemComponent={CountrySelectItem}
                  styles={{
                    input: { 
                      height: '42px',
                      width: '60px',
                      border: 'none',
                      borderRadius: '0',
                      borderRight: '1px solid #CBD5E1',
                      paddingLeft: '8px',
                      paddingRight: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'transparent',
                      textShadow: '0 0 0 transparent',
                      fontSize: '14px'
                    },
                      wrapper: { border: 'none' },
                      section: { 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginLeft: '8px'
                      }
                    }}
                    classNames={classes}
                    leftSection={
                      <span className="text-lg w-5 h-5 rounded-full overflow-hidden flex items-center justify-center mr-2" style={{ fontSize: '45px' }}>
                        {countryCodes.find(c => c.value === whatsappCountryCode)?.flag || '🇮🇱'}
                      </span>
                    }
                  />
                </div>
                <TextInput
                  placeholder="(000) 000-0000"
                  value={form.values.whatsapp}
                  onChange={(e) => handlePhoneNumberChange(e, 'whatsapp')}
                  type="tel"
                  disabled={!whatsappEnabled}
                  leftSection={
                    <span className="text-sm text-gray-600 font-bold" style={{ fontSize: '14px' }}>
                      {countryCodes.find(c => c.value === whatsappCountryCode)?.code || '+972'}
                    </span>
                  }
                  styles={{
                    input: { 
                      height: '42px',
                      border: 'none',
                      borderRadius: '0',
                      paddingLeft: '42px',
                      paddingRight: '12px',
                      fontSize: '14px'
                    },
                    wrapper: { border: 'none' },
                    section: { 
                      paddingLeft: '12px',
                      paddingRight: '4px'
                    }
                  }}
                  classNames={classes}
                  className="flex-1"
                />
              </div>
            </div>
            
           
          </div>
        </div>
        <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <TextInput
                placeholder="user@example.com"
                type="email"
                {...form.getInputProps("email")}
                radius="xl"
                size="md"
                classNames={classes}
                leftSection={<AiOutlineMail className="w-4 h-4 text-gray-400" />}
                styles={{
                  input: { height: '42px', paddingLeft: '40px', fontSize: '14px' },
                }}
              />
              {form.errors.email && (
                <p className="text-xs text-red-500 mt-1">{form.errors.email}</p>
              )}
            </div>

        {/* Action Buttons */}
        <Group justify="end" className="pt-4 mt-6">
          <button
            type="button"
            onClick={handleClose}
            disabled={updateUserMutation.isLoading}
            className="border border-[#CBD5E1] hover:border-[#475569] text-[14px] text-[#475569] py-2 px-5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={form.onSubmit(handleSubmit)}
            disabled={updateUserMutation.isLoading || !form.isValid()}
            className="bg-[#10D1FC] text-white text-[14px] py-2 px-5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {updateUserMutation.isLoading ? "Updating..." : "Update"}
          </button>
          <button
            type="submit"
            disabled={updateUserMutation.isLoading || !form.isValid()}
            className={`
              ${updateUserMutation.isLoading || !form.isValid()
                ? 'bg-[#ECF2FF] text-[#10D1FC] border border-[#10D1FC]'
                : 'bg-[#10D1FC] text-white'
              }
              disabled:cursor-not-allowed text-[14px] py-2 px-5 rounded-full
            `}
          >
            {updateUserMutation.isLoading ? "Sending..." : "Send Credentials"}
          </button>
        </Group>
      </form>
    </Modal>
  );
};

export default EditUserModal;
