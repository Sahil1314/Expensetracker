import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, PieChart, Wallet } from 'lucide-react';
import { Bill } from '../types/bill';
import { formatIndianCurrency } from '../utils/currency';
import { startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

interface ExpenseStatsProps {
  bills: Bill[];
}

const ExpenseStats: React.FC<ExpenseStatsProps> = ({ bills }) => {
  const totalExpense = bills.reduce((sum, bill) => sum + bill.amount, 0);
  
  const currentMonth = new Date();
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  
  const monthlyExpense = bills
    .filter(bill => isWithinInterval(new Date(bill.date), { start: monthStart, end: monthEnd }))
    .reduce((sum, bill) => sum + bill.amount, 0);

  const categoryTotals = bills.reduce((acc, bill) => {
    const category = bill.category || 'Other';
    acc[category] = (acc[category] || 0) + bill.amount;
    return acc;
  }, {} as Record<string, number>);

  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const avgExpense = bills.length > 0 ? totalExpense / bills.length : 0;

  const stats = [
    {
      icon: Wallet,
      label: 'Total Expenses',
      value: formatIndianCurrency(totalExpense),
      color: 'bg-indigo-100 text-indigo-600',
      bgColor: 'bg-gradient-to-br from-indigo-500 to-indigo-600'
    },
    {
      icon: Calendar,
      label: 'This Month',
      value: formatIndianCurrency(monthlyExpense),
      color: 'bg-purple-100 text-purple-600',
      bgColor: 'bg-gradient-to-br from-purple-500 to-purple-600'
    },
    {
      icon: TrendingUp,
      label: 'Average Bill',
      value: formatIndianCurrency(avgExpense),
      color: 'bg-pink-100 text-pink-600',
      bgColor: 'bg-gradient-to-br from-pink-500 to-pink-600'
    },
    {
      icon: PieChart,
      label: 'Top Category',
      value: topCategory ? topCategory[0] : 'N/A',
      subValue: topCategory ? formatIndianCurrency(topCategory[1]) : '',
      color: 'bg-amber-100 text-amber-600',
      bgColor: 'bg-gradient-to-br from-amber-500 to-amber-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
        >
          <div className={`${stat.bgColor} p-4`}>
            <div className="flex items-center justify-between mb-2">
              <stat.icon className="w-6 h-6 text-white" />
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-white text-opacity-90 text-sm font-medium">{stat.label}</p>
          </div>
          <div className="p-4">
            <p className="text-2xl font-bold text-gray-800 mb-1">{stat.value}</p>
            {stat.subValue && (
              <p className="text-sm text-gray-500">{stat.subValue}</p>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default ExpenseStats;
