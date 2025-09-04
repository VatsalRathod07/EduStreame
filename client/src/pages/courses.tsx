import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CourseCard } from "@/components/course/course-card";
import { CoursePlayer } from "@/components/course/course-player";
import { Course, Lesson } from "@shared/schema";

export default function Courses() {
  const [selectedCourse, setSelectedCourse] = useState<(Course & { lessons: Lesson[] }) | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: courses = [] } = useQuery({
    queryKey: ["/api/courses?limit=50"],
  });

  const { data: courseWithLessons } = useQuery({
    queryKey: [`/api/courses/${selectedCourse?.id || ""}`],
    enabled: !!selectedCourse?.id,
  });

  const filteredCourses = (courses as Course[]).filter((course: Course) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePreviewCourse = (course: Course) => {
    setSelectedCourse(course as Course & { lessons: Lesson[] });
    setIsPlayerOpen(true);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-courses-title">
            All Courses
          </h1>
          <p className="text-muted-foreground mb-6" data-testid="text-courses-description">
            Discover our complete collection of courses designed to help you achieve your learning goals.
          </p>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-courses"
              />
            </div>
            <Button variant="outline" data-testid="button-filters">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground" data-testid="text-results-count">
            {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="all-courses-grid">
          {filteredCourses.map((course: Course) => (
            <CourseCard
              key={course.id}
              course={course}
              onPreview={() => handlePreviewCourse(course)}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredCourses.length === 0 && (
          <div className="text-center py-12" data-testid="empty-courses-state">
            <p className="text-muted-foreground mb-4">No courses found matching your search.</p>
            <Button 
              variant="outline" 
              onClick={() => setSearchQuery("")}
              data-testid="button-clear-search"
            >
              Clear Search
            </Button>
          </div>
        )}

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
    </div>
  );
}
