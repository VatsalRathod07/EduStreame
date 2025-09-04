import { 
  users, courses, lessons, enrollments, carts, orders, orderItems, 
  reviews, userProgress, categories,
  type User, type InsertUser, type Course, type InsertCourse, 
  type Lesson, type InsertLesson, type Enrollment, type Cart, 
  type InsertCartItem, type Order, type OrderItem, type Review, 
  type InsertReview, type UserProgress, type Category
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Course methods
  getCourses(limit?: number, featured?: boolean): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  getCourseWithLessons(id: string): Promise<(Course & { lessons: Lesson[] }) | undefined>;
  createCourse(course: InsertCourse & { instructorId: string }): Promise<Course>;
  
  // Category methods
  getCategories(): Promise<Category[]>;
  
  // Lesson methods
  getCourseLessons(courseId: string): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  
  // Enrollment methods
  getEnrollment(userId: string, courseId: string): Promise<Enrollment | undefined>;
  getUserEnrollments(userId: string): Promise<(Enrollment & { course: Course })[]>;
  enrollUser(userId: string, courseId: string): Promise<Enrollment>;
  updateEnrollmentProgress(userId: string, courseId: string, progress: number, completedLessons: string[]): Promise<void>;
  
  // Cart methods
  getCartItems(userId: string): Promise<(Cart & { course: Course })[]>;
  addToCart(userId: string, courseId: string): Promise<Cart>;
  removeFromCart(userId: string, courseId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;
  
  // Order methods
  createOrder(userId: string, total: number, items: { courseId: string; price: number }[]): Promise<Order>;
  getUserOrders(userId: string): Promise<Order[]>;
  
  // Progress methods
  getUserProgress(userId: string, courseId: string): Promise<UserProgress[]>;
  updateLessonProgress(userId: string, lessonId: string, courseId: string, watchTime: number, isCompleted: boolean): Promise<UserProgress>;
  
  // Review methods
  getCourseReviews(courseId: string): Promise<(Review & { user: Pick<User, 'firstName' | 'lastName' | 'avatar'> })[]>;
  createReview(userId: string, review: InsertReview): Promise<Review>;
  
  // Dashboard methods
  getUserDashboardStats(userId: string): Promise<{
    coursesEnrolled: number;
    certificatesEarned: number;
    hoursLearned: number;
    streakDays: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getCourses(limit: number = 20, featured?: boolean): Promise<Course[]> {
    if (featured) {
      return await db
        .select()
        .from(courses)
        .where(and(eq(courses.isPublished, true), eq(courses.isFeatured, true)))
        .orderBy(desc(courses.createdAt))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(courses)
      .where(eq(courses.isPublished, true))
      .orderBy(desc(courses.createdAt))
      .limit(limit);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db
      .select()
      .from(courses)
      .where(and(eq(courses.id, id), eq(courses.isPublished, true)));
    return course || undefined;
  }

  async getCourseWithLessons(id: string): Promise<(Course & { lessons: Lesson[] }) | undefined> {
    const course = await this.getCourse(id);
    if (!course) return undefined;

    const courseLessons = await this.getCourseLessons(id);
    return { ...course, lessons: courseLessons };
  }

  async createCourse(courseData: InsertCourse & { instructorId: string }): Promise<Course> {
    const [course] = await db
      .insert(courses)
      .values(courseData)
      .returning();
    return course;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCourseLessons(courseId: string): Promise<Lesson[]> {
    return await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.orderIndex);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson || undefined;
  }

  async getEnrollment(userId: string, courseId: string): Promise<Enrollment | undefined> {
    const [enrollment] = await db
      .select()
      .from(enrollments)
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
    return enrollment || undefined;
  }

  async getUserEnrollments(userId: string): Promise<(Enrollment & { course: Course })[]> {
    return await db
      .select({
        id: enrollments.id,
        userId: enrollments.userId,
        courseId: enrollments.courseId,
        progress: enrollments.progress,
        completedLessons: enrollments.completedLessons,
        lastAccessedLesson: enrollments.lastAccessedLesson,
        completedAt: enrollments.completedAt,
        enrolledAt: enrollments.enrolledAt,
        course: courses,
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.enrolledAt));
  }

  async enrollUser(userId: string, courseId: string): Promise<Enrollment> {
    const [enrollment] = await db
      .insert(enrollments)
      .values({ userId, courseId })
      .returning();
    return enrollment;
  }

  async updateEnrollmentProgress(userId: string, courseId: string, progress: number, completedLessons: string[]): Promise<void> {
    await db
      .update(enrollments)
      .set({ 
        progress: progress.toString(),
        completedLessons,
        ...(progress >= 100 ? { completedAt: new Date() } : {})
      })
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
  }

  async getCartItems(userId: string): Promise<(Cart & { course: Course })[]> {
    return await db
      .select({
        id: carts.id,
        userId: carts.userId,
        courseId: carts.courseId,
        addedAt: carts.addedAt,
        course: courses,
      })
      .from(carts)
      .innerJoin(courses, eq(carts.courseId, courses.id))
      .where(eq(carts.userId, userId))
      .orderBy(desc(carts.addedAt));
  }

  async addToCart(userId: string, courseId: string): Promise<Cart> {
    const [cartItem] = await db
      .insert(carts)
      .values({ userId, courseId })
      .returning();
    return cartItem;
  }

  async removeFromCart(userId: string, courseId: string): Promise<void> {
    await db
      .delete(carts)
      .where(and(eq(carts.userId, userId), eq(carts.courseId, courseId)));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(carts).where(eq(carts.userId, userId));
  }

  async createOrder(userId: string, total: number, items: { courseId: string; price: number }[]): Promise<Order> {
    return await db.transaction(async (tx) => {
      const [order] = await tx
        .insert(orders)
        .values({ userId, total: total.toString() })
        .returning();

      await tx.insert(orderItems).values(
        items.map(item => ({
          orderId: order.id,
          courseId: item.courseId,
          price: item.price.toString(),
        }))
      );

      // Enroll user in purchased courses
      for (const item of items) {
        await tx.insert(enrollments).values({
          userId,
          courseId: item.courseId,
        });
      }

      // Clear cart
      await tx.delete(carts).where(eq(carts.userId, userId));

      return order;
    });
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }

  async getUserProgress(userId: string, courseId: string): Promise<UserProgress[]> {
    return await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.courseId, courseId)));
  }

  async updateLessonProgress(userId: string, lessonId: string, courseId: string, watchTime: number, isCompleted: boolean): Promise<UserProgress> {
    const existing = await db
      .select()
      .from(userProgress)
      .where(and(
        eq(userProgress.userId, userId),
        eq(userProgress.lessonId, lessonId)
      ));

    if (existing.length > 0) {
      const [updated] = await db
        .update(userProgress)
        .set({
          watchTime,
          isCompleted,
          ...(isCompleted ? { completedAt: new Date() } : {}),
          updatedAt: new Date(),
        })
        .where(and(
          eq(userProgress.userId, userId),
          eq(userProgress.lessonId, lessonId)
        ))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userProgress)
        .values({
          userId,
          lessonId,
          courseId,
          watchTime,
          isCompleted,
          ...(isCompleted ? { completedAt: new Date() } : {}),
        })
        .returning();
      return created;
    }
  }

  async getCourseReviews(courseId: string): Promise<(Review & { user: Pick<User, 'firstName' | 'lastName' | 'avatar'> })[]> {
    return await db
      .select({
        id: reviews.id,
        userId: reviews.userId,
        courseId: reviews.courseId,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          avatar: users.avatar,
        },
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.courseId, courseId))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(userId: string, review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values({ ...review, userId })
      .returning();
    return newReview;
  }

  async getUserDashboardStats(userId: string): Promise<{
    coursesEnrolled: number;
    certificatesEarned: number;
    hoursLearned: number;
    streakDays: number;
  }> {
    const enrollmentCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(enrollments)
      .where(eq(enrollments.userId, userId));

    const completedCourses = await db
      .select({ count: sql<number>`count(*)` })
      .from(enrollments)
      .where(and(
        eq(enrollments.userId, userId),
        sql`${enrollments.completedAt} IS NOT NULL`
      ));

    const totalWatchTime = await db
      .select({ total: sql<number>`COALESCE(SUM(${userProgress.watchTime}), 0)` })
      .from(userProgress)
      .where(eq(userProgress.userId, userId));

    return {
      coursesEnrolled: enrollmentCount[0]?.count || 0,
      certificatesEarned: completedCourses[0]?.count || 0,
      hoursLearned: Math.floor((totalWatchTime[0]?.total || 0) / 3600),
      streakDays: 15, // Simplified - would need more complex logic for actual streak calculation
    };
  }
}

export const storage = new DatabaseStorage();
