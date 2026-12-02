export const GALLERY_GROUP = {
  TEACHERS: "TEACHERS",
  GB: "GB",
  STUDENTS: "STUDENTS",
  STAFF: "STAFF",
  EVENTS: "EVENTS",
  PICNIC: "PICNIC",
  SPORTS: "SPORTS",
  FRESHERS_RECEPTION: "FRESHERS_RECEPTION",
  SPECIAL: "SPECIAL",
} as const;

// 1. ******
export const GALLERY_GROUP_OPTIONS = Object.values(GALLERY_GROUP).map(
  (group) => ({
    label: group.replaceAll("_", " "),
    value: group,
  }),
);

export type GalleryGroup = (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];

//1. ******
// USE CASES OF THE ABOVE FOR SELECT OPTIONS
// import -> GALLERY_GROUP_OPTIONS and then use
// <select>
//   {GALLERY_GROUP_OPTIONS.map((option) => (
//     <option key={option.value} value={option.value}>
//       {option.label}
//     </option>
//   ))}
// </select>

// WILL PRODUCE
// ========================================
// [
//   { label: "TEACHERS", value: "TEACHERS" },
//   { label: "GB", value: "GB" },
//   { label: "STUDENTS", value: "STUDENTS" },
//   { label: "FRESHERS RECEPTION", value: "FRESHERS_RECEPTION" },
//   // ...
// ]
