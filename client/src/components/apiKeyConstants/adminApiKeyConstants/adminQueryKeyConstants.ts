export const ADMIN_QUERY_KEY_CONSTANTS = {
  // ADMIN PANEL RELATED TANSTACK KEY CONSTANTS
  PERMISSION: ["admin", "permissions"],
  ROLE: ["admin", "roles"],
  ROLE_PERMISSION: ["admin", "role-permissions"],
  USER: ["admin", "users"],
  STUDENT: ["admin", "students"],
  TESTIMONIAL: ["admin", "testimonials"],
  GALLERY: ["admin", "gallery-images"],
  ADMISSION_INSTRUCTIONS: ["public", "admin-instructions"],
  ACADEMIC_PROGRAMME: ["admin", "academic-programmes"],
  ADMISSION_PROGRAMME: ["admin", "admission-programmes"],
} as const;
