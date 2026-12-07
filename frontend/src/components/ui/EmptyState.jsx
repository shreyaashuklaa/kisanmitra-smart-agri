export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white border border-soil-border rounded-2xl p-8 text-center max-w-md mx-auto my-6">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-oat text-leaf mx-auto flex items-center justify-center mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-serif text-lg font-semibold text-soil">{title}</h3>
      <p className="text-sm text-soil-muted mt-1">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
