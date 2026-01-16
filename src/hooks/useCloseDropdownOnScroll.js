import { useState, useEffect } from 'react';

/**
 * Hook to close Mantine Select/MultiSelect dropdowns on scroll
 * Can be used for a single dropdown or multiple dropdowns
 * 
 * @param {string} uniqueId - Unique identifier for this dropdown (optional for single dropdown)
 * @returns {object|function} For single dropdown: returns props object. For multiple: returns getter function
 * 
 * @example Single dropdown:
 * const dropdownProps = useCloseDropdownOnScroll();
 * <Select {...dropdownProps} data={options} />
 * 
 * @example Multiple dropdowns:
 * const getDropdownProps = useCloseDropdownOnScroll();
 * <Select {...getDropdownProps('elevator-0')} data={options} />
 */
export const useCloseDropdownOnScroll = (uniqueId = null) => {
  const [openDropdowns, setOpenDropdowns] = useState({});

  // Handle scroll to close all open dropdowns (only on page/container scroll, not dropdown scroll)
  useEffect(() => {
    const handleScroll = (event) => {
      // Check if scroll event originated from inside a Mantine dropdown
      const target = event.target || event.currentTarget;
      
      // Skip if target is window or document (these are page scrolls)
      if (target === window || target === document || target === document.documentElement || target === document.body) {
        // This is a page scroll, close dropdowns
        if (Object.keys(openDropdowns).length > 0) {
          setOpenDropdowns({});
        }
        return;
      }
      
      // For other targets, check if they're inside a dropdown or MultiSelect values container
      const isInsideDropdown = target && typeof target.closest === 'function' && (
        target.closest('[data-mantine-portal]') || 
        target.closest('.mantine-Select-dropdown') ||
        target.closest('.mantine-MultiSelect-dropdown') ||
        target.closest('[role="listbox"]') ||
        target.closest('.mantine-Combobox-dropdown') ||
        target.closest('[data-position]') || // Mantine dropdown positioning attribute
        target.closest('.mantine-MultiSelect-values') || // MultiSelect values container (badges)
        target.closest('.mantine-MultiSelect-input') || // MultiSelect input wrapper
        target.closest('[data-mantine-combobox-target]') || // Combobox target
        target.closest('.mantine-MultiSelect-value') || // Individual badge/value
        target.closest('.mantine-MultiSelect-valueRemove') // Remove button on badges
      );
      
      // Only close if scrolling outside the dropdown
      if (!isInsideDropdown && Object.keys(openDropdowns).length > 0) {
        setOpenDropdowns({});
      }
    };

    // Listen to scroll on window
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });

    // Also listen to common scrollable containers (but not dropdowns)
    const setupScrollListeners = () => {
      const commonScrollContainers = document.querySelectorAll(
        'main, [data-scroll-container], .overflow-y-auto, .overflow-auto'
      );
      
      commonScrollContainers.forEach(container => {
        // Skip if container is inside a dropdown
        const isDropdownContainer = container.closest('[data-mantine-portal]') ||
                                   container.closest('.mantine-Select-dropdown') ||
                                   container.closest('.mantine-MultiSelect-dropdown');
        
        if (!isDropdownContainer) {
          container.addEventListener('scroll', handleScroll, { passive: true });
        }
      });
    };

    // Setup initial listeners
    setupScrollListeners();

    // Watch for new scrollable containers (but exclude dropdowns)
    const observer = new MutationObserver(() => {
      setupScrollListeners();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      const commonScrollContainers = document.querySelectorAll(
        'main, [data-scroll-container], .overflow-y-auto, .overflow-auto'
      );
      commonScrollContainers.forEach(container => {
        container.removeEventListener('scroll', handleScroll);
      });
      observer.disconnect();
    };
  }, [openDropdowns]);

  // If uniqueId is provided, return props for that specific dropdown
  if (uniqueId) {
    return {
      dropdownOpened: openDropdowns[uniqueId] || false,
      onDropdownOpen: () => setOpenDropdowns(prev => ({ ...prev, [uniqueId]: true })),
      onDropdownClose: () => setOpenDropdowns(prev => {
        const newState = { ...prev };
        delete newState[uniqueId];
        return newState;
      }),
    };
  }

  // Return a getter function for multiple dropdowns
  return (id) => {
    const baseProps = {
      dropdownOpened: openDropdowns[id] || false,
      onDropdownOpen: () => setOpenDropdowns(prev => ({ ...prev, [id]: true })),
    };
    
    // Only add onDropdownClose if we need to manage the state
    // This prevents interference with form state
    baseProps.onDropdownClose = () => {
      setOpenDropdowns(prev => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    };
    
    return baseProps;
  };
};

