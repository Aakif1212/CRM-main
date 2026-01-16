export function ListingProjectsCard({ title, value, icon: Icon, color }) {
    return (
      <div className="border border-gray-200 rounded-lg p-6 bg-white hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
       
          <div>
            <p className="text-sm text-gray-600 font-medium">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value.toLocaleString()}</p>
          </div>
          <div className={`p-3 rounded-lg bg-[#10D1FC]/10 `}>
            <Icon size={24} className={color} />
          </div>
        </div>
      </div>
    )
  }
  