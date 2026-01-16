import { useMemo } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export function ListingsProjectsChart({ data }) {
  // Ensure data is an array and has proper structure
  const chartData = Array.isArray(data) ? data : [];
  
  // Calculate the maximum value from all data points
  const maxValue = useMemo(() => {
    if (chartData.length === 0) return 10; // Default to 10 if no data
    
    let max = 0;
    chartData.forEach(item => {
      const values = [
        item.listings || 0,
        item.projects || 0
      ];
      const itemMax = Math.max(...values);
      if (itemMax > max) max = itemMax;
    });
    
    // Round up to the next nice number (multiple of 5 or 10)
    if (max === 0) return 10;
    const rounded = Math.ceil(max / 5) * 5;
    return rounded;
  }, [chartData]);
  
  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Listings & Projects Overtime</h3>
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
            <YAxis domain={[0, maxValue]}
                tick={{ direction: "ltr" }}
  tickFormatter={(value) => String(value)}

            />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="listings" stroke="#2C3E50" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="projects" stroke="#00BCD4" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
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
