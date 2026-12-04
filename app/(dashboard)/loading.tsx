export default function DashboardLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-32 rounded-2xl border border-[#e7e0d6] bg-white p-6" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-24 rounded-xl border border-[#e7e0d6] bg-white" />
        <div className="h-24 rounded-xl border border-[#e7e0d6] bg-white" />
        <div className="h-24 rounded-xl border border-[#e7e0d6] bg-white" />
        <div className="h-24 rounded-xl border border-[#e7e0d6] bg-white" />
      </div>
      <div className="h-64 rounded-2xl border border-[#e7e0d6] bg-white" />
    </div>
  );
}
