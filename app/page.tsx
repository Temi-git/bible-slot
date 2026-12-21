import RequestForm from '@/components/RequestForm';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-md mx-auto">
        <RequestForm />
      </div>
    </main>
  );
}
