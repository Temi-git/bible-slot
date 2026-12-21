import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import LoginForm from '@/components/admin/LoginForm';

export default async function AdminPage() {
  // Don't check session here - just show login form
  // Session will be validated after login attempt
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
      <div className="max-w-md w-full">
        <LoginForm />
      </div>
    </main>
  );
}
