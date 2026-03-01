'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, Cell, PieChart, Pie, Legend } from 'recharts';
import { type ClinicVisit } from '@/lib/types';

interface DashboardStatsProps {
  visits: ClinicVisit[];
}

const chartConfig = {
  value: {
    label: "Visits",
  },
  BSIT: { label: "BSIT", color: "hsl(var(--chart-1))" },
  BSCS: { label: "BSCS", color: "hsl(var(--chart-2))" },
  BSCE: { label: "BSCE", color: "hsl(var(--chart-3))" },
  BSED: { label: "BSED", color: "hsl(var(--chart-4))" },
  BSN: { label: "BSN", color: "hsl(var(--chart-5))" },
} satisfies ChartConfig;

export function DashboardStats({ visits }: DashboardStatsProps) {
  const reasonData = useMemo(() => {
    const counts: Record<string, number> = {};
    visits.forEach((v) => {
      counts[v.reason] = (counts[v.reason] || 0) + 1;
    });
    // Sort by value descending for a cleaner look
    return Object.entries(counts)
      .map(([name, value], index) => ({ 
        name, 
        value,
        fill: `hsl(var(--chart-${(index % 5) + 1}))`
      }))
      .sort((a, b) => b.value - a.value);
  }, [visits]);

  const programData = useMemo(() => {
    const counts: Record<string, number> = {};
    visits.forEach((v) => {
      counts[v.program] = (counts[v.program] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ 
      name, 
      value,
      fill: chartConfig[name as keyof typeof chartConfig]?.color || "hsl(var(--primary))"
    }));
  }, [visits]);

  if (visits.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="text-sm font-headline">Visits by Reason</CardTitle>
          <CardDescription>Primary reasons for student clinical visits</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
            <BarChart
              data={reasonData}
              layout="vertical"
              margin={{ left: 40, right: 20 }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                className="text-[11px] font-medium"
                width={100}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey="value" radius={4} barSize={24} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="text-sm font-headline">Student Demographics</CardTitle>
          <CardDescription>Visits categorized by academic program</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[250px]">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={programData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                strokeWidth={5}
                paddingAngle={2}
              >
                {programData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                className="text-[10px]"
              />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
