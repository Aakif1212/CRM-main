// components/modal/AddUserModal.js
import React, { useState, forwardRef, useRef, useMemo } from "react";
import { Modal, TextInput, Select, Group, Switch, Popover, ScrollArea, NumberInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { FiEdit2 } from "react-icons/fi";
import { BiUserPlus } from "react-icons/bi";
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

const AddUserModal = ({ opened, onClose, onSuccess }) => {
  const { useCreateUser } = useSuperAdmin();
  const createUserMutation = useCreateUser();
  const [previewImage, setPreviewImage] = useState(null);
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [phoneCountryCode, setPhoneCountryCode] = useState('IL');
  const [whatsappCountryCode, setWhatsappCountryCode] = useState('IL');
  const [phoneModalOpened, setPhoneModalOpened] = useState(false);
  const [whatsappModalOpened, setWhatsappModalOpened] = useState(false);
  const [phoneSearchQuery, setPhoneSearchQuery] = useState('');
  const [whatsappSearchQuery, setWhatsappSearchQuery] = useState('');
  const fileInputRef = useRef(null);

  // Get countries from react-phone-number-input library
  const countryCodes = useMemo(() => getCountriesFromPhoneLib(), []);

  // Filter countries based on search query
  const filteredPhoneCountries = useMemo(() => {
    if (!phoneSearchQuery) return countryCodes;
    const query = phoneSearchQuery.toLowerCase();
    return countryCodes.filter(c => 
      c.label.toLowerCase().includes(query) || 
      c.code.includes(query)
    );
  }, [countryCodes, phoneSearchQuery]);

  const filteredWhatsappCountries = useMemo(() => {
    if (!whatsappSearchQuery) return countryCodes;
    const query = whatsappSearchQuery.toLowerCase();
    return countryCodes.filter(c => 
      c.label.toLowerCase().includes(query) || 
      c.code.includes(query)
    );
  }, [countryCodes, whatsappSearchQuery]);

  const form = useForm({
    initialValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      phoneCountry: "IL",
      whatsapp: "",
      whatsappCountry: "IL",
      role: "",
      accountType: "",
      personalYearsOfExperience: null,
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

  const handleSubmit = async (values, sendInvitation = false) => {
    let profileImageUrl = null;

    // Upload image if user selected one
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
    
    // Convert years of experience to number (handle null/empty)
    const yearsOfExperience = values.personalYearsOfExperience ? Number(values.personalYearsOfExperience) : null;
    
    const submitValues = {
      ...values,
      phoneNumber: phoneWithCode,
      whatsapp: whatsappWithCode,
      profileImage: profileImageUrl,
      personalYearsOfExperience: yearsOfExperience, // Ensure it's a number or null
      sendInvitation: sendInvitation, // Set sendInvitation based on which button was clicked
    };
    
    // Remove phoneCountry and whatsappCountry from submitValues as they're not needed in the API
    delete submitValues.phoneCountry;
    delete submitValues.whatsappCountry;
    
    console.log('Submitting user data:', submitValues);
    
    await createUserMutation.mutateAsync(submitValues);
    form.reset();
    setPreviewImage(null);
    setProfileImageFile(null);
    setWhatsappEnabled(false);
    setPhoneCountryCode('IL');
    setWhatsappCountryCode('IL');
    setPhoneModalOpened(false);
    setWhatsappModalOpened(false);
    setPhoneSearchQuery('');
    setWhatsappSearchQuery('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onSuccess();
  };

  const handleClose = () => {
    form.reset();
    setPreviewImage(null);
    setProfileImageFile(null);
    setWhatsappEnabled(false);
    setPhoneCountryCode('IL');
    setWhatsappCountryCode('IL');
    setPhoneModalOpened(false);
    setWhatsappModalOpened(false);
    setPhoneSearchQuery('');
    setWhatsappSearchQuery('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  // Function to restrict input to numbers only
  const handlePhoneNumberChange = (e, fieldName) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    form.setFieldValue(fieldName, value);
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      size="xl"
      radius="lg"
      styles={{
       
        header: { padding: '5px 5px 0 5px', marginBottom: '0' },
        title: { padding: '0', margin: '0' },
      }}
      title={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-lg font-bold text-gray-800">
            Add New User
          </h2>
        </div>
      }
    >
      <form onSubmit={form.onSubmit(handleSubmit)} className="space-y-6">
        {/* Profile Upload Section */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/jpeg,image/png,image/jpg,image/webp"
              className="hidden"
            />
            <div 
              className="relative block w-24 h-24 bg-gray-100 rounded-full cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={handleProfileImageClick}
            >
              <div className="flex items-center justify-center w-full h-full overflow-hidden rounded-full">
                {previewImage ? (
                  <img src={previewImage} alt="Preview" className="object-cover w-full h-full" />
                ) : (
                  <div className="text-gray-400">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
            <div className="text-center mt-2 text-sm text-gray-500 cursor-pointer" onClick={handleProfileImageClick}>
              Upload Profile
            </div>
          </div>
        </div>

        {/* Form Fields - Two Columns */}
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4 flex flex-col">
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Roles *
              </label>
              <Select
                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                placeholder="Select Role"
                data={[
                  { value: "agent", label: "Agent" },
                  { value: "private-owner", label: "Owner" },
                  { value: "developer", label: "Developer" },
                  { value: "marketer", label: "Marketer" },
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
                  <Popover
                    opened={phoneModalOpened}
                    onChange={setPhoneModalOpened}
                    position="bottom-start"
                    offset={8}
                    withArrow
                    shadow="md"
                    width={400}
                    withinPortal
                    middlewares={{ flip: true, shift: true }}
                  >
                    <Popover.Target>
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneModalOpened(!phoneModalOpened);
                          setPhoneSearchQuery('');
                        }}
                        className="h-[42px] w-[50px] rounded-l-full border-r border-[#CBD5E1] px-2 flex items-center justify-center cursor-pointer bg-transparent hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0">
                          <span className="text-3xl leading-none flex items-center justify-center">
                            {countryCodes.find(c => c.value === phoneCountryCode)?.flag || '🇮🇱'}
                          </span>
                        </div>
                      </button>
                    </Popover.Target>
                    <Popover.Dropdown>
                      <div className="space-y-2 p-1">
                        <TextInput
                          placeholder="Search country..."
                          value={phoneSearchQuery}
                          onChange={(e) => setPhoneSearchQuery(e.target.value)}
                         
                          styles={{
                            input: {
                              height: '38px',
                              fontSize: '13px',
                              borderRadius: '10px'
                            }
                          }}
                          classNames={classes}
                        />
                        <ScrollArea h={300}>
                          <div className="space-y-0.5">
                            {filteredPhoneCountries.map((country) => (
                              <button
                                key={country.value}
                                type="button"
                                onClick={() => {
                                  setPhoneCountryCode(country.value);
                                  form.setFieldValue('phoneCountry', country.value);
                                  setPhoneModalOpened(false);
                                  setPhoneSearchQuery('');
                                }}
                                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${
                                  phoneCountryCode === country.value ? 'bg-blue-50' : ''
                                }`}
                              >
                                <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                                  {country.flag}
                                </div>
                                <span className="text-xs text-gray-700 flex-1 text-left">{country.label}</span>
                                <span className="text-xs font-bold text-gray-900">{country.code}</span>
                              </button>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </Popover.Dropdown>
                  </Popover>
                </div>
                <TextInput
                  placeholder="(000) 000-0000"
                  value={form.values.phoneNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    form.setFieldValue('phoneNumber', value);
                  }}
                  maxLength={15}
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
                      paddingLeft: '50px',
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
          </div>

          {/* Right Column */}
          <div className="space-y-4 flex flex-col">
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <TextInput
                placeholder="Enter name"
                {...form.getInputProps("fullName")}
                radius="xl"
                size="md"
                maxLength={40}
                classNames={classes}
                leftSection={<AiOutlineUser className="w-4 h-4 text-gray-400" />}
                styles={{
                  input: { height: '42px', paddingLeft: '40px', fontSize: '14px' }
                }}
              />
              {form.errors.fullName && (
                <p className="text-xs text-red-500 mt-1">{form.errors.fullName}</p>
              )}
            </div>
            
            <div className="w-full h-[72px] flex flex-col">
              <div className="flex items-start justify-between mb-2">
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                    <label className="text-sm font-medium text-gray-700">
                      WhatsApp Number
                    </label>
                  </div>
                  {!whatsappEnabled && (
                    <span className="text-xs text-gray-500 mt-1 ml-6">Optional - for instant buyer communication</span>
                  )}
                </div>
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
              </div>
              <div className="flex-1 flex items-start">
              {whatsappEnabled ? (
              <div className="relative flex items-center border border-[#CBD5E1] rounded-full overflow-hidden hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:shadow-[0_0_0_1px_#10D1FC] transition-all w-full">
                <div className="relative">
                  <Popover
                    opened={whatsappModalOpened}
                    onChange={setWhatsappModalOpened}
                    position="bottom-start"
                    offset={8}
                    withArrow
                    shadow="md"
                    width={400}
                    withinPortal
                    middlewares={{ flip: true, shift: true }}
                  >
                    <Popover.Target>
                      <button
                        type="button"
                        onClick={() => {
                          if (whatsappEnabled) {
                            setWhatsappModalOpened(!whatsappModalOpened);
                            setWhatsappSearchQuery('');
                          }
                        }}
                        disabled={!whatsappEnabled}
                        className="h-[42px] w-[50px] rounded-l-full border-r border-[#CBD5E1] px-2 flex items-center justify-center cursor-pointer bg-transparent hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0">
                          <span className="text-3xl leading-none flex items-center justify-center">
                            {countryCodes.find(c => c.value === whatsappCountryCode)?.flag || '🇮🇱'}
                          </span>
                        </div>
                      </button>
                    </Popover.Target>
                    <Popover.Dropdown>
                      <div className="space-y-2 p-1">
                        <TextInput
                          placeholder="Search country..."
                          value={whatsappSearchQuery}
                          onChange={(e) => setWhatsappSearchQuery(e.target.value)}
                          styles={{
                            input: {
                              height: '38px',
                              fontSize: '13px',
                              borderRadius: '10px'
                            }
                          }}
                          classNames={classes}
                        />
                        <ScrollArea h={300}>
                          <div className="space-y-0.5">
                            {filteredWhatsappCountries.map((country) => (
                              <button
                                key={country.value}
                                type="button"
                                onClick={() => {
                                  setWhatsappCountryCode(country.value);
                                  form.setFieldValue('whatsappCountry', country.value);
                                  setWhatsappModalOpened(false);
                                  setWhatsappSearchQuery('');
                                }}
                                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${
                                  whatsappCountryCode === country.value ? 'bg-blue-50' : ''
                                }`}
                              >
                                <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                                  {country.flag}
                                </div>
                                <span className="text-xs text-gray-700 flex-1 text-left">{country.label}</span>
                                <span className="text-xs font-bold text-gray-900">{country.code}</span>
                              </button>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </Popover.Dropdown>
                  </Popover>
                </div>
                <TextInput
                  placeholder="(000) 000-0000"
                  value={form.values.whatsapp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    form.setFieldValue('whatsapp', value);
                  }}
                  maxLength={15}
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
                      paddingLeft: '50px',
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
              ) : (
                <div className="h-[42px] w-full"></div>
              )}
              </div>
            </div>
            
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Years of Experience
              </label>
              <NumberInput
                placeholder="e.g, 6+"
                {...form.getInputProps("personalYearsOfExperience")}
                radius="xl"
                size="md"
                classNames={classes}
                leftSection={<MdOutlineCalendarToday className="w-4 h-4 text-gray-400" />}
                min={0}
                max={100}
                allowDecimal={false}
                styles={{
                  input: { 
                    height: '42px', 
                    fontSize: '14px', 
                    paddingLeft: '40px',
                    paddingTop: '0',
                    paddingBottom: '0',
                    paddingRight: '12px'
                  }
                }}
              />
            </div>
          </div>
        </div>
        

        {/* Action Buttons */}
        <Group justify="end" className="pt-4 mt-6">
          <button
            type="button"
            onClick={handleClose}
            disabled={createUserMutation.isLoading}
            className="bg-white border border-[#CBD5E1] hover:border-[#475569] text-[14px] font-medium text-[#475569] py-2 px-5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              form.onSubmit((values) => handleSubmit(values, false))();
            }}
            disabled={createUserMutation.isLoading || !form.isValid()}
            className="bg-[#10D1FC] bg-opacity-80 hover:bg-opacity-100 text-white text-[14px] font-medium py-2 px-5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {createUserMutation.isLoading ? "Creating..." : "Create"}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              form.onSubmit((values) => handleSubmit(values, true))();
            }}
            disabled={createUserMutation.isLoading || !form.isValid()}
            className={`
              ${createUserMutation.isLoading || !form.isValid()
                ? 'bg-[#ECF2FF] text-[#10D1FC] border border-[#10D1FC]'
                : 'bg-[#10D1FC] text-white hover:bg-[#0DB8D9]'
              }
              disabled:cursor-not-allowed text-[14px] font-medium py-2 px-5 rounded-full transition-all
            `}
          >
            {createUserMutation.isLoading ? "Sending..." : "Send Credentials"}
          </button>
        </Group>
      </form>
    </Modal>
  );
};

export default AddUserModal;