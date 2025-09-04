import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProgressChart() {
  return (
    <Card data-testid="card-progress-chart">
      <CardHeader>
        <CardTitle>Learning Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] flex items-center justify-center bg-muted/30 rounded-lg">
          <p className="text-muted-foreground text-sm" data-testid="text-chart-placeholder">
            Progress Chart (Chart.js integration)
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
