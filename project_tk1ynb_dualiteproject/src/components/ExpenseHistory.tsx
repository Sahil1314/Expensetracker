import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Receipt, Trash2, Calendar, Tag, Search, X, Loader2 } from 'lucide-react';
import { Expense } from '../types/supabase';
import { formatIndianCurrency } from '../utils/currency';
import { supabase } from '../lib/supabase';
import { format } from 'date-fns';
import { Card, CardContent } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import toast from 'react-hot-toast';

interface ExpenseHistoryProps {
  bills: Expense[];
  onBillsChange: () => void;
}

const ExpenseHistory: React.FC<ExpenseHistoryProps> = ({ bills, onBillsChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBillImage, setSelectedBillImage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const categories = ['All', ...Array.from(new Set(bills.map(b => b.category || 'Other')))];

  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (bill.description && bill.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || bill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const promise = supabase.from('expenses').delete().eq('id', id);

    toast.promise(promise, {
      loading: 'Deleting bill...',
      success: () => {
        onBillsChange();
        return 'Bill deleted successfully!';
      },
      error: (err) => `Error: ${err.message}`,
    }).finally(() => {
      setDeletingId(null);
    });
  };

  if (bills.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Receipt className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No Bills Yet</h3>
          <p className="text-muted-foreground">Start by adding your first expense!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search bills by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map(category => (
                <Button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  className="whitespace-nowrap"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <AnimatePresence>
              {filteredBills.map((bill, index) => (
                <motion.div
                  key={bill.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                  className="border rounded-xl p-4 hover:shadow-md transition-all bg-background"
                >
                  <div className="flex items-start gap-4">
                    {bill.image_url && (
                      <button
                        onClick={() => setSelectedBillImage(bill.image_url || null)}
                        className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-secondary hover:ring-2 hover:ring-primary transition-all"
                      >
                        <img
                          src={bill.image_url}
                          alt={bill.title}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground text-lg truncate">
                            {bill.title}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{bill.description}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-lg text-primary">
                            {formatIndianCurrency(Number(bill.amount))}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(bill.date), 'dd MMM yyyy')}
                        </span>
                        {bill.category && (
                          <span className="flex items-center gap-1 bg-secondary px-2 py-1 rounded-md">
                            <Tag className="w-4 h-4" />
                            {bill.category}
                          </span>
                        )}
                      </div>

                      <Button
                        onClick={() => handleDelete(bill.id)}
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={deletingId === bill.id}
                      >
                        {deletingId === bill.id ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4 mr-2" />
                        )}
                        Delete
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredBills.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No bills found matching your criteria.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {selectedBillImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedBillImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl max-h-[90vh] bg-white rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                onClick={() => setSelectedBillImage(null)}
                variant="secondary"
                size="icon"
                className="absolute top-4 right-4 rounded-full z-10"
              >
                <X className="w-5 h-5" />
              </Button>
              <img
                src={selectedBillImage}
                alt="Bill"
                className="w-full h-full object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ExpenseHistory;
