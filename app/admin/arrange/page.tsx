import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import ArrangeView from '@/components/admin/ArrangeView';

export default async function ArrangePage() {
  const startTime = Date.now();
  console.log('📄 [ARRANGE] Loading arrange page...');
  
  try {
    console.log('🔐 [ARRANGE] Checking admin session...');
    const authStartTime = Date.now();
    const session = await getAdminSession();
    console.log(`⏱️ [ARRANGE] Session check completed - ${Date.now() - authStartTime}ms`);

    if (!session) {
      console.log('❌ [ARRANGE] No session, redirecting to login');
      redirect('/admin');
    }

    console.log(`✅ [ARRANGE] Page loaded successfully - ${Date.now() - startTime}ms`);
    
    return (
      <main className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <ArrangeView />
        </div>
      </main>
    );
  } catch (error) {
    console.error('❌ [ARRANGE] Error:', error);
    console.log(`⏱️ [ARRANGE] Failed after ${Date.now() - startTime}ms`);
    redirect('/admin');
  }
}
