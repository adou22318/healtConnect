export default function Placeholder({ title = 'Page en construction' }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-16 text-center">
      <p className="text-gray-500">{title}</p>
    </div>
  );
}
