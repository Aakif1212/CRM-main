export function StatCard({ title, value, icon: Icon, color, iconColor }) {
    return (
      <div className="border border-gray-200 rounded-lg p-6 bg-white hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600 font-medium">{title}</p>
            <p className={`text-3xl font-bold  mt-2 ${iconColor}`}>{value.toLocaleString()}</p>
          </div>
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon size={24} className={iconColor} />
          </div>
        </div>
      </div>
    )
  }
  