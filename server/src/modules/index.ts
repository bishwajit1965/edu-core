import { Router } from "express";
import authRoutes from "./auth";
import userRoutes from "./user";
import InstitutionSettingsRoutes from "./institution-settings";
import SubjectRoutes from "./subjects";
import SubjectConfigurationRoutes from "./subject-configurations";
import StudentRoutes from "./students";
import noticeRoutes from "./notice";
import mediaRoutes from "./media";
import themeRoutes from "./theme";
import StudentAuthRoutes from "./studentAuth";
import PermissionRouter from "./permission";
import RoleRouter from "./role";
import RolePermissionRouter from "./rolePermissionAssignment";
import AdmissionInstructionsRoutes from "./admissionInstructions";
import GalleryRoutes from "./gallery";
import TestimonialRoutes from "./testimonial";
import AcademicProgrammeRoutes from "./admission/academicProgramme";
import AdmissionProgrammeRoutes from "./admission/admissionProgramme";
import StudentApplicationRoutes from "./admission/studentApplication";
import { ClassRoutineRoutes } from "./classRoutine";

const router = Router();

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

router.use("/institution-settings", InstitutionSettingsRoutes);

router.use("/students", StudentRoutes);

router.use("/subjects", SubjectRoutes);

router.use("/subject-configurations", SubjectConfigurationRoutes);

router.use("/notices", noticeRoutes);

// INDEPENDENT MODULES: Media module is independent and can be used by other modules to manage media files upload.
router.use("/media", mediaRoutes);

router.use("/themes", themeRoutes);

router.use("/student-auth", StudentAuthRoutes);

router.use("/permissions", PermissionRouter);

router.use("/roles", RoleRouter);

router.use("/role-permissions", RolePermissionRouter);

router.use("/admission-instructions", AdmissionInstructionsRoutes);

router.use("/gallery-images", GalleryRoutes);

router.use("/testimonials", TestimonialRoutes);

router.use("/academic-programmes", AcademicProgrammeRoutes);

router.use("/admission-programmes", AdmissionProgrammeRoutes);

router.use("/student-applications", StudentApplicationRoutes);

router.use("/class-routines", ClassRoutineRoutes);

export default router;
