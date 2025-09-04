import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number;
  label: string;
  icon: LucideIcon;
  color: string;
}

export function StatsCard({ title, value, label, icon: Icon, color }: StatsCardProps) {
  return (
    <Card data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center">
          <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="ml-4">
            <p className="text-2xl font-bold text-foreground" data-testid={`text-stat-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {value}
            </p>
            <p className="text-sm text-muted-foreground" data-testid={`text-stat-label-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {label}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
