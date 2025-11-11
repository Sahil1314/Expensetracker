import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Loader2 } from 'lucide-react';
import { BillFormData } from '../types/bill';
import { parseIndianCurrency } from '../utils/currency';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface BillFormProps {
  initialData?: BillFormData;
  imageUrl?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const categories = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Utilities',
  'Healthcare',
  'Entertainment',
  'Education',
  'Other'
];

const dataURLtoBlob = (dataurl: string) => {
  const arr = dataurl.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!mimeMatch) return null;
  const mime = mimeMatch[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

const BillForm: React.FC<BillFormProps> = ({ initialData, imageUrl, onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<BillFormData>(
    initialData || {
      title: '',
      description: '',
      amount: '',
      category: 'Other'
    }
  );
  const [errors, setErrors] = useState<Partial<BillFormData>>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<BillFormData> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = 'Valid amount is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !user) return;
    setLoading(true);

    const promise = async () => {
      let finalImageUrl: string | undefined = undefined;

      if (imageUrl) {
        const imageBlob = dataURLtoBlob(imageUrl);
        if (imageBlob) {
          const fileName = `${Date.now()}_bill.png`;
          const filePath = `${user.id}/${fileName}`;
          
          const { error: uploadError } = await supabase.storage
            .from('bill_images')
            .upload(filePath, imageBlob);

          if (uploadError) {
            throw new Error(`Image upload failed: ${uploadError.message}`);
          }

          const { data: urlData } = supabase.storage
            .from('bill_images')
            .getPublicUrl(filePath);
          
          finalImageUrl = urlData.publicUrl;
        }
      }

      const { error: insertError } = await supabase.from('expenses').insert({
        user_id: user.id,
        title: formData.title.trim(),
        description: formData.description.trim(),
        amount: parseIndianCurrency(formData.amount),
        category: formData.category || 'Other',
        date: new Date().toISOString(),
        image_url: finalImageUrl,
      });

      if (insertError) {
        throw new Error(`Failed to save bill: ${insertError.message}`);
      }
    };

    toast.promise(promise(), {
      loading: 'Saving bill...',
      success: () => {
        onSuccess();
        return 'Bill saved successfully!';
      },
      error: (err) => err.message,
    }).finally(() => {
      setLoading(false);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-card rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">Bill Details</h2>

        {imageUrl && (
          <div className="mb-6 rounded-xl overflow-hidden bg-secondary">
            <img src={imageUrl} alt="Bill" className="w-full max-h-48 object-contain" />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-muted-foreground mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Grocery Shopping"
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-muted-foreground mb-2">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-input bg-transparent rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-muted-foreground mb-2">
              Amount (₹) <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              className={errors.amount ? 'border-red-500' : ''}
            />
            {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-muted-foreground mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add details about this expense..."
              rows={4}
              className={`w-full px-4 py-3 border border-input bg-transparent rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none ${
                errors.description ? 'border-red-500' : ''
              }`}
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button type="submit" className="flex-1 gap-2" disabled={loading}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {loading ? 'Saving...' : 'Save Bill'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 gap-2" disabled={loading}>
              <X className="w-5 h-5" />
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default BillForm;
