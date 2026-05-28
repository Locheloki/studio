'use client';

import { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, Cell, PieChart, Pie, Legend, ResponsiveContainer } from 'recharts';
import { type ClinicVisit } from '@/lib/types';

interface DashboardStatsProps {
  visits: ClinicVisit[];
}

const chartConfig = {
  visits: {
    label: "Visits",
    color: "hsl(var(--primary))",
  },
  BSIT: { label: "BSIT", color: "hsl(var(--chart-1))" },
  BSCS: { label: "BSCS", color: "hsl(var(--chart-2))" },
  BSCE: { label: "BSCE", color: "hsl(var(--chart-3))" },
  BSED: { label: "BSED", color: "hsl(var(--chart-4))" },
  BSN: { label: "BSN", color: "hsl(var(--chart-5))" },
} satisfies ChartConfig;

export function DashboardStats({ visits }: DashboardStatsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const reasonData = useMemo(() => {
    const counts: Record<string, number> = {};
    visits.forEach((v) => {
      counts[v.reason] = (counts[v.reason] || 0) + 1;
    });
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

  if (!mounted || visits.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 min-h-[350px]">
        <Card className="flex items-center justify-center text-muted-foreground italic">
          Preparing analytics...
        </Card>
        <Card className="flex items-center justify-center text-muted-foreground italic">
          Preparing demographics...
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="text-sm font-headline uppercase tracking-wider">Visits by Reason</CardTitle>
          <CardDescription>Primary health concerns reported</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-4">
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={reasonData}
                layout="vertical"
                margin={{ left: 20, right: 30, top: 0, bottom: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  className="text-[11px] font-medium"
                  width={110}
                />
                <ChartTooltip
                  cursor={{ fill: 'transparent' }}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                  {reasonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="text-sm font-headline uppercase tracking-wider">Student Demographics</CardTitle>
          <CardDescription>Visits by academic program</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-4">
          <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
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
                  outerRadius={80}
                  strokeWidth={2}
                  stroke="hsl(var(--background))"
                  paddingAngle={4}
                >
                  {programData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => <span className="text-[11px] font-medium text-muted-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
