import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Stats from '../components/dashboard/Stats';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import RecentExpenses from '../components/dashboard/RecentExpenses';
import WeeklySpendChart from '../components/dashboard/WeeklySpendChart';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import { Button } from '../components/ui/Button';
import { PlusCircle, Loader2 } from 'lucide-react';
import AddExpenseModal from '../components/AddExpenseModal';
import { supabase } from '../lib/supabase';
import { Expense } from '../types/supabase';

export default function DashboardPage() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('date', { ascending: false });

    if (data) {
      setExpenses(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  return (
    <>
      <AddExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onExpenseAdded={fetchExpenses}
      />
      <div className="space-y-8">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Hello, {user?.email?.split('@')[0]}! 👋</h2>
            <p className="text-muted-foreground">Here's a look at your finances.</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setIsModalOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
            </Button>
          </div>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <Stats expenses={expenses} />
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-7">
              <Card className="lg:col-span-4">
                <CardHeader>
                  <CardTitle>Weekly Spending</CardTitle>
                </CardHeader>
                <CardContent>
                  <WeeklySpendChart expenses={expenses} />
                </CardContent>
              </Card>
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Recent Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <RecentExpenses expenses={expenses} />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <CategoryPieChart expenses={expenses} />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
