
'use client';

import { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { PieChart, Pie, Legend, ResponsiveContainer, Cell } from 'recharts';
import { type ClinicVisit } from '@/lib/types';

interface DashboardStatsProps {
  visits: ClinicVisit[];
}

const chartConfig = {
  visits: {
    label: "Unique Students",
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

  const programData = useMemo(() => {
    // We want unique student demographics, not visit frequency
    const uniqueStudents = new Map<string, string>();
    visits.forEach((v) => {
      uniqueStudents.set(v.studentId, v.program);
    });

    const counts: Record<string, number> = {};
    uniqueStudents.forEach((program) => {
      counts[program] = (counts[program] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({ 
      name, 
      value,
      fill: chartConfig[name as keyof typeof chartConfig]?.color || "hsl(var(--primary))"
    }));
  }, [visits]);

  if (!mounted || visits.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-6 mb-8 min-h-[350px]">
        <Card className="flex items-center justify-center text-muted-foreground italic">
          Preparing demographics...
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 mb-8">
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="text-sm font-headline uppercase tracking-wider">Patient Demographics</CardTitle>
          <CardDescription>Unique students served by academic program</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-4">
          <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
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
                  innerRadius={80}
                  outerRadius={100}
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
                  formatter={(value) => <span className="text-[12px] font-medium text-muted-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
