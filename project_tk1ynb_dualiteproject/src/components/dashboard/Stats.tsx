import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { DollarSign, TrendingUp, CreditCard } from 'lucide-react';
import { formatIndianCurrency } from '../../utils/currency';
import { Expense } from '../../types/supabase';
import { isThisMonth, isThisWeek, isToday, parseISO } from 'date-fns';

interface StatsProps {
  expenses: Expense[];
}

export default function Stats({ expenses }: StatsProps) {
  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  
  const monthlySpent = expenses
    .filter(e => isThisMonth(parseISO(e.date)))
    .reduce((sum, e) => sum + Number(e.amount), 0);
    
  const weeklySpent = expenses
    .filter(e => isThisWeek(parseISO(e.date)))
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const todayExpenses = expenses
    .filter(e => isToday(parseISO(e.date)))
    .reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIndianCurrency(totalSpent)}</div>
          <p className="text-xs text-muted-foreground">All time spending</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIndianCurrency(monthlySpent)}</div>
          <p className="text-xs text-muted-foreground">Total for this month</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Week</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIndianCurrency(weeklySpent)}</div>
          <p className="text-xs text-muted-foreground">Total for this week</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today's Expenses</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIndianCurrency(todayExpenses)}</div>
          <p className="text-xs text-muted-foreground">Total for today</p>
        </CardContent>
      </Card>
    </div>
  );
}
