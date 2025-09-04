import { useQuery } from "@tanstack/react-query";
import { BookOpen, Award, Clock, Flame, Play, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ProgressChart } from "@/components/dashboard/progress-chart";
import { useAuth } from "@/context/auth-context";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user,
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ["/api/enrollments"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Please log in to view your dashboard</h2>
            <Link href="/">
              <Button>Go to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = [
    {
      title: "Courses Enrolled",
      value: (dashboardStats as any)?.coursesEnrolled || 0,
      label: "Active Courses",
      icon: BookOpen,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Certificates",
      value: (dashboardStats as any)?.certificatesEarned || 0,
      label: "Earned",
      icon: Award,
      color: "bg-secondary/10 text-secondary",
    },
    {
      title: "Hours Learned",
      value: (dashboardStats as any)?.hoursLearned || 0,
      label: "Total Time",
      icon: Clock,
      color: "bg-accent/10 text-accent",
    },
    {
      title: "Day Streak",
      value: (dashboardStats as any)?.streakDays || 0,
      label: "Current Streak",
      icon: Flame,
      color: "bg-yellow-500/10 text-yellow-500",
    },
  ];

  // Mock achievements data for display
  const achievements = [
    {
      id: 1,
      title: "Course Completed",
      description: "JavaScript Fundamentals",
      icon: Award,
      color: "bg-yellow-500/10 text-yellow-500",
    },
    {
      id: 2,
      title: "15-Day Streak",
      description: "Consistent daily learning",
      icon: Flame,
      color: "bg-secondary/10 text-secondary",
    },
    {
      id: 3,
      title: "Quiz Master",
      description: "100% on React quiz",
      icon: TrendingUp,
      color: "bg-accent/10 text-accent",
    },
  ];

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-dashboard-title">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-muted-foreground" data-testid="text-dashboard-description">
            Track your progress and continue your learning journey.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <StatsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              label={stat.label}
              icon={stat.icon}
              color={stat.color}
            />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Continue Learning */}
          <Card data-testid="card-continue-learning">
            <CardHeader>
              <CardTitle>Continue Learning</CardTitle>
            </CardHeader>
            <CardContent>
              {(enrollments as any[]).length === 0 ? (
                <div className="text-center py-8" data-testid="empty-enrollments-state">
                  <p className="text-muted-foreground mb-4">You haven't enrolled in any courses yet.</p>
                  <Link href="/courses">
                    <Button data-testid="button-browse-courses">Browse Courses</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {(enrollments as any[]).slice(0, 3).map((enrollment: any) => (
                    <div 
                      key={enrollment.id}
                      className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg"
                      data-testid={`enrollment-item-${enrollment.course.id}`}
                    >
                      <img
                        src={enrollment.course.thumbnail}
                        alt={enrollment.course.title}
                        className="w-16 h-12 rounded object-cover"
                        data-testid={`img-course-${enrollment.course.id}`}
                      />
                      <div className="flex-1">
                        <h4 
                          className="font-medium text-foreground"
                          data-testid={`text-course-title-${enrollment.course.id}`}
                        >
                          {enrollment.course.title}
                        </h4>
                        <p 
                          className="text-sm text-muted-foreground"
                          data-testid={`text-next-lesson-${enrollment.course.id}`}
                        >
                          Continue learning
                        </p>
                        <div className="mt-2 w-full bg-border rounded-full h-1.5">
                          <div 
                            className="bg-gradient-to-r from-secondary to-primary h-1.5 rounded-full transition-all"
                            style={{ width: `${enrollment.progress || 0}%` }}
                            data-testid={`progress-bar-${enrollment.course.id}`}
                          />
                        </div>
                        <p 
                          className="text-xs text-muted-foreground mt-1"
                          data-testid={`text-progress-${enrollment.course.id}`}
                        >
                          {enrollment.progress || 0}% Complete
                        </p>
                      </div>
                      <Button 
                        size="sm"
                        data-testid={`button-continue-${enrollment.course.id}`}
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Continue
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Learning Analytics */}
          <Card data-testid="card-learning-analytics">
            <CardHeader>
              <CardTitle>Learning Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Weekly Progress Chart */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-foreground mb-3">This Week's Progress</h4>
                <div className="h-32 bg-muted/30 rounded-lg flex items-center justify-center">
                  <span className="text-muted-foreground text-sm" data-testid="text-chart-placeholder">
                    Progress Chart (Chart.js)
                  </span>
                </div>
              </div>

              {/* Recent Achievements */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Recent Achievements</h4>
                <div className="space-y-3">
                  {achievements.map((achievement) => (
                    <div 
                      key={achievement.id}
                      className="flex items-center space-x-3"
                      data-testid={`achievement-${achievement.id}`}
                    >
                      <div className={`w-8 h-8 ${achievement.color} rounded-full flex items-center justify-center`}>
                        <achievement.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p 
                          className="text-sm font-medium text-foreground"
                          data-testid={`text-achievement-title-${achievement.id}`}
                        >
                          {achievement.title}
                        </p>
                        <p 
                          className="text-xs text-muted-foreground"
                          data-testid={`text-achievement-description-${achievement.id}`}
                        >
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Sections */}
        <div className="mt-8">
          <ProgressChart />
        </div>
      </div>
    </div>
  );
}
