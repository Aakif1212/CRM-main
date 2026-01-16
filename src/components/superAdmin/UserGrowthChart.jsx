import { useMemo } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export function UserGrowthChart({ data, totalUsers }) {
  // Ensure data is an array and has proper structure
  const chartData = Array.isArray(data) ? data : [];
  
  // Calculate the maximum value based on totalUsers from API response
  const maxValue = useMemo(() => {
    // Use totalUsers if provided, otherwise fallback to calculating from chart data
    if (totalUsers !== undefined && totalUsers !== null) {
      // Round up to the next multiple of 10 (which is also a multiple of 5)
      // This ensures the max is always greater than totalUsers
      if (totalUsers === 0) return 10;
      
      // Calculate next multiple of 10
      const nextMultipleOf10 = Math.ceil(totalUsers / 10) * 10;
      
      // If totalUsers is already a multiple of 10, add 10 to ensure it's greater
      if (totalUsers % 10 === 0) {
        return totalUsers + 10;
      }
      
      return nextMultipleOf10;
    }
    
    // Fallback: calculate from chart data if totalUsers not provided
    if (chartData.length === 0) return 10;
    
    let max = 0;
    chartData.forEach(item => {
      const values = [
        item.user || 0,
        item.agent || 0,
        item.developer || 0,
        item.owner || 0,
        item.totalUsers || 0
      ];
      const itemMax = Math.max(...values);
      if (itemMax > max) max = itemMax;
    });
    
    // Round up to the next nice number (multiple of 5 or 10)
    if (max === 0) return 10;
    const rounded = Math.ceil(max / 5) * 5;
    return rounded;
  }, [chartData, totalUsers]);
  
  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Users Growth Overtime</h3>
      <div 
        className="h-80" 
        style={{ outline: 'none' }}
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        tabIndex={-1}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" />
            <YAxis domain={[0, maxValue]}  tick={{ direction: "ltr" }}
  tickFormatter={(value) => String(value)}
 />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="user" stroke="#EC407A" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Total Users" />
            <Line type="monotone" dataKey="agent" stroke="#9C27B0" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Agents" />
            <Line type="monotone" dataKey="developer" stroke="#2196F3" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Developers" />
            <Line type="monotone" dataKey="owner" stroke="#00BCD4" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Private Owners" />
            <Line type="monotone" dataKey="marketer" stroke="#FF9800" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Marketer" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <style>{`
        .h-80 svg {
          outline: none !important;
          user-select: none;
        }
        .h-80 svg:focus {
          outline: none !important;
        }
        .h-80 svg *:focus {
          outline: none !important;
        }
        .h-80 svg * {
          outline: none !important;
        }
      `}</style>
    </div>
  )
}
