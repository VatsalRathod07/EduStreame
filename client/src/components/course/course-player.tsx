import { useState, useRef, useEffect } from "react";
import { X, Play, Pause, Volume2, Maximize, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Lesson, Course } from "@shared/schema";

interface CoursePlayerProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course & { lessons: Lesson[] };
  currentLesson: Lesson;
}

export function CoursePlayer({ isOpen, onClose, course, currentLesson }: CoursePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const queryClient = useQueryClient();

  const progressMutation = useMutation({
    mutationFn: async ({ lessonId, courseId, watchTime, isCompleted }: {
      lessonId: string;
      courseId: string;
      watchTime: number;
      isCompleted: boolean;
    }) => {
      const response = await apiRequest("PUT", `/api/progress/${lessonId}`, {
        courseId,
        watchTime,
        isCompleted,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
    },
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);

    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("loadedmetadata", updateDuration);
    video.addEventListener("ended", handleVideoEnd);

    return () => {
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("loadedmetadata", updateDuration);
      video.removeEventListener("ended", handleVideoEnd);
    };
  }, [currentLesson]);

  const handleVideoEnd = () => {
    setIsPlaying(false);
    progressMutation.mutate({
      lessonId: currentLesson.id,
      courseId: course.id,
      watchTime: duration,
      isCompleted: true,
    });
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleMarkComplete = () => {
    progressMutation.mutate({
      lessonId: currentLesson.id,
      courseId: course.id,
      watchTime: currentTime,
      isCompleted: true,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0 overflow-hidden" data-testid="course-player-modal">
        {/* Player Header */}
        <div className="bg-muted/50 px-6 py-4 flex items-center justify-between border-b border-border">
          <div>
            <h3 className="text-lg font-semibold text-foreground" data-testid="text-lesson-title">
              {currentLesson.title}
            </h3>
            <p className="text-sm text-muted-foreground" data-testid="text-course-title">
              {course.title}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-player"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Video Container */}
        <div className="relative bg-black">
          {currentLesson.videoUrl ? (
            <video
              ref={videoRef}
              className="w-full aspect-video"
              src={currentLesson.videoUrl}
              data-testid="video-player"
            />
          ) : (
            <div className="w-full aspect-video bg-black flex items-center justify-center">
              <div className="text-center text-white">
                <p className="text-lg mb-2">Video not available</p>
                <p className="text-sm text-gray-400">This lesson content is being prepared</p>
              </div>
            </div>
          )}

          {/* Video Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={togglePlay}
                className="text-white hover:bg-white/20"
                data-testid="button-play-pause"
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
              </Button>

              <div className="flex-1 flex items-center space-x-2">
                <span className="text-white text-sm" data-testid="text-current-time">
                  {formatTime(currentTime)}
                </span>
                <div 
                  className="flex-1 bg-white/20 rounded-full h-1 relative cursor-pointer"
                  onClick={handleProgressClick}
                  data-testid="progress-bar"
                >
                  <div 
                    className="bg-white rounded-full h-1 transition-all duration-200"
                    style={{ width: `${progressPercentage}%` }}
                  />
                  <div 
                    className="absolute top-0 bg-white rounded-full w-3 h-3 -mt-1 transition-all duration-200"
                    style={{ left: `${progressPercentage}%` }}
                  />
                </div>
                <span className="text-white text-sm" data-testid="text-duration">
                  {formatTime(duration)}
                </span>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleFullscreen}
                className="text-white hover:bg-white/20"
                data-testid="button-fullscreen"
              >
                <Maximize className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Lesson Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h4 className="text-lg font-semibold text-foreground mb-4">Lesson Description</h4>
              <p className="text-muted-foreground mb-6" data-testid="text-lesson-description">
                {currentLesson.description || "No description available for this lesson."}
              </p>
              
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={handleMarkComplete}
                  disabled={progressMutation.isPending}
                  data-testid="button-mark-complete"
                >
                  {progressMutation.isPending ? "Updating..." : "Mark as Complete"}
                </Button>
                <Button 
                  variant="outline" 
                  className="flex items-center"
                  data-testid="button-next-lesson"
                >
                  Next Lesson <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>

              {/* Resources */}
              {currentLesson.resources && currentLesson.resources.length > 0 && (
                <div className="mt-6">
                  <h5 className="font-semibold text-foreground mb-3">Lesson Resources</h5>
                  <div className="space-y-2">
                    {currentLesson.resources.map((resource, index) => (
                      <a
                        key={index}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                        data-testid={`link-resource-${index}`}
                      >
                        <span className="font-medium">{resource.name}</span>
                        <Badge variant="secondary" className="ml-auto">
                          {resource.type}
                        </Badge>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="bg-muted rounded-lg p-4">
              <h5 className="font-semibold text-foreground mb-3">Course Progress</h5>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Lessons</span>
                  <span className="text-sm font-medium text-foreground" data-testid="text-progress-lessons">
                    1/{course.lessons.length}
                  </span>
                </div>
                <Progress value={10} className="h-2" data-testid="progress-course" />
                <div className="text-center">
                  <span className="text-sm text-muted-foreground" data-testid="text-progress-percentage">
                    10% Complete
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
