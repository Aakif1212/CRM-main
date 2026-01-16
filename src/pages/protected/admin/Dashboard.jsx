import React from 'react'
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Users, BarChart3, Building2, Zap, Heart } from "lucide-react"
import { StatCard } from "../../../components/superAdmin/StatCard"
import { UserGrowthChart } from "../../../components/superAdmin/UserGrowthChart"
import { ActiveInactiveChart } from "../../../components/superAdmin/ActiveInactiveChart"
import { ListingsProjectsChart } from "../../../components/superAdmin/ListingsProjectsChart"
import { StatusBreakdownChart } from "../../../components/superAdmin/StatusBreakdownChart"
import { DateRangeFilter } from "../../../components/superAdmin/DateRangeFilter"
import { ListingProjectsCard } from "../../../components/superAdmin/ListingProjectsCard"
import useSuperAdmin from "../../../hooks/useSuperAdmin"

// Map filter label to API filterType
const filterTypeMap = {
    "Current Week": "current_week",
    "Current Month": "current_month",
    "Current Year": "current_year",
   
}

const Dashboard = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("Current Month")
    const [dateRange, setDateRange] = useState({ startDate: null, endDate: null })
    const { useGetDashboard } = useSuperAdmin();
    
    // Get filterType from filter label
    const filterType = filter === "Custom" ? "custom" : (filterTypeMap[filter] || "current_month");
    
    // Fetch dashboard data
    const { data: dashboardData, isLoading, isError, error } = useGetDashboard(filterType, dateRange);
    
    const handleFilterChange = (newFilter) => {
        setFilter(newFilter)
        if (newFilter !== "Custom") {
            setDateRange({ startDate: null, endDate: null })
        }
    }

    const handleDateRangeChange = (range) => {
        setDateRange(range)
        // When dates are selected, automatically set filter to Custom
        if (range.startDate && range.endDate) {
            setFilter("Custom")
        }
    }
    
    // Show loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <div className="text-lg text-gray-600">Loading ...</div>
                </div>
            </div>
        );
    }
    
    // Show error state
    if (isError || !dashboardData) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 mb-2">Error loading dashboard</div>
                    <div className="text-sm text-gray-600">{error?.message || 'An error occurred'}</div>
                </div>
            </div>
        );
    }
    
    // Extract data from API response
    const { users, properties } = dashboardData;
    
    // Helper function to fill missing months with 0 values
    const fillMissingMonths = (data, dataKeys) => {
        if (!Array.isArray(data) || data.length === 0) return [];
        
        const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        // Find the last month with data
        const monthIndices = data.map(item => monthOrder.indexOf(item.month)).filter(idx => idx !== -1);
        if (monthIndices.length === 0) return [];
        
        const lastDataMonthIndex = Math.max(...monthIndices);
        
        // Create a map of existing data by month
        const dataMap = new Map(data.map(item => [item.month, item]));
        
        // Fill in all months up to the last data month
        const filledData = [];
        for (let i = 0; i <= lastDataMonthIndex; i++) {
            const month = monthOrder[i];
            if (dataMap.has(month)) {
                // Use existing data
                filledData.push(dataMap.get(month));
            } else {
                // Fill with zeros
                const zeroEntry = { month };
                dataKeys.forEach(key => {
                    zeroEntry[key] = 0;
                });
                filledData.push(zeroEntry);
            }
        }
        
        return filledData;
    };
    
    // Transform growth over time data to fill missing months and convert to cumulative totals
    const userGrowthDataRaw = fillMissingMonths(users?.growthOverTime || [], ['user', 'agent', 'developer', 'owner', 'marketer']);
    
    // Convert monthly additions to cumulative totals
    const userGrowthData = userGrowthDataRaw.map((item, index) => {
        if (index === 0) {
            return {
                ...item,
                totalUsers: item.user || 0 // Initialize with first month's user count
            };
        }
        // For subsequent months, add to previous month's totals
        const prev = userGrowthDataRaw[index - 1];
        return {
            month: item.month,
            user: (prev.user || 0) + (item.user || 0),
            agent: (prev.agent || 0) + (item.agent || 0),
            developer: (prev.developer || 0) + (item.developer || 0),
            owner: (prev.owner || 0) + (item.owner || 0),
            marketer: (prev.marketer || 0) + (item.marketer || 0),
            totalUsers: (prev.user || 0) + (item.user || 0), // Same as user for cumulative
        };
    });
    
    // Update the last month to match current totals from API
    if (userGrowthData.length > 0 && users) {
        const lastMonthIndex = userGrowthData.length - 1;
        const lastMonth = userGrowthData[lastMonthIndex];
        // Create a new object instead of mutating the read-only one
        userGrowthData[lastMonthIndex] = {
            ...lastMonth,
            agent: users.agents || lastMonth.agent,
            developer: users.developers || lastMonth.developer,
            owner: users.privateOwners || lastMonth.owner,
            marketer: users.marketers || users.markters || lastMonth.marketer, // Handle both spellings
            // Set user to totalUsers from API
            user: users.totalUsers || lastMonth.user,
            totalUsers: users.totalUsers || lastMonth.user,
        };
    }
    
    // Transform listings/projects growth over time data to fill missing months and convert to cumulative totals
    const listingsGrowthDataRaw = fillMissingMonths(properties?.growthOverTime || [], ['listings', 'projects']);
    
    // Convert monthly additions to cumulative totals (same logic as users)
    const listingsGrowthData = listingsGrowthDataRaw.map((item, index) => {
        if (index === 0) {
            return item; // First month is the base
        }
        // For subsequent months, add to previous month's totals
        const prev = listingsGrowthDataRaw[index - 1];
        return {
            month: item.month,
            listings: (prev.listings || 0) + (item.listings || 0),
            projects: (prev.projects || 0) + (item.projects || 0),
        };
    });
    
    // Update the last month to match current totals from API
    // Calculate total from statusBreakdown (which includes all listings + projects)
    if (listingsGrowthData.length > 0 && properties) {
        // Total from statusBreakdown represents all properties (listings + projects combined)
        const totalProperties = (properties.statusBreakdown?.published || 0) + 
                               (properties.statusBreakdown?.pending || 0) + 
                               (properties.statusBreakdown?.inReview || 0) + 
                               (properties.statusBreakdown?.rejected || 0);
        
        // If we have growthOverTime data, use it (it should already represent totals)
        // Otherwise, we can't split listings vs projects from statusBreakdown alone
        // So we'll keep the growthOverTime values as they are
        if (listingsGrowthDataRaw.length > 0) {
            const lastRawMonth = listingsGrowthDataRaw[listingsGrowthDataRaw.length - 1];
            const lastMonthIndex = listingsGrowthData.length - 1;
            const lastMonth = listingsGrowthData[lastMonthIndex];
            // Create a new object instead of mutating the read-only one
            listingsGrowthData[lastMonthIndex] = {
                ...lastMonth,
                listings: lastRawMonth.listings || lastMonth.listings,
                projects: lastRawMonth.projects || lastMonth.projects,
            };
        }
    }
    
    // Transform active/inactive users data for chart (calculate percentages)
    const activePercentage = users?.activeUsers || 0;
    const inactivePercentage = users?.inactiveUsers || 0;
    
    const activeInactiveData = [
        { name: "Active Users", value: activePercentage, fill: "#00BCD4" },
        { name: "Inactive Users", value: inactivePercentage, fill: "#2C3E50" }
    ];
    
    // Transform status breakdown data for chart (calculate percentages)
    
    const publishedPercentage = properties?.statusBreakdown?.published || 0;
    const pendingPercentage =     properties?.statusBreakdown?.pending || 0;
    const inReviewPercentage = properties?.statusBreakdown?.inReview || 0;
    const rejectedPercentage = properties?.statusBreakdown?.rejected || 0;
    
    const statusBreakdownData = [
        { name: "Published", value: publishedPercentage, fill: "#4CAF50" },
        { name: "Pending", value: pendingPercentage, fill: "#2C3E50" },
        { name: "In Review", value: inReviewPercentage, fill: "#FFC107" },
        { name: "Rejected", value: rejectedPercentage, fill: "#F44336" }
    ];
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        {/* Header */}
        <div className="mb-8 flex bg-white p-4 rounded-lg  border border-[#E5E7EB] justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <DateRangeFilter 
            onFilterChange={handleFilterChange} 
            currentFilter={filter}
            onDateRangeChange={handleDateRangeChange}
            dateRange={dateRange}
          />
        </div>
  
        {/* LifeMatch Users Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">LifeMatch Users</h2>
            <button 
              onClick={() => navigate('/superadmin/users')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 font-medium"
            >
              <Users size={18} />
              <span>All Users</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
  
          {/* User Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
            <StatCard title="Total Users" value={users?.totalUsers || 0} icon={Users} color="bg-[#FCF8FB]" iconColor="text-[#F765A3]" />
            <StatCard title="New Users" value={users?.newUsers || 0} icon={Users} color="bg-[#FFF1E0]" iconColor="text-[#FF1000]" />
            <StatCard title="Agents" value={users?.agents || 0} icon={Users} color="bg-[#FBEBFF]" iconColor="text-[#A155B9]" />
            <StatCard title="Developers" value={users?.developers || 0} icon={Users} color="bg-[#E2E8F0]" iconColor="text-[#1A56DB]" />
            <StatCard title="Private Owners" value={users?.privateOwners || 0} icon={Users} color="bg-[#EBFEFF]" iconColor="text-[#10D1FC]" />
            <StatCard title="Marketer" value={users?.marketers || 0} icon={Users} color="bg-[#FFF5EB]" iconColor="text-[#FF9800]" />
          </div>
  
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <UserGrowthChart data={userGrowthData} />
            </div>
            <ActiveInactiveChart data={activeInactiveData} />
          </div>
        </div>
  
        {/* Listings & Projects Section */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Listings & Projects</h2>
            <button 
              onClick={() => navigate('/superadmin/listings-projects')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 font-medium"
            >
              <Building2 size={18} />
              <span>All Listings</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
  
          {/* Listings Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <ListingProjectsCard
              title="Published Listings"
              value={properties?.listings?.published || 0}
              icon={BarChart3}
              color="text-[#10D1FC]"
            />
            <ListingProjectsCard
              title="Published Projects"
              value={properties?.projects?.published || 0}
              icon={Building2}
              color="text-[#10D1FC]"
            />
            <ListingProjectsCard
              title="Waiting for reviews"
              value={properties?.waitingForReviews || 0}
              icon={Heart}
              color="text-[#10D1FC]"
            />
            <ListingProjectsCard
              title="Boosted Listings"
              value={properties?.listings?.boosted || 0}
              icon={Zap}
              color="text-[#10D1FC]"
            />
            <ListingProjectsCard
              title="Boosted Projects"
              value={properties?.projects?.boosted || 0}
              icon={Zap}
              color="text-[#10D1FC]"
            />
          </div>
  
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ListingsProjectsChart data={listingsGrowthData} />
            </div>
            <StatusBreakdownChart data={statusBreakdownData} />
          </div>
        </div>
      </div>
      )
}

export default Dashboard