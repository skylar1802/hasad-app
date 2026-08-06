export default function StatCard({ label, value, sub, color }) {
  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl shadow-sm">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-bold" style={{ color: color || 'inherit' }}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}
