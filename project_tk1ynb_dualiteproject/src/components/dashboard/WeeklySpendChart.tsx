import ReactECharts from 'echarts-for-react';
import { Expense } from '../../types/supabase';
import { parseISO, subDays, format, isSameDay } from 'date-fns';

interface ChartProps {
  expenses: Expense[];
}

export default function WeeklySpendChart({ expenses }: ChartProps) {
  const last7Days = Array.from({ length: 7 }).map((_, i) => subDays(new Date(), i)).reverse();
  
  const weeklyData = last7Days.map(day => {
    const dayExpenses = expenses.filter(expense => isSameDay(parseISO(expense.date), day));
    return dayExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  });

  const labels = last7Days.map(day => format(day, 'EEE')); // 'Mon', 'Tue', etc.

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      formatter: (params: any) => `₹${parseFloat(params[0].value).toFixed(2)}`
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: labels,
        axisTick: {
          alignWithLabel: true,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          formatter: '₹{value}',
        },
      },
    ],
    series: [
      {
        name: 'Expenses',
        type: 'bar',
        barWidth: '60%',
        data: weeklyData.map(val => val.toFixed(2)),
        itemStyle: {
          color: '#6366f1',
          borderRadius: [4, 4, 0, 0]
        },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 400 }} />;
}
