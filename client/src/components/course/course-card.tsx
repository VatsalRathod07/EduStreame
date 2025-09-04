import { Star, Clock, Users, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/cart-context";
import { Course } from "@shared/schema";

interface CourseCardProps {
  course: Course;
  onPreview?: () => void;
}

export function CourseCard({ course, onPreview }: CourseCardProps) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(course.id);
  };

  const rating = parseFloat(course.rating || "0");
  const originalPrice = course.originalPrice ? parseFloat(course.originalPrice) : null;
  const currentPrice = parseFloat(course.price);
  const discount = originalPrice ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow group" data-testid={`card-course-${course.id}`}>
      <div className="relative">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-48 object-cover"
          data-testid={`img-course-thumbnail-${course.id}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute inset-0 flex items-center justify-center">
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30"
              onClick={onPreview}
              data-testid={`button-preview-${course.id}`}
            >
              <Play className="h-6 w-6" />
            </Button>
          </div>
        </div>
        
        {course.isFeatured && (
          <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground" data-testid={`badge-featured-${course.id}`}>
            Featured
          </Badge>
        )}
        
        {discount > 0 && (
          <Badge className="absolute top-3 right-3 bg-destructive text-destructive-foreground" data-testid={`badge-discount-${course.id}`}>
            -{discount}%
          </Badge>
        )}
      </div>

      <CardContent className="p-6">
        <div className="flex items-center mb-2 text-sm text-muted-foreground">
          <span data-testid={`text-category-${course.id}`}>{course.level}</span>
          <span className="mx-2">•</span>
          <div className="flex items-center">
            <span data-testid={`text-rating-${course.id}`}>{rating.toFixed(1)}</span>
            <div className="flex ml-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(rating) 
                      ? "text-yellow-400 fill-current" 
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="ml-1" data-testid={`text-review-count-${course.id}`}>
              ({course.reviewCount})
            </span>
          </div>
        </div>

        <h3 
          className="text-lg font-semibold text-foreground mb-2 line-clamp-2"
          data-testid={`text-course-title-${course.id}`}
        >
          {course.title}
        </h3>

        <p 
          className="text-muted-foreground text-sm mb-4 line-clamp-2"
          data-testid={`text-course-description-${course.id}`}
        >
          {course.shortDescription || course.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span 
              className="text-2xl font-bold text-foreground"
              data-testid={`text-current-price-${course.id}`}
            >
              ${currentPrice.toFixed(0)}
            </span>
            {originalPrice && (
              <span 
                className="text-muted-foreground line-through"
                data-testid={`text-original-price-${course.id}`}
              >
                ${originalPrice.toFixed(0)}
              </span>
            )}
          </div>

          <Button 
            onClick={handleAddToCart}
            data-testid={`button-add-to-cart-${course.id}`}
          >
            Add to Cart
          </Button>
        </div>

        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span data-testid={`text-duration-${course.id}`}>
              {course.duration ? `${Math.round(course.duration / 60)} hours` : "Self-paced"}
            </span>
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            <span data-testid={`text-student-count-${course.id}`}>
              {course.studentCount} students
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
