import { CheckCircle2, AlertTriangle, XCircle, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatusOverviewProps {
  stats: {
    total: number;
    valid: number;
    warnings: number;
    errors: number;
  };
}

export function StatusOverview({ stats }: StatusOverviewProps) {
  const items = [
    {
      label: "Total Tags",
      value: stats.total,
      icon: FileText,
      color: "text-foreground",
    },
    {
      label: "Valid",
      value: stats.valid,
      icon: CheckCircle2,
      color: "text-chart-2",
    },
    {
      label: "Warnings",
      value: stats.warnings,
      icon: AlertTriangle,
      color: "text-chart-3",
    },
    {
      label: "Errors",
      value: stats.errors,
      icon: XCircle,
      color: "text-destructive",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((item) => (
        <Card key={item.label} className="p-4">
          <div className="flex flex-col items-center text-center gap-1.5">
            <item.icon className={`w-5 h-5 ${item.color}`} data-testid={`icon-${item.label.toLowerCase().replace(" ", "-")}`} />
            <div className="text-2xl font-bold" data-testid={`stat-${item.label.toLowerCase().replace(" ", "-")}`}>
              {item.value}
            </div>
            <div className="text-xs text-muted-foreground">{item.label}</div>
          </div>
        </Card>
      ))}
    </div>
  );
}
