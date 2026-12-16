import { endpoints } from "../api/endpoints.js";
import { ItemService } from "./ItemService.js";

export const courseService = new ItemService(endpoints.courses);
export const categoryService = new ItemService(endpoints.categories);
export const instructorService = new ItemService(endpoints.instructors);
export const reviewService = new ItemService(endpoints.reviews);
export const enrollmentService = new ItemService(endpoints.enrollments);

export async function loadCategories() {
  const { items } = await categoryService.list();
  return new Map(items.map((category) => [category.id, category]));
}
