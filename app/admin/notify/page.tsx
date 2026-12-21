import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import NotifyView from '@/components/admin/NotifyView';

export default async function NotifyPage() {
  try {
    const session = await getAdminSession();

    if (!session) {
      redirect('/admin');
    }

    return (
      <main className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <NotifyView />
        </div>
      </main>
    );
  } catch (error) {
    console.error('Notify page error:', error);
    redirect('/admin');
  }
}
