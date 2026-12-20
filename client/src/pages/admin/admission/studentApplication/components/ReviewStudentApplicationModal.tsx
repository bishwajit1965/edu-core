import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";

import Modal from "../../../../../components/ui/Modal";
import Button from "../../../../../components/ui/Button";
import Textarea from "../../../../../components/ui/Textarea";
import { LucideIcon } from "../../../../../components/ui/LucideIcons";

import { ADMIN_QUERY_KEY_CONSTANTS } from "../../../../../components/apiKeyConstants/adminApiKeyConstants/adminQueryKeyConstants.js";

import {
  reviewStudentApplication,
  type IStudentApplication,
} from "../../../../../features/studentApplicationApiservice/studentApplicationApiService.js";

type ReviewStatus =
  | "UNDER_REVIEW"
  | "APPROVED"
  | "CORRECTION_REQUIRED"
  | "REJECTED";

interface ReviewStudentApplicationModalProps {
  isOpen: boolean;
  application: IStudentApplication | null;
  onClose: () => void;
}

const getAvailableReviewStatuses = (
  currentStatus: IStudentApplication["status"],
): ReviewStatus[] => {
  switch (currentStatus) {
    case "SUBMITTED":
    case "RESUBMITTED":
      return ["UNDER_REVIEW"];

    case "UNDER_REVIEW":
      return ["APPROVED", "CORRECTION_REQUIRED", "REJECTED"];

    default:
      return [];
  }
};

const statusLabels: Record<ReviewStatus, string> = {
  UNDER_REVIEW: "Move to Under Review",
  APPROVED: "Approve Application",
  CORRECTION_REQUIRED: "Request Correction",
  REJECTED: "Reject Application",
};

const ReviewStudentApplicationModal = ({
  isOpen,
  application,
  onClose,
}: ReviewStudentApplicationModalProps) => (
  <ReviewStudentApplicationModalContent
    key={`${isOpen}-${application?._id ?? ""}`}
    isOpen={isOpen}
    application={application}
    onClose={onClose}
  />
);

const ReviewStudentApplicationModalContent = ({
  isOpen,
  application,
  onClose,
}: ReviewStudentApplicationModalProps) => {
  const queryClient = useQueryClient();

  const [selectedStatus, setSelectedStatus] = useState<ReviewStatus | "">(
    application
      ? (getAvailableReviewStatuses(application.status)[0] ?? "")
      : "",
  );

  const [adminRemarks, setAdminRemarks] = useState("");
  const [correctionMessage, setCorrectionMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const availableStatuses = application
    ? getAvailableReviewStatuses(application.status)
    : [];

  const handleClose = () => {
    if (isSubmitting) return;

    setSelectedStatus("");
    setAdminRemarks("");
    setCorrectionMessage("");
    setErrorMessage("");

    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!application || !selectedStatus) {
      setErrorMessage("Please select a review decision.");
      return;
    }

    if (selectedStatus === "CORRECTION_REQUIRED" && !correctionMessage.trim()) {
      setErrorMessage("Correction message is required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await reviewStudentApplication(application._id, {
        status: selectedStatus,
        ...(adminRemarks.trim() ? { adminRemarks: adminRemarks.trim() } : {}),
        ...(selectedStatus === "CORRECTION_REQUIRED"
          ? { correctionMessage: correctionMessage.trim() }
          : {}),
      });

      await queryClient.invalidateQueries({
        queryKey: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
      });

      handleClose();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to submit the application review.";

      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!application) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Review Student Application"
    >
      <form onSubmit={handleSubmit} className="space-y-5 mt-4">
        {/* Application Information */}
        <div className="rounded-lg border border-gray-300 border-border bg-muted/30 p-4 space-y-2">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              Application Number
            </span>
            <span className="text-sm font-semibold">
              {application.applicationNumber}
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-sm text-muted-foreground">Student Name</span>
            <span className="text-sm font-semibold">{application.name}</span>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              Current Status
            </span>
            <span className="text-sm font-semibold">
              {application.status.replaceAll("_", " ")}
            </span>
          </div>
        </div>

        {/* Review Decision */}
        <div className="space-y-2">
          <label htmlFor="reviewStatus" className="block text-sm font-medium">
            Review Decision <span className="text-error">*</span>
          </label>

          <select
            id="reviewStatus"
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value as ReviewStatus)
            }
            required
            disabled={isSubmitting || availableStatuses.length === 0}
            className="w-full rounded-md border border-gray-300 border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="" disabled>
              Select a decision
            </option>

            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        {/* Correction Message */}
        {selectedStatus === "CORRECTION_REQUIRED" && (
          <Textarea
            label="Correction Message"
            name="correctionMessage"
            value={correctionMessage}
            onChange={(event) => setCorrectionMessage(event.target.value)}
            placeholder="Clearly explain what the applicant needs to correct..."
            rows={5}
            required
          />
        )}

        {/* Admin Remarks */}
        <Textarea
          label="Admin Remarks (Internal)"
          name="adminRemarks"
          value={adminRemarks}
          onChange={(event) => setAdminRemarks(event.target.value)}
          placeholder="Write internal remarks for administrative records..."
          rows={4}
        />

        {selectedStatus === "CORRECTION_REQUIRED" && (
          <p className="text-xs text-muted-foreground">
            The correction message is intended for the applicant. Admin remarks
            are for internal records.
          </p>
        )}

        {!selectedStatus && availableStatuses.length === 0 && (
          <p className="text-sm text-warning">
            No further review action is available for this application.
          </p>
        )}

        {/* Error */}
        {errorMessage && (
          <div className="rounded-md border border-error/30 bg-error/10 p-3 text-sm text-error">
            {errorMessage}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3">
          <Button
            type="button"
            variant="warning"
            size="xs"
            onClick={handleClose}
            disabled={isSubmitting}
            icon={LucideIcon.XCircle}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="xs"
            disabled={
              isSubmitting || !selectedStatus || availableStatuses.length === 0
            }
          >
            {isSubmitting ? (
              <LucideIcon.Loader className="animate-spin" size={18} />
            ) : (
              <LucideIcon.ClipboardCheck size={16} />
            )}

            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ReviewStudentApplicationModal;
