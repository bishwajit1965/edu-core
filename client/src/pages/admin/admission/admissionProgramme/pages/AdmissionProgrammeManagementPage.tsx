import { useQueryClient } from "@tanstack/react-query";
import { ADMIN_QUERY_KEY_CONSTANTS } from "../../../../../components/apiKeyConstants/adminApiKeyConstants/adminQueryKeyConstants";
import Button from "../../../../../components/ui/Button";
import PageHeader from "../../../../../components/ui/PageHeader";
import QueryStateHandler from "../../../../../components/ui/QueryStateHandler";
import {
  createAdmissionProgramme,
  deleteAdmissionProgramme,
  getAllAdmissionProgrammes,
  updateAdmissionProgramme,
  updateAdmissionProgrammeStatus,
  type CreateAdmissionProgrammePayload,
  type IAdmissionProgramme,
  type UpdateAdmissionProgrammePayload,
} from "../../../../../features/admission/admissionProgrammeApiService";
import { useApiQuery } from "../../../../../hooks/apiQuery/useApiQuery";
import { useApiMutation } from "../../../../../hooks/apiMutation/useApiMutation";
import { useMemo, useState, type FormEvent } from "react";
import Card from "../../../../../components/ui/Card";
import type { DataTableColumn } from "../../../../../components/ui/DataTable";
import DataTable from "../../../../../components/ui/DataTable";
import { LucideIcon } from "../../../../../components/ui/LucideIcons";
import Modal from "../../../../../components/ui/Modal";
import Input from "../../../../../components/ui/Input";
import { getAllAcademicProgrammes } from "../../../../../features/admission/academicProgrammeApiService";
import Checkbox from "../../../../../components/ui/Checkbox";
import { FormatDate } from "../../../../../helpers/FormatDate";
import {
  ADMISSION_PROGRAMME_OPTIONS,
  ADMISSION_PROGRAMME_SESSION_OPTIONS,
} from "../../../../../constants/admission.programme.constants";
import Select from "../../../../../components/ui/Select";

const AdmissionProgrammeManagementPage = () => {
  const queryClient = useQueryClient();
  const [searchValue, setSearchValue] = useState("");
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [selectedAdmission, setSelectedAdmission] =
    useState<IAdmissionProgramme | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewAdmissionProgramme, setViewAdmissionProgramme] =
    useState<IAdmissionProgramme | null>(null);
  const admissionProgramme = selectedAdmission;
  const isEditing = Boolean(admissionProgramme);

  // INITIAL FORM STATES
  const initialStates: Partial<IAdmissionProgramme> = {
    academicSession: "",
    applicationStartDate: "",
    applicationEndDate: "",
    isAdmissionOpen: false,
    eligibility: {
      minimumAge: 0,
      maximumAge: 0,
      previousQualification: "",
      minimumGPA: 0,
    },
    requiredDocuments: [],
  };

  const [formData, setFormData] = useState<Partial<IAdmissionProgramme> | null>(
    initialStates,
  );

  // ================ QUERY MUTATIONS ====================
  // Academic Programmes fetched
  const {
    data: academicProgrammes = [],
    isLoading: isLoadingAcademicProgramme,
    isPending: isPendingAcademicProgramme,
    isError: isErrorAcademicProgramme,
    error: errorAcademicProgramme,
  } = useApiQuery({
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    queryFn: getAllAcademicProgrammes,
  });

  // Filtered active academic Programme

  const activeAcademicProgrammes = academicProgrammes.filter(
    (programme) => programme.isActive && !programme.isDeleted,
  );

  // Admission Programmes fetched

  const {
    data: admissionProgrammes = [],
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
    queryFn: getAllAdmissionProgrammes,
  });

  console.log("Academic Programmes", academicProgrammes);
  console.log("Active Academic Programmes", activeAcademicProgrammes);
  console.log("Admission Programmes", admissionProgrammes);

  // Create / Update admission programme mutation
  const admissionProgrammeMutation = useApiMutation({
    method: isEditing && selectedAdmission ? "update" : "create",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
    mutationFn:
      isEditing && selectedAdmission
        ? ({ admissionId, payload }) =>
            updateAdmissionProgramme(
              admissionId as string,
              payload as UpdateAdmissionProgrammePayload,
            )
        : ({ payload }) =>
            createAdmissionProgramme(
              payload as CreateAdmissionProgrammePayload,
            ),
  });

  // Soft delete admission programme MUTATION
  const admissionProgrammeSoftDeleteMutation = useApiMutation({
    method: "delete",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
    mutationFn: ({ admissionId }) =>
      deleteAdmissionProgramme(admissionId as string),
  });

  // Update admission status programme MUTATION
  const admissionProgrammeStatusToggleMutation = useApiMutation({
    method: "update",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
    mutationFn: ({ admissionId, isAdmissionOpen }) =>
      updateAdmissionProgrammeStatus(
        admissionId as string,
        isAdmissionOpen as boolean,
      ),
  });

  // =================== CRUD HANDLERS ======================

  // CREATE
  const handleCreateAdmissionProgramme = () => {
    setFormData({
      academicSession: "",
      applicationStartDate: "",
      applicationEndDate: "",
      isAdmissionOpen: false,
      eligibility: {
        minimumAge: 0,
        maximumAge: 0,
        previousQualification: "",
        minimumGPA: 0,
      },
      requiredDocuments: [],
    });

    setSelectedAdmission(null);
    setIsOpenModal(true);
    setIsOpenModal(true);
  };

  // VIEW ADMISSION PROGRAMME DETAILS

  const handleView = (admissionProgramme: IAdmissionProgramme) => {
    setViewAdmissionProgramme(admissionProgramme);
    setIsViewModalOpen(true);
  };

  // CLOSE VIEW MODAL
  const handleCloseViewModal = () => {
    setIsViewModalOpen(false);
    setViewAdmissionProgramme(null);
  };

  // EDIT
  const handleEdit = (admissionProgramme: IAdmissionProgramme) => {
    setFormData({
      academicProgramme: admissionProgramme.academicProgramme,
      academicSession: admissionProgramme.academicSession ?? "",
      applicationStartDate:
        admissionProgramme.applicationStartDate?.slice(0, 10) || "",
      applicationEndDate:
        admissionProgramme.applicationEndDate?.slice(0, 10) || "",

      // applicationStartDate: admissionProgramme.applicationStartDate ?? "",
      // applicationEndDate: admissionProgramme.applicationEndDate ?? "",
      isAdmissionOpen: admissionProgramme.isAdmissionOpen ?? false,
      eligibility: {
        minimumAge: admissionProgramme.eligibility?.minimumAge ?? 0,
        maximumAge: admissionProgramme.eligibility?.maximumAge ?? 0,
        previousQualification:
          admissionProgramme.eligibility?.previousQualification ?? "",
        minimumGPA: admissionProgramme.eligibility?.minimumGPA ?? 0,
      },
      requiredDocuments: admissionProgramme.requiredDocuments ?? [],
    });
    setSelectedAdmission(admissionProgramme);
    setIsOpenModal(true);
  };

  // SOFT-DELETE

  const handleDelete = async (admissionId: string) => {
    setIsSubmitting(true);
    try {
      await admissionProgrammeSoftDeleteMutation.mutateAsync({ admissionId });
      await handleRefetch();
    } catch (error) {
      console.error("Error in deleting admission programme!", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // TOGGLE ADMISSION STATUS (OPEN / CLOSED)

  const handleAdmissionStatusChange = async (
    admissionId: string,
    isAdmissionOpen: boolean,
  ) => {
    setIsSubmitting(true);
    try {
      await admissionProgrammeStatusToggleMutation.mutateAsync({
        admissionId,
        isAdmissionOpen,
      });
      await handleRefetch();
    } catch (error) {
      console.error("Error in admission status change programme!", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // REFETCH DATA AFTER CRUD OPERATIONS
  const handleRefetch = async () => {
    await queryClient.invalidateQueries({
      queryKey: [...ADMIN_QUERY_KEY_CONSTANTS.ADMISSION_PROGRAMME],
    });
  };

  const handleCloseAdmissionProgrammeModal = () => {
    setSelectedAdmission(null);
    setIsOpenModal(false);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEligibilityChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      eligibility: {
        ...prev?.eligibility,
        [name]: name === "previousQualification" ? value : Number(value),
      },
    }));
  };

  const handleDocumentChange = (
    index: number,
    field: string,
    value: string | boolean | string[],
  ) => {
    setFormData((prev) => ({
      ...prev,
      requiredDocuments: (prev?.requiredDocuments ?? []).map((document, i) =>
        i === index ? { ...document, [field]: value } : document,
      ),
    }));
  };

  const handleAddDocument = () => {
    setFormData((prev) => ({
      ...prev,
      requiredDocuments: [
        ...(prev?.requiredDocuments ?? []),
        {
          _id: "",
          documentType: "OTHER",
          label: "",
          isRequired: true,
          allowedMimeTypes: ["image/jpeg", "image/png", "application/pdf"],
          maxSizeInMB: 2,
        },
      ],
    }));
  };

  const handleRemoveDocument = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      requiredDocuments: (prev?.requiredDocuments ?? []).filter(
        (_, i) => i !== index,
      ),
    }));
  };

  const onSubmit = async (
    payload: CreateAdmissionProgrammePayload | UpdateAdmissionProgrammePayload,
    admissionId?: string,
  ): Promise<void> => {
    if (admissionId) {
      await admissionProgrammeMutation.mutateAsync({
        admissionId,
        payload,
      });
    } else {
      await admissionProgrammeMutation.mutateAsync({ payload });
    }

    await handleRefetch();
    handleCloseAdmissionProgrammeModal();
  };

  // HANDLE SUBMIT FOR CREATE / UPDATE

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);

    // Academic programme ID
    const academicProgrammeId =
      typeof formData?.academicProgramme === "object"
        ? formData.academicProgramme?._id
        : formData?.academicProgramme;

    // Common payload for create / update
    const payloadCommon = {
      academicProgramme: academicProgrammeId ?? "",
      academicSession: formData?.academicSession?.trim() ?? "",
      applicationStartDate: formData?.applicationStartDate ?? "",
      applicationEndDate: formData?.applicationEndDate ?? "",
      isAdmissionOpen: formData?.isAdmissionOpen ?? false,
      eligibility: {
        minimumAge: Number(formData?.eligibility?.minimumAge ?? 0),
        maximumAge: Number(formData?.eligibility?.maximumAge ?? 0),
        previousQualification:
          formData?.eligibility?.previousQualification?.trim() ?? "",
        minimumGPA: Number(formData?.eligibility?.minimumGPA ?? 0),
      },
      requiredDocuments: (formData?.requiredDocuments ?? []).map(
        ({
          documentType,
          label,
          isRequired,
          allowedMimeTypes,
          maxSizeInMB,
        }) => ({
          documentType,
          label,
          isRequired,
          allowedMimeTypes,
          maxSizeInMB,
        }),
      ),
    };
    try {
      if (isEditing && selectedAdmission) {
        const payload: UpdateAdmissionProgrammePayload = payloadCommon;
        await onSubmit(payload, selectedAdmission?._id);
      } else {
        const payload: CreateAdmissionProgrammePayload = payloadCommon;
        await onSubmit(payload);
      }
    } catch (error) {
      console.error(
        "Something went wrong in editing admission programme",
        error,
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  const filteredAdmissionProgramme = useMemo(() => {
    const search = searchValue.toLowerCase().trim();

    if (!search) return admissionProgrammes;

    return admissionProgrammes.filter(
      (admissionProgramme: IAdmissionProgramme) =>
        [
          admissionProgramme.academicProgramme?.name ?? "",
          admissionProgramme.academicSession ?? "",
          admissionProgramme.isAdmissionOpen ? "active" : "inactive",
        ]
          .join(" ")
          .toLowerCase()
          .includes(search),
    );
  }, [admissionProgrammes, searchValue]);

  const columns = useMemo<DataTableColumn<IAdmissionProgramme>[]>(
    () => [
      {
        header: "Programme",
        accessorKey: "academicProgramme",
        cell: (admissionProgramme) =>
          [
            admissionProgramme.academicProgramme?.name,
            admissionProgramme.academicProgramme?.code,
          ]
            .filter(Boolean)
            .join(" → ") || "N/A",
        sortable: true,
      },
      {
        header: "Eligibility",
        accessorKey: "eligibility",
        cell: (admissionProgramme) =>
          [
            admissionProgramme.eligibility?.minimumAge,
            admissionProgramme.eligibility?.minimumGPA,
          ]
            .filter(Boolean)
            .join(" ") || "N/A",
        sortable: true,
      },
      {
        header: "Aca Ses",
        cell: (admissionProgramme) =>
          admissionProgramme.academicSession || "N/A",
      },
      {
        header: "App Starts",
        cell: (admissionProgramme) =>
          FormatDate(admissionProgramme.applicationStartDate) || "N/A",
      },
      {
        header: "App Ends",
        cell: (admissionProgramme) =>
          FormatDate(admissionProgramme.applicationEndDate) || "N/A",
      },
      {
        header: "Adm Status",
        cell: (admissionProgramme) => (
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              admissionProgramme?.isAdmissionOpen
                ? "bg-success/10 text-success"
                : "bg-error/10 text-error"
            }`}
          >
            {admissionProgramme?.isAdmissionOpen ? "Open" : "Closed"}
          </span>
        ),
      },
      {
        header: "Created At",
        cell: (admissionProgramme) =>
          admissionProgramme.createdAt
            ? new Date(admissionProgramme.createdAt).toLocaleDateString()
            : "N/A",
      },
    ],
    [],
  );

  return (
    <QueryStateHandler
      isLoading={isLoading || isLoadingAcademicProgramme}
      isPending={isPending || isPendingAcademicProgramme}
      isError={isError || isErrorAcademicProgramme}
      error={error || errorAcademicProgramme}
      loadingMessage="Loading academic / admission programme..."
    >
      <div className="space-y-4">
        <PageHeader
          subject="Admission Programmes"
          dataLength={admissionProgrammes?.length ?? 0}
          description="Create and manage institution admission programmes."
          actions={
            <div className="lg:flex flex-1 grid items-center gap-2">
              <Button
                onClick={
                  isOpenModal
                    ? handleCloseAdmissionProgrammeModal
                    : handleCreateAdmissionProgramme
                }
                icon={isOpenModal ? LucideIcon.Eye : LucideIcon.UploadCloudIcon}
                size="xs"
              >
                {isOpenModal
                  ? "Back to Admission Programme"
                  : "Create Admission Programme"}
              </Button>
            </div>
          }
        />

        <Card>
          <DataTable
            data={filteredAdmissionProgramme}
            columns={columns}
            getRowId={(admissionProgramme) => admissionProgramme._id}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            onSearchClear={() => setSearchValue("")}
            searchPlaceholder="Search roles..."
            labelText="Admission Programmes: "
            emptyMessage="No admission programme found."
            icon={<LucideIcon.List size={19} />}
            dataLength={admissionProgrammes?.length ?? 0}
            actions={(admissionProgramme) => (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleView(admissionProgramme)}
                  title="View Admission Programme Details"
                >
                  <LucideIcon.Eye size={16} />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => handleEdit(admissionProgramme)}
                  title="Edit Admission Programme"
                >
                  <LucideIcon.Edit size={16} />
                </Button>

                {admissionProgramme.isAdmissionOpen && (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() =>
                      handleAdmissionStatusChange(admissionProgramme._id, false)
                    }
                    title="Deactivate Admission Programme"
                  >
                    <LucideIcon.ToggleLeftIcon size={16} />
                  </Button>
                )}

                {!admissionProgramme.isAdmissionOpen && (
                  <Button
                    variant="success"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() =>
                      handleAdmissionStatusChange(admissionProgramme._id, true)
                    }
                    title="Activate Admission Programme"
                  >
                    <LucideIcon.ToggleRightIcon size={16} />
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(admissionProgramme._id)}
                  title="Delete Admission"
                >
                  <LucideIcon.Trash2
                    size={16}
                    className="text-red-500 hover:text-white"
                  />
                </Button>
              </>
            )}
          />
        </Card>

        {/* CREATE ADMISSION PROGRAMME */}
        <Modal
          isOpen={isOpenModal}
          onClose={handleCloseAdmissionProgrammeModal}
          title={
            isEditing
              ? "Update Admission programme"
              : "Create Admission Programme"
          }
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ACADEMIC PROGRAMME */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                Academic Programme *
              </label>

              <select
                name="academicProgramme"
                value={
                  typeof formData?.academicProgramme === "object"
                    ? (formData.academicProgramme?._id ?? "")
                    : (formData?.academicProgramme ?? "")
                }
                onChange={handleChange}
                required
                className="w-full text-sm rounded-lg border border-gray-300 px-3 py-2"
              >
                <option value="">Select Academic Programme</option>

                {activeAcademicProgrammes.map((programme) => (
                  <option key={programme._id} value={programme._id}>
                    {programme.name} ({programme.code})
                  </option>
                ))}
              </select>
            </div>

            {/* ADMISSION STATUS */}
            <div className="flex items-center gap-3">
              <Checkbox
                id="isAdmissionOpen"
                label="Admission is currently open"
                name="isAdmissionOpen"
                checked={Boolean(formData?.isAdmissionOpen)}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isAdmissionOpen: e.target.checked,
                  }))
                }
              />
            </div>

            {/* SESSION, APPLICATION START DATE , APPLICATION END DATE */}
            <div className="grid lg:grid-cols-3 grid-cols-1 gap-4">
              <div className="">
                <Select
                  label="Academic Session"
                  name="academicSession"
                  value={formData?.academicSession}
                  placeholder="Academic session..."
                  options={ADMISSION_PROGRAMME_SESSION_OPTIONS}
                  onChange={handleChange}
                />
              </div>
              <div className="">
                <Input
                  label="Application Starts"
                  name="applicationStartDate"
                  type="date"
                  value={formData?.applicationStartDate ?? ""}
                  onChange={handleChange}
                />
              </div>
              <div className="">
                <Input
                  label="Application Ends"
                  name="applicationEndDate"
                  type="date"
                  value={formData?.applicationEndDate ?? ""}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ELIGIBILITY */}
            <div className="border-t border-gray-300 pt-4">
              <h3 className="mb-3 text-base font-semibold">
                Eligibility Criteria
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Minimum Age"
                  name="minimumAge"
                  type="number"
                  value={String(formData?.eligibility?.minimumAge ?? 0)}
                  onChange={handleEligibilityChange}
                />

                <Input
                  label="Maximum Age"
                  name="maximumAge"
                  type="number"
                  value={String(formData?.eligibility?.maximumAge ?? 0)}
                  onChange={handleEligibilityChange}
                />

                <Input
                  label="Minimum GPA"
                  name="minimumGPA"
                  type="number"
                  value={String(formData?.eligibility?.minimumGPA ?? 0)}
                  onChange={handleEligibilityChange}
                />

                <Input
                  label="Previous Qualification"
                  name="previousQualification"
                  value={formData?.eligibility?.previousQualification ?? ""}
                  onChange={handleEligibilityChange}
                />
              </div>
            </div>

            {/* REQUIRED DOCUMENTS */}
            <div className="border-t border-gray-300 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold">Required Documents</h3>

                <Button
                  size="xs"
                  variant="primary"
                  type="button"
                  onClick={handleAddDocument}
                >
                  <LucideIcon.Plus size={16} />
                  Add Document
                </Button>
              </div>

              <div className="space-y-4">
                {(formData?.requiredDocuments ?? []).map((document, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-gray-200 p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Document Type
                        </label>

                        <select
                          value={document.documentType}
                          onChange={(e) =>
                            handleDocumentChange(
                              index,
                              "documentType",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-gray-300 px-2 py-2 text-sm"
                        >
                          {ADMISSION_PROGRAMME_OPTIONS.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <Input
                        label="Document Label"
                        value={document.label}
                        onChange={(e) =>
                          handleDocumentChange(index, "label", e.target.value)
                        }
                      />

                      <Input
                        label="Maximum File Size (MB)"
                        type="number"
                        value={String(document.maxSizeInMB)}
                        onChange={(e) =>
                          handleDocumentChange(
                            index,
                            "maxSizeInMB",
                            Number(e.target.value).toString(),
                          )
                        }
                        className="text-sm"
                      />

                      <Input
                        label="MIME Types (comma separated)"
                        value={document.allowedMimeTypes.join(", ")}
                        onChange={(e) =>
                          handleDocumentChange(
                            index,
                            "allowedMimeTypes",
                            e.target.value
                              .split(",")
                              .map((item) => item.trim())
                              .filter(Boolean),
                          )
                        }
                        className="text-sm"
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <Checkbox
                        label="Required documents"
                        checked={document.isRequired}
                        onChange={(e) =>
                          handleDocumentChange(
                            index,
                            "isRequired",
                            e.target.checked,
                          )
                        }
                      />

                      <Button
                        type="button"
                        size="xs"
                        icon={LucideIcon.Trash2}
                        variant="outline"
                        onClick={() => handleRemoveDocument(index)}
                        className="text-sm font-medium text-red-600 hover:text-white"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}

                {!formData?.requiredDocuments?.length && (
                  <p className="text-sm text-gray-500">
                    No document requirements added.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <Button
                type="button"
                variant="warning"
                size="xs"
                onClick={handleCloseAdmissionProgrammeModal}
                disabled={isSubmitting}
                icon={LucideIcon.XCircle}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="xs"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <LucideIcon.Loader className="animate-spin" size={18} />
                ) : isEditing ? (
                  <LucideIcon.Edit size={16} />
                ) : (
                  <LucideIcon.UploadCloudIcon size={16} />
                )}

                {isSubmitting
                  ? "Saving..."
                  : isEditing
                    ? "Update Admission Programme"
                    : "Create Admission Programme"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* VIEW ADMISSION PROGRAMME DETAILS */}
        <Modal
          isOpen={isViewModalOpen}
          onClose={handleCloseViewModal}
          title="Admission Programme Details"
        >
          {viewAdmissionProgramme && (
            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-1">
              {/* ACADEMIC PROGRAMME */}
              <section className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-3 border-b border-gray-300 pb-2 text-base font-semibold">
                  Academic Programme
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Programme Name</p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.academicProgramme?.name || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Programme Code</p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.academicProgramme?.code || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Academic Session</p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.academicSession || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Admission Status</p>

                    <span
                      className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        viewAdmissionProgramme.isAdmissionOpen
                          ? "bg-success/10 text-success"
                          : "bg-error/10 text-error"
                      }`}
                    >
                      {viewAdmissionProgramme.isAdmissionOpen
                        ? "Open"
                        : "Closed"}
                    </span>
                  </div>
                </div>
              </section>

              {/* APPLICATION PERIOD */}
              <section className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-3 border-b border-gray-300 pb-2 text-base font-semibold">
                  Application Period
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">
                      Application Start Date
                    </p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.applicationStartDate
                        ? new Date(
                            viewAdmissionProgramme.applicationStartDate,
                          ).toLocaleDateString("en-GB")
                        : "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Application End Date
                    </p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.applicationEndDate
                        ? new Date(
                            viewAdmissionProgramme.applicationEndDate,
                          ).toLocaleDateString("en-GB")
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </section>

              {/* ELIGIBILITY */}
              <section className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-3 border-b border-gray-300 pb-2 text-base font-semibold">
                  Eligibility Criteria
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Minimum Age</p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.eligibility?.minimumAge ?? "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Maximum Age</p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.eligibility?.maximumAge ?? "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Minimum GPA</p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.eligibility?.minimumGPA ?? "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Previous Qualification
                    </p>
                    <p className="font-medium">
                      {viewAdmissionProgramme.eligibility
                        ?.previousQualification || "N/A"}
                    </p>
                  </div>
                </div>
              </section>

              {/* REQUIRED DOCUMENTS */}
              <section className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-3 border-b border-gray-300 pb-2 text-base font-semibold">
                  Required Documents
                </h3>

                {viewAdmissionProgramme.requiredDocuments?.length ? (
                  <div className="space-y-3">
                    {viewAdmissionProgramme.requiredDocuments.map(
                      (document, index) => (
                        <div
                          key={document._id || index}
                          className="rounded-lg bg-gray-50 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-medium">
                              {document.label || "Unnamed Document"}
                            </p>

                            <span
                              className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                document.isRequired
                                  ? "bg-error/10 text-error"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              {document.isRequired ? "Required" : "Optional"}
                            </span>
                          </div>

                          <div className="mt-2 space-y-1 text-sm text-gray-600">
                            <p>
                              <strong>Type:</strong>{" "}
                              {document.documentType.replaceAll("_", " ")}
                            </p>

                            <p>
                              <strong>Maximum File Size:</strong>{" "}
                              {document.maxSizeInMB} MB
                            </p>

                            <p>
                              <strong>Allowed File Types:</strong>{" "}
                              {document.allowedMimeTypes?.join(", ") || "N/A"}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No document requirements specified.
                  </p>
                )}
              </section>

              {/* FOOTER */}
              <div className="flex justify-end border-t pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCloseViewModal}
                >
                  <LucideIcon.X size={16} />
                  Close
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </QueryStateHandler>
  );
};

export default AdmissionProgrammeManagementPage;
