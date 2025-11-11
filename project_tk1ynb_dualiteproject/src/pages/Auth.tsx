import { Outlet } from 'react-router-dom';
import { Wallet } from 'lucide-react';

export default function AuthPage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-gray-100 dark:bg-gray-900">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="flex items-center justify-center gap-2">
          <Wallet className="h-10 w-auto text-indigo-600 dark:text-indigo-400" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Kharcha Pani</h1>
        </div>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="bg-white dark:bg-gray-800 p-8 shadow-lg rounded-xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
