import { Link, useLocation } from 'react-router-dom';
import { Home, Receipt, PieChart, Settings, Wallet } from 'lucide-react';
import { cn } from '../../lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Expenses', href: '/expenses', icon: Receipt },
  { name: 'Budgets', href: '/budgets', icon: PieChart, disabled: true },
  { name: 'Settings', href: '/settings', icon: Settings, disabled: true },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-50">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-gray-900 px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center gap-x-2">
          <Wallet className="h-8 w-auto text-indigo-400" />
          <span className="text-white font-semibold text-lg">Kharcha Pani</span>
        </div>
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={cn(
                        location.pathname === item.href
                          ? 'bg-gray-800 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800',
                        'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold',
                        item.disabled && 'opacity-50 cursor-not-allowed'
                      )}
                      aria-disabled={item.disabled}
                      onClick={(e) => item.disabled && e.preventDefault()}
                    >
                      <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                      {item.name}
                      {item.disabled && <span className="ml-auto text-xs text-gray-500">Soon</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
