import type { getCourseStudents } from "@/features/courses/queries/get-course-students";
import type { CourseDetail, PersonCourseOption } from "@/features/courses/types/course.types";
export interface CourseStudentsTableProps { course: CourseDetail; people: PersonCourseOption[]; query: string; students: Awaited<ReturnType<typeof getCourseStudents>> }
