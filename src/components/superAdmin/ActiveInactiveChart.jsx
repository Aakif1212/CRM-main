import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts"

export function ActiveInactiveChart({ data }) {
  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Active & Inactive User</h3>
      <div 
        className="h-80 flex items-center justify-center" 
        style={{ outline: 'none' }}
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        tabIndex={-1}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip value={(value) => `${value}`} />
            <Legend />
          </PieChart>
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
