import { CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { formatIndianCurrency } from '../../utils/currency';
import { Button } from '../ui/Button';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Expense } from '../../types/supabase';

interface RecentExpensesProps {
  expenses: Expense[];
}

export default function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recentExpenses = expenses.slice(0, 5);

  return (
    <>
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
          <CardTitle>Recent Expenses</CardTitle>
          <CardDescription>Your last 5 transactions.</CardDescription>
        </div>
        <Button asChild size="sm" className="ml-auto gap-1">
          <Link to="/expenses">
            View All
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentExpenses.length > 0 ? (
            recentExpenses.map((expense) => (
              <div key={expense.id} className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium leading-none">{expense.title}</p>
                  <p className="text-sm text-muted-foreground">{expense.category}</p>
                </div>
                <div className="font-medium">{formatIndianCurrency(Number(expense.amount))}</div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recent expenses found.</p>
          )}
        </div>
      </CardContent>
    </>
  );
}
