export default function TestPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Test Page</h1>
        <p className="text-gray-600">If you can see this, Next.js is working!</p>
        <div className="mt-4 space-y-2 text-sm">
          <p>✅ Server running</p>
          <p>✅ Pages rendering</p>
          <p>✅ Styles loading</p>
        </div>
        <a 
          href="/admin" 
          className="mt-6 inline-block bg-navy text-white px-4 py-2 rounded"
        >
          Go to Admin Login
        </a>
      </div>
    </div>
  );
}
