'use client'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

interface FunnelItem { name: string; count: number; value: number; color: string }
interface SourceItem { name: string; count: number; color: string }
interface SellerItem { name: string; leads: number; converted: number; rate: number }

export function DashboardCharts({
  funnelData,
  sourceData,
  sellerData,
}: {
  funnelData: FunnelItem[]
  sourceData: SourceItem[]
  sellerData: SellerItem[]
}) {
  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Funnel chart */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Funil de Vendas</h3>
        <div className="space-y-2">
          {funnelData.map((stage, i) => {
            const maxCount = Math.max(...funnelData.map(s => s.count), 1)
            const width = Math.max((stage.count / maxCount) * 100, 8)
            return (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-brand-gray-300 truncate max-w-[120px]">{stage.name}</span>
                  <span className="font-medium text-brand-gray-400">{stage.count}</span>
                </div>
                <div className="h-5 bg-brand-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${width}%`, backgroundColor: stage.color }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Source pie chart */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Leads por Fonte</h3>
        {sourceData.length > 0 ? (
          <div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="count"
                  paddingAngle={2}
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [value, name]}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {sourceData.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-brand-gray-300">{s.name}</span>
                  </div>
                  <span className="font-medium text-brand-gray-400">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-brand-gray-300 text-sm text-center py-8">Sem dados</p>
        )}
      </div>

      {/* Seller performance bar chart */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Desempenho por Vendedor</h3>
        {sellerData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sellerData} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#D7D2CB" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#6E6259' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#3D3935' }} width={55} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }}
                formatter={(value, name) => [value, name === 'leads' ? 'Total' : 'Convertidos']}
              />
              <Bar dataKey="leads" fill="#D7D2CB" radius={[0, 4, 4, 0]} name="leads" />
              <Bar dataKey="converted" fill="#F3E600" radius={[0, 4, 4, 0]} name="converted" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-brand-gray-300 text-sm text-center py-8">Sem dados</p>
        )}
      </div>
    </div>
  )
}
