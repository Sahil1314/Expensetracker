import ExpenseHistory from '../components/ExpenseHistory';
import { useState, useEffect } from 'react';
import { Expense } from '../types/supabase';
import { supabase } from '../lib/supabase';
import { Loader2 } from 'lucide-react';

export default function ExpensesPage() {
  const [bills, setBills] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAllBills = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('expenses')
      .select('*')
      .order('date', { ascending: false });
    
    if (data) {
      setBills(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAllBills();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">All Expenses</h1>
      <ExpenseHistory bills={bills} onBillsChange={loadAllBills} />
    </div>
  );
}
