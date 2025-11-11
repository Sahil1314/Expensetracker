export interface Bill {
  id: string;
  user_id: string;
  title: string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  imageUrl?: string;
  category?: string;
  created_at: string;
  updated_at: string;
}

export interface BillFormData {
  title: string;
  description: string;
  amount: string;
  category?: string;
}
