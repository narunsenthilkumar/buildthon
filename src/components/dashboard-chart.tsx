'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

const chartData = [
  { category: 'Vata Vyadhi', diagnoses: 186, fill: 'var(--color-chart-1)' },
  { category: 'Kasa/Swasa', diagnoses: 205, fill: 'var(--color-chart-2)' },
  { category: 'Jvara', diagnoses: 157, fill: 'var(--color-chart-3)' },
  { category: 'Tvak Roga', diagnoses: 131, fill: 'var(--color-chart-4)' },
  { category: 'Udara Roga', diagnoses: 90, fill: 'var(--color-chart-5)' },
];

const chartConfig = {
  diagnoses: {
    label: 'Diagnoses',
  },
  'Vata Vyadhi': {
    label: 'Vata Vyadhi',
    color: 'hsl(var(--chart-1))',
  },
  'Kasa/Swasa': {
    label: 'Kasa/Swasa',
    color: 'hsl(var(--chart-2))',
  },
  Jvara: {
    label: 'Jvara',
    color: 'hsl(var(--chart-3))',
  },
  'Tvak Roga': {
    label: 'Tvak Roga',
    color: 'hsl(var(--chart-4))',
  },
  'Udara Roga': {
    label: 'Udara Roga',
    color: 'hsl(var(--chart-5))',
  },
} satisfies ChartConfig;

export function DashboardChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Diagnosis Distribution</CardTitle>
        <CardDescription>
          Mock distribution of top 5 diagnosis categories
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <BarChart
            accessibilityLayer
            data={chartData}
            margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 10)}
            />
            <YAxis />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar dataKey="diagnoses" radius={8} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
