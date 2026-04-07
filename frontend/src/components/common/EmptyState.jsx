// frontend/src/components/common/EmptyState.jsx
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="text-center py-16 px-6">
      {Icon && (
        <div className="w-14 h-14 bg-[#21262d] rounded-xl flex items-center justify-center mx-auto mb-4">
          <Icon className="w-7 h-7 text-[#484f58]" />
        </div>
      )}
      <p className="font-medium text-[#8b949e]">{title || 'No data found'}</p>
      {description && <p className="text-sm text-[#484f58] mt-1">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
