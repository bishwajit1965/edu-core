import { useMemo, useState, type FormEvent } from "react";
import Button from "../../../components/ui/Button";
import PageHeader from "../../../components/ui/PageHeader";
import QueryStateHandler from "../../../components/ui/QueryStateHandler";
import {
  ClassRoutineAdminApi,
  type ClassRoutineFormData,
  type IClassRoutine,
} from "../../../features/classRoutineApiService/admin.class.routine.api.service";
import { GLOBAL_API_KEY_CONSTANTS } from "../../../globalApiConstantKeyHub/globalApiKeyConstants";
import { useApiQuery } from "../../../hooks/apiQuery/useApiQuery.js";
import type { DataTableColumn } from "../../../components/ui/DataTable";
import Card from "../../../components/ui/Card";
import DataTable from "../../../components/ui/DataTable";
import { LucideIcon } from "../../../components/ui/LucideIcons";
import { FileText, LucideFileCheck } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import { normalizeDate } from "../../../helpers/NormalizeDate";
import { useApiMutation } from "../../../hooks/apiMutation/useApiMutation.js";
import { useQueryClient } from "@tanstack/react-query";
import {
  confirmDelete,
  confirmWithdraw,
  showError,
} from "../../../utils/alert.js";
import Textarea from "../../../components/ui/Textarea.js";
import { getAllAcademicProgrammes } from "../../../features/admission/academicProgrammeApiService";
import Select from "../../../components/ui/Select.js";

const initialStates = {
  title: "",
  academicProgramme: "",
  academicSession: "",
  effectiveDate: "",
  expiryDate: "",
  comment: "",
};

const ClassRoutineManagement = () => {
  const queryClient = useQueryClient();
  const [searchValue, setSearchValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [classRoutineSelected, setClassRoutineSelected] =
    useState<IClassRoutine | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [routineFile, setRoutineFile] = useState<File | null>(null);
  const routine = classRoutineSelected;
  const isEditing = Boolean(routine);

  const [formData, setFormData] = useState<ClassRoutineFormData>(initialStates);

  const resetFormData = () => {
    setFormData(initialStates);
  };

  /**======================================
   * TANSTACK QUERY FETCHER
   * ======================================*/

  // Class Routine
  const {
    data: classRoutines = [],
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [...GLOBAL_API_KEY_CONSTANTS.CLASS_ROUTINE],
    queryFn: ClassRoutineAdminApi.getAllClassRoutines,
  });

  // Academic Programmes
  const { data: academicProgrammes = [] } = useApiQuery({
    key: [...GLOBAL_API_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    queryFn: getAllAcademicProgrammes,
  });

  /**======================================
   * TANSTACK QUERY MUTATION CRUD
   * =======================================*/

  // Create/Update class routine mutation
  const routineMutation = useApiMutation({
    method: isEditing && classRoutineSelected ? "update" : "create",
    key: [...GLOBAL_API_KEY_CONSTANTS.CLASS_ROUTINE],
    mutationFn:
      isEditing && classRoutineSelected
        ? ({ id, payload }) =>
            ClassRoutineAdminApi.updateClassRoutine(
              id as string,
              payload as ClassRoutineFormData,
            )
        : ({ payload }) =>
            ClassRoutineAdminApi.createClassRoutine(
              payload as ClassRoutineFormData,
            ),
  });

  // Unpublish / publish class routine
  const routineUpdateStatusMutation = useApiMutation({
    method: "update",
    key: [...GLOBAL_API_KEY_CONSTANTS.CLASS_ROUTINE],
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "DRAFT" | "PUBLISHED";
    }) => ClassRoutineAdminApi.updateClassRoutineStatus(id as string, status),
  });

  // Withdraw class routine
  const routineWithdrawMutation = useApiMutation({
    method: "update",
    key: [...GLOBAL_API_KEY_CONSTANTS.CLASS_ROUTINE],
    mutationFn: ({
      id,
      withdrawalReason,
    }: {
      id: string;
      withdrawalReason: string;
    }) =>
      ClassRoutineAdminApi.withdrawClassRoutine(id as string, withdrawalReason),
  });

  // Class routine delete mutation
  const routineDeleteMutation = useApiMutation({
    method: "delete",
    key: [...GLOBAL_API_KEY_CONSTANTS.CLASS_ROUTINE],
    mutationFn: ({ id }) =>
      ClassRoutineAdminApi.deleteClassRoutine(id as string),
  });

  console.log("CLASS ROUTINE", classRoutines);
  console.log("ACADEMIC PROGRAMMES", academicProgrammes);

  const filterClassRoutines = useMemo(() => {
    const search = searchValue.toLowerCase().trim();
    if (!search) return classRoutines;

    return classRoutines.filter((classRoutine: IClassRoutine) =>
      [
        classRoutine.title,
        classRoutine.status,
        classRoutine.comment,
        classRoutine.routineFile.url,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [classRoutines, searchValue]);

  const columns = useMemo<DataTableColumn<IClassRoutine>[]>(
    () => [
      {
        header: "Title",
        accessorKey: "title",
        sortable: true,
      },
      {
        header: "Routine File",
        cell: (classRoutine) => {
          const fileUrl = classRoutine?.routineFile?.url;

          if (!fileUrl) return "N/A";

          const isPdf = fileUrl.toLowerCase().endsWith(".pdf");

          return isPdf ? (
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline flex items-center gap-x-1.5"
              title="Class Routine"
            >
              <LucideFileCheck /> View PDF
            </a>
          ) : (
            <img
              src={fileUrl}
              alt="Class routine"
              className="h-16 w-24 rounded-md object-contain"
            />
          );
        },
      },
      {
        header: "Comment",
        cell: (classRoutine) => classRoutine.comment || "N/A",
      },
      {
        header: "Status",
        cell: (classRoutine) => (
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              classRoutine.status === "PUBLISHED"
                ? "bg-success/10 text-success"
                : classRoutine.status === "WITHDRAWN"
                  ? "bg-red-500 text-white"
                  : "bg-error/10 text-error"
            }`}
          >
            {classRoutine.status === "PUBLISHED"
              ? "Active"
              : classRoutine.status === "WITHDRAWN"
                ? "Withdrawn"
                : "Inactive"}
          </span>
        ),
      },
      {
        header: "Created At",
        cell: (classRoutine) => {
          const createdAt = (
            classRoutine as IClassRoutine & { createdAt?: string | Date }
          ).createdAt;

          return createdAt ? new Date(createdAt).toLocaleDateString() : "N/A";
        },
      },
    ],
    [],
  );

  /** ========================================
   * CLASS ROUTINE CRUD HANDLERS
   * =========================================*/

  // Class routine selector handler
  const handleSelectClassRoutine = (classRoutineId: string) => {
    try {
      setIsSubmitting(true);
      const selectedClassRoutine = classRoutines.find(
        (routine) => routine._id === classRoutineId,
      );
      setClassRoutineSelected(selectedClassRoutine ?? null);
    } catch (error) {
      console.error("Error in selecting class routine!", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // View handler
  const handleViewClassRoutine = (classRoutineId: string) => {
    setIsViewModalOpen(true);
    handleSelectClassRoutine(classRoutineId);
  };

  // Edit handler
  const handleEditClassRoutine = (classRoutineId: string) => {
    const selectedClassRoutine = classRoutines.find(
      (routine) => routine._id === classRoutineId,
    );
    setIsCreateModalOpen(true);
    handleSelectClassRoutine(classRoutineId);
    setFormData({
      ...initialStates,
      title: selectedClassRoutine?.title ?? "",
      academicProgramme: selectedClassRoutine?.academicProgramme?._id ?? "",
      academicSession: selectedClassRoutine?.academicSession ?? "",
      effectiveDate: selectedClassRoutine?.effectiveDate?.slice(0, 10) ?? "",
      expiryDate: selectedClassRoutine?.expiryDate?.slice(0, 10) ?? "",
      comment: selectedClassRoutine?.comment ?? "",
    });
  };

  // Publish / activate / unpublish handler
  const handlePublishClassRoutine = async (
    id: string,
    status: "DRAFT" | "PUBLISHED",
  ) => {
    try {
      setIsSubmitting(true);

      await routineUpdateStatusMutation.mutateAsync({
        id,
        status,
      });
      handleSelectClassRoutine(id);
      await handleRefetch();
    } catch (error) {
      showError("Encountered error!");
      console.error("Error in activate or unpublish class routine!", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Unpublish / deactivate handler (not revokable)
  const handleWithdrawClassRoutine = async (
    id: string,
    withdrawalReason: string,
  ) => {
    try {
      setIsSubmitting(true);

      const confirmed = await confirmWithdraw();
      if (!confirmed.isConfirmed) return;

      await routineWithdrawMutation.mutateAsync({ id, withdrawalReason });

      handleSelectClassRoutine(id);
    } catch (error) {
      showError("Encountered error!");
      console.error("Error in withdrawing class routine.", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Soft delete handler
  const handleDelete = async (classRoutineId: string) => {
    try {
      const confirmed = await confirmDelete();
      if (!confirmed.isConfirmed) return;

      await routineDeleteMutation.mutateAsync({ classRoutineId });

      await handleRefetch();
    } catch (error) {
      showError("Encountered error!");
      console.error(error);
    }
    handleSelectClassRoutine(classRoutineId);
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
    setClassRoutineSelected(null);
    setIsViewModalOpen(false);
  };

  const handleRefetch = async () => {
    await queryClient.invalidateQueries({
      queryKey: [...GLOBAL_API_KEY_CONSTANTS.CLASS_ROUTINE],
    });
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...(prev ?? (initialStates as unknown as IClassRoutine)),
      [name]: name === "key" ? value.toUpperCase().replace(/\s+/g, "_") : value,
    }));
  };

  const onSubmit = async (
    payload: ClassRoutineFormData,
    id?: string,
  ): Promise<void> => {
    if (id) {
      await routineMutation.mutateAsync({ id, payload });
    } else {
      await routineMutation.mutateAsync({ payload });
    }

    await handleRefetch();
    handleCloseModal();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!isEditing && !routineFile) {
      showError("Please select a routine file.");
      return;
    }

    if (routineFile && routineFile.size > 5 * 1024 * 1024) {
      showError("File size cannot exceed 5 MB.");
      return;
    }

    if (
      routineFile &&
      !["application/pdf", "image/png", "image/jpeg"].includes(routineFile.type)
    ) {
      showError("Only PDF, PNG and JPEG files are allowed.");
      return;
    }
    const payload: ClassRoutineFormData = {
      ...formData,
      expiryDate: formData.expiryDate || undefined,
      routineFile: routineFile ?? undefined,
    };

    try {
      await onSubmit(
        payload,
        isEditing ? classRoutineSelected?._id : undefined,
      );
      resetFormData();
      setRoutineFile(null);
    } catch (error) {
      console.error("Error in creating or updating class routine", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        description="Create, manage, and publish institutional class routines."
        subject="All Routines"
        dataLength={classRoutines?.length}
        actions={
          <div className="lg:flex flex-1 grid items-center gap-2">
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              icon={LucideIcon.UploadCloudIcon}
              size="xs"
            >
              Create Class Routine
            </Button>
          </div>
        }
      />

      <QueryStateHandler
        isLoading={isLoading}
        isPending={isPending}
        isError={isError}
        error={error}
        loadingMessage="Loading class routines..."
      >
        {/* ================== DATA TABLE ================== */}
        <div className="space-y-6">
          <Card
            onClose={() => {}}
            serial={1}
            title="Class routine table"
            description="Manage your institution's class routines."
            counter={classRoutines?.length ?? 0}
          >
            <DataTable
              data={filterClassRoutines}
              columns={columns}
              getRowId={(classRoutine) => classRoutine._id}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              onSearchClear={() => setSearchValue("")}
              searchPlaceholder="Search roles..."
              labelText="Number of class routines displayed:"
              emptyMessage="No class routines found."
              icon={<LucideIcon.List size={19} />}
              dataLength={classRoutines?.length ?? 0}
              actions={(classRoutine) => (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() => handleViewClassRoutine(classRoutine?._id)}
                    title="View Routine"
                  >
                    <LucideIcon.Eye size={16} />
                  </Button>

                  {classRoutine.status !== "WITHDRAWN" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => handleEditClassRoutine(classRoutine?._id)}
                      title="Edit Routine"
                    >
                      <LucideIcon.Edit size={16} />
                    </Button>
                  )}

                  {classRoutine.status === "DRAFT" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        handlePublishClassRoutine(classRoutine._id, "PUBLISHED")
                      }
                      title="Activate Routine"
                    >
                      <LucideIcon.ToggleLeftIcon size={16} />
                    </Button>
                  )}

                  {classRoutine.status === "PUBLISHED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        handleWithdrawClassRoutine(
                          classRoutine._id,
                          "Routine withdrawn by administrator.",
                        )
                      }
                      title="Withdraw Routine"
                    >
                      <LucideIcon.ToggleRightIcon size={16} />
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(classRoutine._id)}
                    title="Delete Class Routine"
                  >
                    <LucideIcon.Trash2 size={16} />
                  </Button>
                </>
              )}
            />
          </Card>
          {/* ============ MODALS FOR VIEW & CRUD ============  */}

          {/* View Class Routine */}
          <Modal
            isOpen={isViewModalOpen}
            onClose={handleCloseModal}
            title="Class Routine Details"
            icon={<LucideIcon.Eye size={20} />}
          >
            <div className="space-y-4">
              <div className="grid lg:grid-cols-1 grid-cols-1">
                <div className="w-full">
                  <p className="text-xs">Class Routine Title</p>
                  <h1 className="text-xl font-bold">{routine?.title ?? ""}</h1>
                </div>
              </div>
              {/* Academic Programme */}

              <div className="grid lg:grid-cols-2 grid-cols-1 gap-4 justify-between">
                <div className="">
                  <p className="text-xs">Programme</p>
                  <p className="font-semibold">
                    {routine?.academicProgramme?.name}
                  </p>
                </div>

                <div className="">
                  <p className="text-xs">Academic Session</p>
                  <p className="font-semibold">{routine?.academicSession}</p>
                </div>

                <div className="">
                  <p className="text-xs">Effective Date</p>
                  <p className="font-semibold">
                    {normalizeDate(routine?.effectiveDate ?? "")}
                  </p>
                </div>
                <div className="">
                  <p className="text-xs">Expiring Date</p>
                  <p className="font-semibold">
                    {normalizeDate(routine?.expiryDate ?? "")}
                  </p>
                </div>
              </div>
              <div className="grid lg:grid-cols-2 grid-cols-1 items-center gap-4">
                <div className="">
                  <p className="text-xs mb-0.5">Class Routine File</p>
                  {(() => {
                    const fileUrl = routine?.routineFile?.url;

                    if (!fileUrl) return "N/A";

                    const isPdf = fileUrl.toLowerCase().endsWith(".pdf");

                    return isPdf ? (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary text-normal flex items-center gap-x-1.5"
                        title="Class Routine"
                      >
                        <FileText size={25} />{" "}
                        <span className="text-sm border px-2.5 py-0.75 rounded-full bg-indigo-500 text-white hover:bg-indigo-700 tracking-[0.1rem]">
                          View PDF
                        </span>
                      </a>
                    ) : (
                      <img
                        src={fileUrl}
                        alt="Class routine"
                        className="h-16 w-24 rounded-md object-contain"
                      />
                    );
                  })()}
                </div>

                <div className="">
                  <p className="text-xs mb-0.5">Routine Status</p>
                  <p className="font-semibold">
                    <span
                      className={`border px-3 py-0.75  rounded-full shadow text-sm tracking-[0.2rem] ${routine?.status === "WITHDRAWN" ? "bg-red-500 border-red-500 text-white" : "border-indigo-500 bg-indigo-500 text-white"}`}
                    >
                      {routine?.status ?? ""}
                    </span>
                  </p>
                </div>
              </div>
              <div className="">
                <p className="text-xs">Comment</p>
                <p className="text-sm">{routine?.comment ?? ""}</p>
              </div>
            </div>
          </Modal>

          {/* Create / Update Class Routine Modal */}

          <Modal
            isOpen={isCreateModalOpen}
            onClose={handleCloseModal}
            icon={
              classRoutineSelected ? (
                <LucideIcon.Edit size={18} />
              ) : (
                <LucideIcon.Save size={18} />
              )
            }
            title={
              classRoutineSelected
                ? "Edit Class Routine"
                : "Create Class Routine"
            }
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="text"
                label="Title"
                name="title"
                onChange={handleChange}
                value={formData?.title ?? ""}
              />

              <Select
                label="Academic Programme"
                name="academicProgramme"
                options={academicProgrammes.map((programme) => ({
                  label: programme.name,
                  value: programme._id,
                }))}
                onChange={handleChange}
              />

              <Input
                type="text"
                label="Academic Session"
                name="academicSession"
                onChange={handleChange}
                value={formData.academicSession}
              />

              <Input
                type="file"
                label="File"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                onChange={(e) => {
                  setRoutineFile(e.target.files?.[0] || null);
                }}
              />

              <Input
                type="date"
                label="Effective Date"
                name="effectiveDate"
                onChange={handleChange}
                value={formData?.effectiveDate ?? ""}
              />

              <Input
                type="date"
                label="Expiry Date"
                name="expiryDate"
                onChange={handleChange}
                value={formData?.expiryDate ?? ""}
              />

              <Textarea
                label="Comment"
                name="comment"
                onChange={handleChange}
                value={formData?.comment ?? ""}
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <LucideIcon.Loader size={18} className="animate-spin" />
                  ) : classRoutineSelected ? (
                    <LucideIcon.UploadCloudIcon size={18} />
                  ) : (
                    <LucideIcon.SaveIcon size={18} />
                  )}
                  {isSubmitting
                    ? "Processing..."
                    : classRoutineSelected
                      ? "Edit Class Routine"
                      : "Create Class Routine"}
                </Button>
              </div>
            </form>
          </Modal>
        </div>
      </QueryStateHandler>
    </div>
  );
};

export default ClassRoutineManagement;
