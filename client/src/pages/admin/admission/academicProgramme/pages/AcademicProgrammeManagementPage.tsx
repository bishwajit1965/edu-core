import { useMemo, useState, type FormEvent } from "react";
import { ADMIN_QUERY_KEY_CONSTANTS } from "../../../../../components/apiKeyConstants/adminApiKeyConstants/adminQueryKeyConstants.js";
import Button from "../../../../../components/ui/Button.js";
import Card from "../../../../../components/ui/Card.js";
import PageHeader from "../../../../../components/ui/PageHeader.js";
import QueryStateHandler from "../../../../../components/ui/QueryStateHandler.js";
import {
  createAcademicProgramme,
  deleteAcademicProgramme,
  getAllAcademicProgrammes,
  revokeAcademicProgramme,
  updateAcademicProgramme,
  updateAcademicProgrammeStatus,
  type CreateAcademicProgrammePayload,
  type IAcademicProgramme,
  type UpdateAcademicProgrammePayload,
} from "../../../../../features/admission/academicProgrammeApiService.js";
import { useApiQuery } from "../../../../../hooks/apiQuery/useApiQuery";
import type { DataTableColumn } from "../../../../../components/ui/DataTable.js";
import { useQueryClient } from "@tanstack/react-query";
import DataTable from "../../../../../components/ui/DataTable.js";
import { LucideIcon } from "../../../../../components/ui/LucideIcons.js";
import Modal from "../../../../../components/ui/Modal.js";
import Select from "../../../../../components/ui/Select.js";
import {
  ACADEMIC_PROGRAMME_CODE_OPTIONS,
  ACADEMIC_PROGRAMME_NAME_OPTIONS,
  ACADEMIC_PROGRAMME_OPTIONS,
} from "../../../../../constants/academic.programme.constants.js";
import Textarea from "../../../../../components/ui/Textarea.js";
import { useApiMutation } from "../../../../../hooks/apiMutation/useApiMutation.js";

const AcademicProgrammeManagementPage = () => {
  const queryClient = useQueryClient();
  const [searchValue, setSearchValue] = useState("");
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewProgramme, setViewProgramme] = useState<IAcademicProgramme | null>(
    null,
  );
  const [selectedProgramme, setSelectedProgramme] =
    useState<IAcademicProgramme | null>(null);
  const programme = selectedProgramme;
  const isEditing = Boolean(programme);

  // ================== TANSTACK QUERIES & MUTATIONS =====================
  const {
    data: academicProgrammes = [],
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    queryFn: getAllAcademicProgrammes,
  });

  console.log("ACADEMIC PROGRAMMES", academicProgrammes);

  // Create/Update academic programme mutation
  const academicProgrammeMutation = useApiMutation({
    method: isEditing && selectedProgramme ? "update" : "create",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    mutationFn:
      isEditing && selectedProgramme
        ? ({ academicId, payload }) =>
            updateAcademicProgramme(
              academicId as string,
              payload as UpdateAcademicProgrammePayload,
            )
        : ({ payload }) =>
            createAcademicProgramme(payload as CreateAcademicProgrammePayload),
  });

  // Withdraw academic programme MUTATION
  const academicProgrammeWithdrawlMutation = useApiMutation({
    method: "update",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    mutationFn: ({ academicId, isActive }) =>
      updateAcademicProgrammeStatus(academicId as string, isActive as boolean),
  });

  // Soft delete academic programme MUTATION
  const academicProgrammeSoftDeleteMutation = useApiMutation({
    method: "delete",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    mutationFn: ({ academicId }) =>
      deleteAcademicProgramme(academicId as string),
  });

  // Revoke Soft deleted academic programme MUTATION
  const academicProgrammeRevokeMutation = useApiMutation({
    method: "update",
    key: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    mutationFn: ({ academicId }) =>
      revokeAcademicProgramme(academicId as string),
  });

  // INITIAL FORM STATES
  const initialStates = {
    name: "",
    code: "",
    level: "",
    description: "",
  };

  const [formData, setFormData] = useState(initialStates);

  // ===================== CRUD HANDLERS ======================
  const handleCreateAcademicProgramme = () => {
    setFormData(initialStates);
    setIsOpenModal(true);
    setSelectedProgramme(null);
  };

  const handleCloseAcademicProgrammeModal = () => {
    setIsOpenModal(false);
    setSelectedProgramme(null);
    setFormData(initialStates);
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

  const handleView = (programme: IAcademicProgramme) => {
    setViewProgramme(programme);
    setIsViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setIsViewModalOpen(false);
    setViewProgramme(null);
  };

  const handleEdit = (programme: IAcademicProgramme) => {
    setFormData({
      name: programme.name ?? "",
      code: programme.code ?? "",
      level: programme.level ?? "",
      description: programme.description ?? "",
    });
    setSelectedProgramme(programme);
    setIsOpenModal(true);
  };

  const handleRefetch = async () => {
    await queryClient.invalidateQueries({
      queryKey: [...ADMIN_QUERY_KEY_CONSTANTS.ACADEMIC_PROGRAMME],
    });
  };

  const onSubmit = async (
    payload: CreateAcademicProgrammePayload | UpdateAcademicProgrammePayload,
    academicId?: string,
  ): Promise<void> => {
    if (academicId) {
      await academicProgrammeMutation.mutateAsync({ academicId, payload });
    } else {
      await academicProgrammeMutation.mutateAsync({ payload });
    }

    await handleRefetch();
    handleCloseAcademicProgrammeModal();
  };

  // HANDLE WITHDRAW ACADEMIC PROGRAMME-> GO-To BUTTON - 316
  const handleStatusToggleAcademicProgramme = async (
    academicId: string,
    isActive: boolean,
  ) => {
    setIsSubmitting(true);
    try {
      await academicProgrammeWithdrawlMutation.mutateAsync({
        academicId,
        isActive: !isActive,
      });
      await handleRefetch();
    } catch (error) {
      console.error("Something went wrong", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // HANDLE SOFT-DELETE ACADEMIC PROGRAMME -> GO-To BUTTON - 316
  const handleSoftDeleteAcademicProgramme = async (academicId: string) => {
    setIsSubmitting(true);
    try {
      await academicProgrammeSoftDeleteMutation.mutateAsync({ academicId });
      await handleRefetch();
    } catch (error) {
      console.error("Something went wrong while deleting", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // REVOKE SOFI-DELETED ACADEMIC PROGRAMME
  const revokeSoftDeletedAcademicProgramme = async (academicId: string) => {
    setIsSubmitting(true);
    try {
      await academicProgrammeRevokeMutation.mutateAsync({ academicId });
      await handleRefetch();
    } catch (error) {
      console.error("Something went wrong while revoking Programme", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);

    const payloadCommon = {
      name: formData.name.trim(),
      code: formData.code.trim(),
      level: formData.level.trim() as CreateAcademicProgrammePayload["level"],
      description: formData.description.trim(),
    };
    try {
      if (isEditing && selectedProgramme) {
        const payload: UpdateAcademicProgrammePayload = payloadCommon;
        await onSubmit(payload, selectedProgramme._id);
      } else {
        const payload: CreateAcademicProgrammePayload = payloadCommon;
        await onSubmit(payload);
      }
    } catch (error) {
      console.error("Something went wrong", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAcademicProgrammes = useMemo(() => {
    const search = searchValue.toLowerCase().trim();
    if (!search) return academicProgrammes;
    return academicProgrammes.filter((programme: IAcademicProgramme) =>
      [
        programme.name,
        programme.code,
        programme.level,
        programme.description,
        programme.isActive ? "active" : "inactive",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [academicProgrammes, searchValue]);

  // FOR DATA TABLE
  const columns = useMemo<DataTableColumn<IAcademicProgramme>[]>(
    () => [
      {
        header: "Programme Name",
        accessorKey: "name",
        sortable: true,
      },
      {
        header: "Code",
        accessorKey: "code",
        sortable: true,
      },
      {
        header: "Description",
        cell: (programme) => programme.description || "N/A",
      },
      {
        header: "Level",
        cell: (programme) => programme.level || "N/A",
      },
      {
        header: "Status",
        cell: (programme) => (
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              programme.isActive
                ? "bg-success/10 text-success"
                : "bg-error/10 text-error"
            }`}
          >
            {programme.isActive ? "Active" : "Inactive"}
          </span>
        ),
      },
      {
        header: "Created Date",
        cell: (programme) =>
          programme.createdAt
            ? new Date(programme.createdAt).toLocaleDateString()
            : "N/A",
      },
    ],
    [],
  );

  return (
    <>
      <QueryStateHandler
        isLoading={isLoading}
        isPending={isPending}
        isError={isError}
        error={error}
        loadingMessage="Loading academic programmes..."
      >
        <div className="space-y-4">
          <PageHeader
            subject="Academic Programmes"
            dataLength={academicProgrammes?.length ?? 0}
            description="Create and manage academic programmes for the institution."
            actions={
              <div className="lg:flex flex-1 grid items-center gap-2">
                <Button
                  onClick={
                    isOpenModal
                      ? handleCloseAcademicProgrammeModal
                      : handleCreateAcademicProgramme
                  }
                  icon={
                    isOpenModal ? LucideIcon.Eye : LucideIcon.UploadCloudIcon
                  }
                  size="xs"
                >
                  {isOpenModal
                    ? "Back to Academic Programme"
                    : " Add Academic Programme"}
                </Button>
              </div>
            }
          />

          <Card>
            <DataTable
              data={filteredAcademicProgrammes}
              columns={columns}
              getRowId={(programme) => programme._id}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              onSearchClear={() => setSearchValue("")}
              labelText="Academic programmes"
              searchPlaceholder="Search programme..."
              emptyMessage="No programme found."
              icon={<LucideIcon.List size={19} />}
              dataLength={academicProgrammes?.length ?? 0}
              actions={(academicProgramme) => (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleView(academicProgramme)}
                    title="View Academic Programme"
                  >
                    <LucideIcon.Eye size={16} />
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() => handleEdit(academicProgramme)}
                    title="Edit Academic Programme"
                  >
                    <LucideIcon.Edit size={16} />
                  </Button>

                  {/* PUBLISH - UNPUBLISH -- GO_TO DEFINITION - 140 */}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isSubmitting}
                    icon={
                      academicProgramme.isActive
                        ? LucideIcon.ToggleLeftIcon
                        : LucideIcon.ToggleRightIcon
                    }
                    onClick={() =>
                      handleStatusToggleAcademicProgramme(
                        academicProgramme._id,
                        academicProgramme.isActive,
                      )
                    }
                    title={
                      academicProgramme.isActive
                        ? "Withdraw Academic Programme"
                        : "Publish Academic Programme"
                    }
                  >
                    {null}
                  </Button>

                  {/* SOFT-DELETE -- GO_TO DEFINITION - 140 */}

                  {academicProgramme.isActive && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        handleSoftDeleteAcademicProgramme(academicProgramme._id)
                      }
                      title="Delete Academic Programme"
                    >
                      <LucideIcon.Trash2 size={16} />
                    </Button>
                  )}

                  {/* REVOKE SOFT-DELETE -- GO_TO DEFINITION - 140 */}
                  {!academicProgramme.isActive && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        revokeSoftDeletedAcademicProgramme(
                          academicProgramme._id,
                        )
                      }
                      title="Revoke Deleted Academic Programme"
                    >
                      <LucideIcon.CheckCircle2Icon size={16} />
                    </Button>
                  )}
                </>
              )}
            />
          </Card>

          {/* CREATE & UPDATE ACADEMIC PROGRAMME MODAL */}
          <Modal
            isOpen={isOpenModal}
            onClose={handleCloseAcademicProgrammeModal}
            title={
              isEditing
                ? "Update Academic Programme"
                : "Create Academic Programme"
            }
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select
                label="Academic Programme Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                options={ACADEMIC_PROGRAMME_NAME_OPTIONS}
                placeholder="Select a programme name..."
                required
              />

              <Select
                label="Academic Programme Code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                options={ACADEMIC_PROGRAMME_CODE_OPTIONS}
                placeholder="Select an programme code..."
                required
              />

              <Select
                name="level"
                value={formData.level}
                label="Academic Programme Level"
                onChange={(event) =>
                  setFormData((prev) => ({
                    ...prev,
                    level: event.target.value,
                  }))
                }
                options={ACADEMIC_PROGRAMME_OPTIONS}
                placeholder="Select a programme level..."
                required
              />

              <Textarea
                name="description"
                placeholder="Academic programme description..."
                onChange={handleChange}
                value={formData.description}
                label="Academic programme Description"
              />

              <div className="flex justify-end gap-3 pt-3">
                <Button
                  type="button"
                  variant="warning"
                  size="xs"
                  onClick={handleCloseAcademicProgrammeModal}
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
                      ? "Update Academic Programme"
                      : "Create Academic Programme"}
                </Button>
              </div>
            </form>
          </Modal>

          {/* VIEW ACADEMIC PROGRAMME MODAL */}
          <Modal
            isOpen={isViewModalOpen}
            onClose={handleCloseViewModal}
            title="Academic Programme Details"
          >
            {viewProgramme && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-border border-gray-300 p-4">
                    <p className="text-xs text-muted-foreground">
                      Programme Name
                    </p>
                    <p className="mt-1 font-semibold">
                      {viewProgramme.name || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border border-gray-300 p-4">
                    <p className="text-xs text-muted-foreground">
                      Programme Code
                    </p>
                    <p className="mt-1 font-semibold">
                      {viewProgramme.code || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border border-gray-300 p-4">
                    <p className="text-xs text-muted-foreground">
                      Programme Level
                    </p>
                    <p className="mt-1 font-semibold">
                      {viewProgramme.level || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border border-gray-300 p-4">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        viewProgramme.isActive
                          ? "bg-success/10 text-success"
                          : "bg-error/10 text-error"
                      }`}
                    >
                      {viewProgramme.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg border border-border border-gray-300 p-4">
                  <p className="text-xs text-muted-foreground">Description</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm">
                    {viewProgramme.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Created At</p>
                    <p className="mt-1 text-sm font-medium">
                      {viewProgramme.createdAt
                        ? new Date(viewProgramme.createdAt).toLocaleString(
                            "en-US",
                          )
                        : "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Last Updated
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {viewProgramme.updatedAt
                        ? new Date(viewProgramme.updatedAt).toLocaleString(
                            "en-US",
                          )
                        : "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end border-t border-border border-gray-300 pt-4">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={handleCloseViewModal}
                  >
                    <LucideIcon.XCircle size={16} />
                    Close
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      </QueryStateHandler>
    </>
  );
};

export default AcademicProgrammeManagementPage;
