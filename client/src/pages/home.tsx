import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Play, BookOpen, Award, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CourseCard } from "@/components/course/course-card";
import { CoursePlayer } from "@/components/course/course-player";
import { Course, Lesson } from "@shared/schema";

export default function Home() {
  const [selectedCourse, setSelectedCourse] = useState<(Course & { lessons: Lesson[] }) | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  const { data: featuredCourses = [] } = useQuery({
    queryKey: ["/api/courses?featured=true&limit=6"],
  });

  const { data: courseWithLessons } = useQuery({
    queryKey: [`/api/courses/${selectedCourse?.id || ""}`],
    enabled: !!selectedCourse?.id,
  });

  const handlePreviewCourse = (course: Course) => {
    setSelectedCourse(course as Course & { lessons: Lesson[] });
    setIsPlayerOpen(true);
  };

  const stats = [
    { icon: BookOpen, value: "10,000+", label: "Courses Available", color: "bg-primary/10 text-primary" },
    { icon: Users, value: "1M+", label: "Students Learning", color: "bg-secondary/10 text-secondary" },
    { icon: Award, value: "50,000+", label: "Certificates Issued", color: "bg-accent/10 text-accent" },
    { icon: Clock, value: "24/7", label: "Learning Support", color: "bg-yellow-500/10 text-yellow-500" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4" data-testid="hero-section">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5"></div>
        <div className="relative max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6" data-testid="text-hero-title">
            Learn Without <span className="text-primary">Limits</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8" data-testid="text-hero-description">
            Access thousands of courses from industry experts. Build skills that matter with interactive content, 
            real-time feedback, and personalized learning paths.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="px-8 py-3"
              data-testid="button-start-learning"
            >
              Start Learning Today
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-3"
              data-testid="button-browse-courses"
            >
              Browse Courses
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-muted/30" data-testid="stats-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="bg-card rounded-lg p-6 text-center border border-border"
                data-testid={`card-stat-${index}`}
              >
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mx-auto mb-4`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <p className="text-2xl font-bold text-foreground mb-1" data-testid={`text-stat-value-${index}`}>
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground" data-testid={`text-stat-label-${index}`}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-16 px-4" data-testid="featured-courses-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-foreground" data-testid="text-featured-courses-title">
              Featured Courses
            </h2>
            <Button 
              variant="ghost" 
              className="text-primary hover:text-primary/80"
              data-testid="button-view-all-courses"
            >
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="courses-grid">
            {(featuredCourses as Course[]).map((course: Course) => (
              <CourseCard
                key={course.id}
                course={course}
                onPreview={() => handlePreviewCourse(course)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Course Player Modal */}
      {selectedCourse && courseWithLessons && (courseWithLessons as any).lessons && (
        <CoursePlayer
          isOpen={isPlayerOpen}
          onClose={() => setIsPlayerOpen(false)}
          course={courseWithLessons as Course & { lessons: Lesson[] }}
          currentLesson={(courseWithLessons as any).lessons[0]}
        />
      )}
    </div>
  );
}
