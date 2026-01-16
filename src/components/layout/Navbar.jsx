import {
  IconSearch,
  IconBell,
  IconChevronDown,
  IconMail,
  IconLogout,
  IconMenu2,
  IconX,
  IconUser,
} from "@tabler/icons-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { US, IL } from "country-flag-icons/react/3x2";
import {
  setDocumentDirection,
  getStoredLanguage,
} from "../../utils/directionHandler";
import { useAuth } from "../../providers/AuthProvider";
import { useNavigate } from "react-router-dom";
import { useClickOutside } from "@mantine/hooks";
import { Popover } from "@mantine/core";
import useSuperAdmin from "../../hooks/useSuperAdmin";
import {
  useGetAllProperties,
  useGetSuperAdminProperties,
} from "../../hooks/useProperties";

const Navbar = () => {
  const [isFocused, setIsFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [localSearchValue, setLocalSearchValue] = useState("");
  const [searchPopoverOpened, setSearchPopoverOpened] = useState(false);
  const [language, setLanguage] = useState(getStoredLanguage());
  const [direction, setDirection] = useState(language === "he" ? "rtl" : "ltr");
  const [currency, setCurrency] = useState("usd");
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const searchDebounceRef = useRef(null);
  const { useGetUsers } = useSuperAdmin();

  const isSuperAdmin = user?.role === "superadmin";

  // Debounced search value for API calls
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("");

  // Debounce search input
  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearchValue(localSearchValue);
    }, 300);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [localSearchValue]);

  // Fetch users - only for superadmin
  const usersQuery = isSuperAdmin
    ? useGetUsers(debouncedSearchValue || "", 1, 5, "all", {
        enabled: isSuperAdmin && !!debouncedSearchValue,
      })
    : { data: null, isLoading: false };

  // Fetch properties - for all roles
  const usePropertiesHook =
    user?.role === "superadmin"
      ? useGetSuperAdminProperties
      : useGetAllProperties;
  const { data: propertiesData, isLoading: propertiesLoading } =
    usePropertiesHook(
      {
        search: debouncedSearchValue || "",
        page: 1,
        limit: 5,
      },
      {
        enabled: !!debouncedSearchValue,
      }
    );
  const usersData = usersQuery.data;
  const usersLoading = usersQuery.isLoading;

  // Process search results
  const searchResults = {
    // Only include users if superadmin
    users:
      user?.role === "superadmin"
        ? usersData?.users || usersData?.data?.users || []
        : [],
    properties:
      propertiesData?.data?.properties || propertiesData?.properties || [],
  };

  const hasResults =
    searchResults.users.length > 0 || searchResults.properties.length > 0;
  const isLoading =
    (user?.role === "superadmin" ? usersLoading : false) || propertiesLoading;
  const showResults =
    debouncedSearchValue.length > 0 && (hasResults || isLoading);

  // Handle search input change
  const handleSearchChange = (value) => {
    setLocalSearchValue(value);
    setSearchValue(value);
    if (value.length > 0) {
      setSearchPopoverOpened(true);
    } else {
      setSearchPopoverOpened(false);
    }
  };

  // Handle result click
  const handleResultClick = (type, item) => {
    if (type === "user") {
      // Only superadmin can navigate to user pages
      if (user?.role === "superadmin") {
        navigate(`/superadmin/users/${item.id}`);
      }
    } else if (type === "property") {
      const isProject = item.developer || item.listingType === "project";
      const userRole = user?.role;

      // Navigate based on role
      if (userRole === "superadmin") {
        // Superadmin goes to listings-projects page
        if (isProject) {
          navigate(`/superadmin/listings-projects?tab=projects`);
        } else {
          navigate(`/superadmin/listings-projects?tab=listings`);
        }
      } else if (userRole === "agent") {
        // Agent goes to my-listings page
        navigate(`/agent/my-listings`);
      } else if (userRole === "private-owner" || userRole === "owner") {
        // Owner goes to my-listings page
        navigate(`/private-owner/my-listings`);
      } else if (userRole === "developer") {
        // Developer goes to my-projects page
        navigate(`/developer/my-projects`);
      } else if (userRole === "marketer") {
        // Marketer goes to my-projects page
        navigate(`/marketer/my-projects`);
      }
    }
    setSearchPopoverOpened(false);
    setLocalSearchValue("");
    setSearchValue("");
  };

  // Helper function to format role for display
  const formatRole = (role) => {
    const roleMap = {
      superadmin: "Super Admin",
      agent: "Agent",
      developer: "Developer",
      "private-owner": "Owner",
      marketer: "Marketer",
    };
    return roleMap[role] || role;
  };

  // Profile dropdown (desktop)
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Mobile drawer
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const drawerRef = useRef(null);
  const menuBtnRef = useRef(null);

  // Close desktop profile on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile drawer on outside click
  useEffect(() => {
    if (!isMobileOpen) return;
    const onClick = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) {
        setIsMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [isMobileOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setIsMobileOpen(false);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close with Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Body scroll lock while drawer open
  useEffect(() => {
    const original = document.body.style.overflow;
    if (isMobileOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = original;
    return () => {
      document.body.style.overflow = original;
    };
  }, [isMobileOpen]);

  const currencyOptions = [
    { value: "usd", label: "$", code: "USD" },
    { value: "ils", label: "₪", code: "ILS" },
  ];

  const languageOptions = [
    { value: "en", label: <US className="w-5 h-5 rounded-sm" />, code: "en" },
    { value: "he", label: <IL className="w-5 h-5 rounded-sm" />, code: "he" },
  ];

  

  const CustomSelect = ({ options, value, onChange, isCurrency }) => {
  const [isOpen, setIsOpen] = useState(false);
  const customSelectRef = useClickOutside(() => setIsOpen(false));

  // ✅ THIS IS THE FIX
  const finalOptions = isCurrency ? currencyOptions : options;

  const selectedOption = finalOptions.find((opt) => opt.value === value);

  
  
  return (
    <div ref={customSelectRef} className="relative">
      {/* <span style={{ fontFamily: 'Arial' }}>₪</span> */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-[60px] py-2 px-3 rounded-full bg-transparent border ${
          isMobileOpen ? "border-black text-black" : "border-white text-white"
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span
          translate="no"
          className="notranslate flex items-center justify-center w-4 h-4"
        >
          {selectedOption?.label}
        </span>
        <IconChevronDown size={16} />
      </button>

      {isOpen && (
        <div
        className={`absolute top-full mt-2 w-[60px] rounded-md shadow-lg z-50 overflow-hidden ${
          isCurrency ? "bg-white text-black" : "bg-white"
        } ${isMobileOpen ? "border-black" : "border-white"}`}
        role="listbox"
        >
          {finalOptions.map((option) => (
  <button
    key={option.value}
    type="button"
    onClick={() => {
      onChange(option.value);
      setIsOpen(false);
    }}
    className="flex items-center justify-center w-full py-2 hover:bg-gray-100"
    role="option"
    aria-selected={option.value === value}
  >
    <span
      translate="no"
      className="notranslate flex items-center justify-center h-4"
    >
      {option.label}
    </span>
  </button>
))}
        </div>
      )}
    </div>
  );
};


  const changeLanguage = useCallback((lang) => {
    const trySetLanguage = () => {
      const select = document.querySelector(".goog-te-combo");
      if (select) {
        const googleLang = lang === "he" ? "iw" : lang;
        if (select.value === googleLang) return;
        select.value = googleLang;
        select.dispatchEvent(new Event("change"));
        select.dispatchEvent(new Event("change", { bubbles: true }));
      } else {
        setTimeout(trySetLanguage, 300);
      }
    };
    trySetLanguage();
  }, []);

  const handleLanguageChange = (newLanguage) => {
    if (newLanguage === language) return;
    setLanguage(newLanguage);
    setDirection(newLanguage === "he" ? "rtl" : "ltr");
    setDocumentDirection(newLanguage);
    changeLanguage(newLanguage);
  };

  const openMobile = () => setIsMobileOpen(true);
  const closeMobile = () => {
    setIsMobileOpen(false);
    setTimeout(() => menuBtnRef.current?.focus(), 0);
  };

  return (
    <>
      <nav className="sticky top-0 left-0 right-0 z-[130] bg-gradient-to-b from-[#1BF1FB] to-[#01A3FE] py-2 md:py-3 md:shadow-md px-4 md:px-4 xl:px-6 ">
        <div className="flex justify-between items-center relative">
          {/* Left: Logo + Search */}
          <div className="flex gap-3 items-center">
            <div className="flex items-center cursor-pointer space-x-2 rtl:space-x-reverse">
              <img src={"/images/logo.png"} alt="Logo" className="w-10 h-10" />
              <span translate="no" className="text-white text-[20px] font-bold">
                LifeMatch.
              </span>
            </div>

            {/* Desktop search with Popover */}
            <Popover
              opened={searchPopoverOpened && showResults}
              onChange={setSearchPopoverOpened}
              position="bottom-start"
              width={700}
              withArrow
              shadow="md"
              withinPortal
            >
              <Popover.Target>
                <div
                  className={`${
                    isFocused
                      ? "border-[#10D1FC] shadow-[0_0_2px_2px_#CCFAFF]"
                      : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                  } bg-white hidden xl:flex items-center w-[350px] px-2 py-1 rounded-full transition-all duration-200`}
                >
                  <div className="text-white size-8 cursor-pointer bg-[#10D1FC] p-2 rounded-full">
                    <IconSearch size={18} />
                  </div>
                  <input
                    onFocus={() => {
                      setIsFocused(true);
                      if (localSearchValue.length > 0) {
                        setSearchPopoverOpened(true);
                      }
                    }}
                    onBlur={() => setIsFocused(false)}
                    type="text"
                    value={localSearchValue}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search..."
                    className="flex-1 w-full pl-1 pr-2 text-sm outline-none bg-white placeholder:text-gray-400 placeholder:text-[14px]  "
                    dir=""
                  />
                </div>
              </Popover.Target>
              <Popover.Dropdown>
                <div className="max-h-[500px] overflow-y-auto">
                  {isLoading ? (
                    <div className="p-4 text-center text-gray-500">
                      <div className="animate-spin h-6 w-6 border-2 border-[#10D1FC] border-t-transparent rounded-full mx-auto"></div>
                      <p className="mt-2 text-sm">Searching...</p>
                    </div>
                  ) : (
                    <div className="flex gap-4 p-3">
                      {/* Users Section */}
                      {searchResults.users.length > 0 && (
                        <div className="flex-1 min-w-0">
                          <div className="px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] rounded-t-lg">
                            <h3 className="text-xs font-semibold text-[#475569] uppercase">
                              Users
                            </h3>
                          </div>
                          <div className="divide-y divide-[#E2E8F0] max-h-[400px] overflow-y-auto">
                            {searchResults.users.map((user) => (
                              <button
                                key={user.id}
                                onClick={() => handleResultClick("user", user)}
                                className="w-full px-3 py-2 text-left hover:bg-[#F8FAFC] transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  {user.profileImage ? (
                                    <img
                                      src={user.profileImage}
                                      alt={user.fullName || "User"}
                                      className="w-10 h-10 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-[#EBFEFF] flex items-center justify-center">
                                      <IconUser size={20} color="#10D1FC" />
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-[#1E293B] truncate">
                                      {user.fullName ||
                                        user.email ||
                                        "Unknown User"}
                                    </p>
                                    <p className="text-xs text-[#64748B] truncate">
                                      {user.email || user.role || ""}
                                    </p>
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Properties Section */}
                      {searchResults.properties.length > 0 && (
                        <div className="flex-1 min-w-0">
                          <div className="px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] rounded-t-lg">
                            <h3 className="text-xs font-semibold text-[#475569] uppercase">
                              Properties
                            </h3>
                          </div>
                          <div className="divide-y divide-[#E2E8F0] max-h-[400px] overflow-y-auto">
                            {searchResults.properties.map((property) => {
                              const isProject =
                                property.developer ||
                                property.listingType === "project";
                              const title =
                                property.title ||
                                property.projectName ||
                                "Untitled";
                              const location =
                                property.location || property.city || "";

                              return (
                                <button
                                  key={property.id}
                                  onClick={() =>
                                    handleResultClick("property", property)
                                  }
                                  className="w-full px-3 py-2 text-left hover:bg-[#F8FAFC] transition-colors"
                                >
                                  <div className="flex items-center gap-3">
                                    {property.image ? (
                                      <img
                                        src={property.image}
                                        alt={title}
                                        className="w-10 h-10 rounded-lg object-cover"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-lg bg-[#EBFEFF] flex items-center justify-center">
                                        <IconSearch size={20} color="#10D1FC" />
                                      </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-[#1E293B] truncate">
                                        {title}
                                      </p>
                                      <p className="text-xs text-[#64748B] truncate">
                                        {location}
                                      </p>
                                    </div>
                                    {isProject && (
                                      <span className="px-2 py-0.5 bg-[#10D1FC] text-white text-[10px] font-semibold rounded-full">
                                        Project
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* No Results */}
                      {!isLoading &&
                        debouncedSearchValue.length > 0 &&
                        !hasResults && (
                          <div className="p-4 text-center text-gray-500">
                            <p className="text-sm">No results found</p>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              </Popover.Dropdown>
            </Popover>
          </div>

          {/* Right (desktop) */}
          <div className="hidden xl:flex items-center gap-5 text-white">
            {/* <button className="flex items-center gap-1 text-sm rtl:gap-1-reverse">
              <img
                src="/icons/list.png"
                alt="list-icon"
                className="w-[18px] h-[12px]"
              />
              Add Clients
            </button>

            <button className="flex items-center gap-1 text-sm rtl:gap-1-reverse">
              <img
                src="/icons/list.png"
                alt="list-icon"
                className="w-[18px] h-[12px]"
              />
              Add Listings
            </button> */}

            <IconBell size={24} className="cursor-pointer" />

            {/* Currency */}
            <CustomSelect
              options={currencyOptions}
              value={currency}
              onChange={(v) => setCurrency(v)}
              isCurrency
            />

            {/* Language */}
            <CustomSelect
              options={languageOptions}
              value={language}
              onChange={handleLanguageChange}
            />

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`flex items-center gap-2 cursor-pointer focus:outline-none ${
                  direction === "rtl" ? "flex-row-reverse" : ""
                }`}
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
              >
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user?.fullName || "Profile"}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#EBFEFF] flex items-center justify-center">
                    <IconUser size={20} color="#10D1FC" />
                  </div>
                )}
                <div
                  className={`leading-tight hidden md:block ${
                    direction === "rtl" ? "text-right" : "text-left"
                  }`}
                >
                  <p className="text-sm font-medium">{user?.fullName}</p>
                  <p className="text-[12px] text-white/80">
                    {formatRole(user?.role)}
                  </p>
                </div>
                <IconChevronDown
                  size={16}
                  className={`transition-transform ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-20 py-2">
                  {user?.role === "superadmin" && (
                    <button
                      className="flex cursor-pointer items-center gap-2 px-4 py-2 w-full text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => {
                        navigate("/superadmin/email-users");
                        setIsProfileOpen(false);
                      }}
                    >
                      <IconMail size={16} /> Email Users
                    </button>
                  )}
                  <button
                    className="flex cursor-pointer items-center gap-2 px-4 py-2 w-full text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => {
                      navigate(`/${user?.role}/profile`);
                      setIsProfileOpen(false);
                    }}
                  >
                    <IconUser size={16} /> Profile
                  </button>
                  <button
                    className="flex cursor-pointer items-center gap-2 px-4 py-2 w-full text-sm text-gray-700 hover:bg-gray-100"
                    onClick={logout}
                  >
                    <IconLogout size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile: menu button */}
          <div className="block xl:hidden">
            <button
              ref={menuBtnRef}
              type="button"
              aria-label="Open menu"
              aria-controls="mobile-drawer"
              aria-expanded={isMobileOpen}
              onClick={openMobile}
              className="p-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              <IconMenu2 className="text-white cursor-pointer" />
            </button>
          </div>
        </div>
      </nav>

      {/* ===== MOBILE DRAWER & OVERLAY ===== */}
      {/* Overlay */}
      <div
        aria-hidden={!isMobileOpen}
        className={`fixed inset-0 z-[140] bg-black/50 transition-opacity duration-300 ${
          isMobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMobile}
      />

      <aside
        id="mobile-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile menu"
        className={`fixed inset-y-0 right-0 z-[150] w-[85%] max-w-[360px] bg-white shadow-xl transition-transform duration-300 ${
          isMobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-end px-4 py-3">
          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close menu"
            className="p-2 rounded-md hover:bg-gray-100"
          >
            <IconX size={20} className="cursor-pointer" />
          </button>
        </div>

        <div className="px-4 py-3">
          <label htmlFor="m-search" className="sr-only">
            Search
          </label>
          <div className="flex items-center gap-2 border rounded-full px-3 py-2">
            <IconSearch size={18} />
            <input
              id="m-search"
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search..."
              className="flex-1 outline-none text-sm"
              dir="auto"
            />
          </div>
        </div>

        <div className="px-4 py-2 flex items-center gap-3">
          <button className="flex-1 text-sm px-3 py-2 rounded-lg border hover:bg-gray-50">
            + Add Clients
          </button>
          <button className="flex-1 text-sm px-3 py-2 rounded-lg border hover:bg-gray-50">
            + Add Listings
          </button>
          <button
            className="p-2 rounded-lg border hover:bg-gray-50"
            aria-label="Notifications"
          >
            <IconBell className="size-full" />
          </button>
        </div>

        {/* Selectors */}
        <div className="px-4 py-2 flex items-center gap-4">
          <div className="grow">
            <p className="text-xs text-gray-500 mb-1">Currency</p>
            <div className="w-[80px]">
              <div className="[&>button]:border [&>button]:border-gray-300 [&>button]:text-gray-800">
                <CustomSelect
                  options={currencyOptions}
                  value={currency}
                  onChange={(v) => setCurrency(v)}
                  isCurrency
                />
              </div>
            </div>
          </div>
          <div className="grow">
            <p className="text-xs text-gray-500 mb-1">Language</p>
            <div className="w-[80px]">
              <div className="[&>button]:border [&>button]:border-gray-300 [&>button]:text-gray-800">
                <CustomSelect
                  options={languageOptions}
                  value={language}
                  onChange={handleLanguageChange}
                />
              </div>
            </div>
          </div>
        </div>

        <nav className="px-4 mt-4">
          {user?.role === "superadmin" && (
            <button
              className="flex cursor-pointer items-center gap-2 py-2 px-4 rounded-lg border w-full text-sm text-gray-700 hover:bg-gray-100 mb-2"
              onClick={() => {
                navigate("/superadmin/email-users");
                closeMobile();
              }}
            >
              <IconMail size={16} /> Email Users
            </button>
          )}
          <button
            className="flex cursor-pointer items-center gap-2 py-2 px-4 rounded-lg border w-full text-sm text-gray-700 hover:bg-gray-100"
            onClick={() => {
              navigate(`/${user?.role}/profile`);
              closeMobile();
            }}
          >
            <IconUser size={16} /> Profile
          </button>
        </nav>

        {/* Profile card */}
        <div className="mt-4 px-4">
          <div className="flex items-center gap-3 p-3 border rounded-xl">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user?.fullName || "Profile"}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#EBFEFF] flex items-center justify-center">
                <IconUser size={24} color="#10D1FC" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.fullName ?? "Guest"}
              </p>
              <p className="text-xs text-gray-500">Welcome</p>
            </div>
          </div>
          <button
            onClick={() => {
              closeMobile();
              logout();
            }}
            className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800"
          >
            <IconLogout size={16} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
