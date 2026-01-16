import { useState, useRef, useEffect } from "react"
import { Filter } from "lucide-react"
import dayjs from "dayjs"

export function DateRangeFilter({ onFilterChange, currentFilter, onDateRangeChange, dateRange: dateRangeProp }) {
  const [opened, setOpened] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  const [selectedFilter, setSelectedFilter] = useState(currentFilter)
  const getToday = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
  }
  
  // Parse dateRange prop (strings) into Date objects
  const parseDateRange = () => {
    if (dateRangeProp?.startDate && dateRangeProp?.endDate) {
      const start = new Date(dateRangeProp.startDate)
      const end = new Date(dateRangeProp.endDate)
      start.setHours(0, 0, 0, 0)
      end.setHours(0, 0, 0, 0)
      return [start, end]
    }
    return [null, null]
  }
  
  const [dateRange, setDateRange] = useState(parseDateRange())
  const popoverRef = useRef(null)
  const buttonRef = useRef(null)

  const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = (date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay()
    // Convert Sunday (0) to 6, and shift other days: Monday=0, Tuesday=1, etc.
    return day === 0 ? 6 : day - 1
  }

  const monthName = selectedMonth.toLocaleString("default", { month: "long", year: "numeric" })
  const todayDate = new Date()
  const currentDate = todayDate.getDate()
  const currentMonthYear =
    todayDate.getMonth() === selectedMonth.getMonth() && todayDate.getFullYear() === selectedMonth.getFullYear()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setOpened(false)
      }
    }

    if (opened) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [opened])

  // Sync selectedFilter with currentFilter prop
  useEffect(() => {
    if (currentFilter) {
      setSelectedFilter(currentFilter)
      // If filter is not Custom, clear date range
      if (currentFilter !== "Custom") {
        setDateRange([null, null])
      }
    }
  }, [currentFilter])

  // Sync dateRange with prop from parent
  useEffect(() => {
    if (dateRangeProp?.startDate && dateRangeProp?.endDate) {
      const start = new Date(dateRangeProp.startDate)
      const end = new Date(dateRangeProp.endDate)
      start.setHours(0, 0, 0, 0)
      end.setHours(0, 0, 0, 0)
      const parsed = [start, end]
      setDateRange(parsed)
      // Update selected month to show the start date if available
      if (parsed[0]) {
        setSelectedMonth(new Date(parsed[0]))
      }
    } else if (selectedFilter !== "Custom") {
      // Clear date range if not Custom filter
      setDateRange([null, null])
    }
  }, [dateRangeProp?.startDate, dateRangeProp?.endDate, selectedFilter])

  const handlePrevMonth = () => {
    setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1))
  }

  const handleNextMonth = () => {
    setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1))
  }

  const handleDateClick = (day) => {
    const clickedDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), day)
    clickedDate.setHours(0, 0, 0, 0)

    let newRange
    if (!dateRange[0]) {
      newRange = [clickedDate, null]
      setDateRange(newRange)
    } else if (!dateRange[1]) {
      if (clickedDate < dateRange[0]) {
        newRange = [clickedDate, dateRange[0]]
      } else {
        newRange = [dateRange[0], clickedDate]
      }
      setDateRange(newRange)
    } else {
      newRange = [clickedDate, null]
      setDateRange(newRange)
    }

    // If both dates are selected, automatically treat as custom and notify parent
    if (newRange[0] && newRange[1] && onDateRangeChange) {
      // Set filter to show custom dates
      setSelectedFilter("Custom")
      onFilterChange("Custom")
      // Notify parent with date range
      onDateRangeChange({
        startDate: formatDate(newRange[0]),
        endDate: formatDate(newRange[1])
      })
    }
  }

  const isDateInRange = (day) => {
    // Check both internal state and prop
    const startDate = dateRange[0] || (dateRangeProp?.startDate ? new Date(dateRangeProp.startDate) : null)
    const endDate = dateRange[1] || (dateRangeProp?.endDate ? new Date(dateRangeProp.endDate) : null)
    
    if (!startDate || !endDate) return false
    const checkDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), day)
    checkDate.setHours(0, 0, 0, 0)
    return checkDate >= startDate && checkDate <= endDate
  }

  const isRangeBoundary = (day) => {
    // Check both internal state and prop
    const startDate = dateRange[0] || (dateRangeProp?.startDate ? new Date(dateRangeProp.startDate) : null)
    const endDate = dateRange[1] || (dateRangeProp?.endDate ? new Date(dateRangeProp.endDate) : null)
    
    const checkDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), day)
    checkDate.setHours(0, 0, 0, 0)
    
    if (!startDate) return false
    const startDateNormalized = new Date(startDate)
    startDateNormalized.setHours(0, 0, 0, 0)
    const isSameAsStart = dayjs(checkDate).isSame(startDateNormalized, "date")
    
    let isSameAsEnd = false
    if (endDate) {
      const endDateNormalized = new Date(endDate)
      endDateNormalized.setHours(0, 0, 0, 0)
      isSameAsEnd = dayjs(checkDate).isSame(endDateNormalized, "date")
    }
    return isSameAsStart || isSameAsEnd
  }

  const formatDate = (date) => {
    if (!date) return null
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Format date for display in button (more readable format)
  const formatDateForDisplay = (date) => {
    if (!date) return null
    const dateObj = date instanceof Date ? date : new Date(date)
    const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    const day = String(dateObj.getDate()).padStart(2, '0')
    const year = dateObj.getFullYear()
    return `${month}/${day}/${year}`
  }

  const handleFilterSelect = (filterType) => {
    setSelectedFilter(filterType)
    
    // For predefined filters (Current Week, Month, Year), clear date range
    if (filterType !== "Custom") {
      setDateRange([null, null])
      if (onDateRangeChange) {
        onDateRangeChange({ startDate: null, endDate: null })
      }
    }
    
    onFilterChange(filterType)
    setOpened(false)
  }

  const renderCalendarDays = () => {
    const days = []
    const totalDays = daysInMonth(selectedMonth)
    const startingDayOfWeek = firstDayOfMonth(selectedMonth)

    // Empty cells before the first day
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), -i)
      days.push(
        <div key={`empty-${i}`} className="h-8 w-8 text-center text-gray-300 text-xs flex items-center justify-center">
          {prevDate.getDate()}
        </div>,
      )
    }

    // Days of the month
    for (let day = 1; day <= totalDays; day++) {
      const checkDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), day)
      checkDate.setHours(0, 0, 0, 0)
      
      // Check if there's a selected date range
      const startDate = dateRange[0] || (dateRangeProp?.startDate ? new Date(dateRangeProp.startDate) : null)
      const endDate = dateRange[1] || (dateRangeProp?.endDate ? new Date(dateRangeProp.endDate) : null)
      const hasDateRange = startDate && endDate
      
      // Only highlight today if no date range is selected
      const isToday = currentMonthYear && day === currentDate && !hasDateRange
      const inRange = isDateInRange(day)
      const isBoundary = isRangeBoundary(day)

      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={`h-8 w-8 flex items-center justify-center text-xs font-medium rounded cursor-pointer transition-colors
            ${
              isBoundary
                ? "bg-[#01A3FE] text-white font-bold"
                : inRange
                  ? "bg-[#EBFEFF] "
                  : isToday
                    ? "bg-[#01A3FE] text-white"
                    : "text-gray-600 hover:bg-gray-100"
            }`}
        >
          {day}
        </button>,
      )
    }

    return days
  }

  // Get display text for the button
  const getDisplayText = () => {
    // Check both internal state and prop
    const startDate = dateRange[0] || (dateRangeProp?.startDate ? new Date(dateRangeProp.startDate) : null)
    const endDate = dateRange[1] || (dateRangeProp?.endDate ? new Date(dateRangeProp.endDate) : null)
    
    if (selectedFilter === "Custom" && startDate && endDate) {
      return `${formatDateForDisplay(startDate)} - ${formatDateForDisplay(endDate)}`
    }
    return selectedFilter
  }

  return (
    <div className="relative inline-block">
      <div className="flex border border-gray-300 rounded-full bg-white transition-colors overflow-hidden">
        <button
          ref={buttonRef}
          onClick={() => setOpened(!opened)}
          className="flex-1 px-4 py-2 text-gray-700 font-medium text-sm text-left hover:bg-gray-50 rounded-l-full transition-colors"
        >
          {getDisplayText()}
        </button>
        <div className="h-full w-px bg-gray-300 my-1"></div>
        <button
          ref={buttonRef}
          onClick={() => setOpened(!opened)}
          className="px-3 py-2 bg-gray-100 border-l border-gray-300 hover:bg-gray-200 flex items-center justify-center transition-colors rounded-r-full"
        >
          <Filter size={16} className="text-gray-500" />
        </button>
      </div>

      {opened && (
        <div
          ref={popoverRef}
          className="absolute top-full mt-2 right-0 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-80"
        >
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded text-gray-600">
              <span className="text-lg font-bold">&lt;</span>
            </button>
            <h3 className="text-sm font-bold text-gray-900">{monthName}</h3>
            <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded text-gray-600">
              <span className="text-lg font-bold">&gt;</span>
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-3">
            {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
              <div key={day} className="h-8 flex items-center justify-center text-xs font-semibold text-gray-500">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1 mb-4">{renderCalendarDays()}</div>

          {/* Quick Filter Buttons */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleFilterSelect("Current Week")}
                className={`px-3 py-2 rounded-full text-xs font-medium border transition-colors ${
                  selectedFilter === "Current Week"
                    ? "bg-cyan-100 text-cyan-700 border-cyan-300"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                }`}
              >
                Current Week
              </button>
              <button
                onClick={() => handleFilterSelect("Current Month")}
                className={`px-3 py-2 rounded-full text-xs font-medium border transition-colors ${
                  selectedFilter === "Current Month"
                    ? "bg-cyan-100 text-cyan-700 border-cyan-300"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                }`}
              >
                Current Month
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => handleFilterSelect("Current Year")}
                className={`px-3 py-2 rounded-full text-xs font-medium border transition-colors ${
                  selectedFilter === "Current Year"
                    ? "bg-cyan-100 text-cyan-700 border-cyan-300"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                }`}
              >
                Current Year
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
