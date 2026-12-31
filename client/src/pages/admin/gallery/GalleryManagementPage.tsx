import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LucideIcon } from "../../../components/ui/LucideIcons.js";
import DataTable, {
  type DataTableColumn,
} from "../../../components/ui/DataTable.js";
import PageHeader from "../../../components/ui/PageHeader.js";
import Card from "../../../components/ui/Card.js";
import Button from "../../../components/ui/Button.js";
import Modal from "../../../components/ui/Modal.js";
import QueryStateHandler from "../../../components/ui/QueryStateHandler.js";
import { useApiQuery } from "../../../hooks/apiQuery/useApiQuery.js";
import { useApiMutation } from "../../../hooks/apiMutation/useApiMutation.js";
import { GLOBAL_API_KEY_CONSTANTS } from "../../../globalApiConstantKeyHub/globalApiKeyConstants.js";

import {
  getAllGallery,
  createGallery,
  updateGallery,
  updateGalleryStatus,
  softDeleteGallery,
  type IGallery,
  type IGalleryImage,
  type CreateGalleryPayload,
  type UpdateGalleryPayload,
} from "../../../features/gallery/galleryApiService.js";

import {
  GALLERY_GROUP_OPTIONS,
  type GalleryGroup,
} from "../../../constants/gallery.constant.js";

import { confirmDelete, showError } from "../../../utils/alert.js";

interface GalleryFormState {
  title: string;
  description: string;
  group: GalleryGroup | "";
}

interface CreateMutationVariables {
  payload: CreateGalleryPayload;
  files: File[];
}

interface UpdateMutationVariables {
  galleryId: string;
  payload: UpdateGalleryPayload;
  files: File[];
}

const INITIAL_FORM: GalleryFormState = {
  title: "",
  description: "",
  group: "",
};

const MAX_FILES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const GalleryManagementPage = () => {
  const queryClient = useQueryClient();

  // Page states
  const [searchValue, setSearchValue] = useState("");

  // View modal
  const [selectedGallery, setSelectedGallery] = useState<IGallery | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Create / Update form modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<IGallery | null>(null);

  const [formData, setFormData] = useState<GalleryFormState>(INITIAL_FORM);

  // Existing images retained during update
  const [retainedImages, setRetainedImages] = useState<IGalleryImage[]>([]);

  // Newly selected images
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image previews
  const selectedPreviews = useMemo(
    () =>
      selectedFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [selectedFiles],
  );

  useEffect(() => {
    return () => {
      selectedPreviews.forEach((preview) => {
        URL.revokeObjectURL(preview.url);
      });
    };
  }, [selectedPreviews]);

  // Fetch gallery records
  const {
    data: galleries = [],
    isLoading,
    isPending,
    isError,
    error,
  } = useApiQuery({
    key: [...GLOBAL_API_KEY_CONSTANTS.GALLERY],
    queryFn: getAllGallery,
  });

  // Refetch gallery records
  const handleRefetch = async () => {
    await queryClient.invalidateQueries({
      queryKey: [...GLOBAL_API_KEY_CONSTANTS.GALLERY],
    });
  };

  // Create gallery mutation
  const galleryCreateMutation = useApiMutation({
    method: "create",
    key: [...GLOBAL_API_KEY_CONSTANTS.GALLERY],
    mutationFn: (variables) => {
      const { payload, files } =
        variables as unknown as CreateMutationVariables;
      return createGallery(payload, files);
    },
  });

  // Update gallery mutation
  const galleryUpdateMutation = useApiMutation({
    method: "update",
    key: [...GLOBAL_API_KEY_CONSTANTS.GALLERY],
    mutationFn: (variables) => {
      const { galleryId, payload, files } =
        variables as unknown as UpdateMutationVariables;
      return updateGallery(galleryId, payload, files);
    },
  });

  // Publish / Unpublish mutation
  const galleryStatusMutation = useApiMutation({
    method: "update",
    key: [...GLOBAL_API_KEY_CONSTANTS.GALLERY],
    mutationFn: ({ galleryId, isPublished }) =>
      updateGalleryStatus(galleryId as string, isPublished as boolean),
  });

  // Soft delete mutation
  const galleryDeleteMutation = useApiMutation({
    method: "delete",
    key: [...GLOBAL_API_KEY_CONSTANTS.GALLERY],
    mutationFn: ({ galleryId }) => softDeleteGallery(galleryId as string),
  });

  // Reset form
  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingGallery(null);
    setRetainedImages([]);
    setSelectedFiles([]);
    setIsDragging(false);
  };

  // Open create form
  const handleCreate = () => {
    resetForm();
    setIsFormModalOpen(true);
  };

  // Open update form
  const handleEdit = (gallery: IGallery) => {
    setEditingGallery(gallery);

    setFormData({
      title: gallery.title,
      description: gallery.description ?? "",
      group: gallery.group,
    });

    setRetainedImages([...gallery.images]);
    setSelectedFiles([]);

    setIsFormModalOpen(true);
  };

  // Close create / update form
  const handleCloseForm = () => {
    if (isSubmitting) return;

    setIsFormModalOpen(false);
    resetForm();
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof GalleryFormState, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Add selected files
  const handleFiles = (incomingFiles: FileList | File[]) => {
    const files = Array.from(incomingFiles);

    if (files.length === 0) return;

    const availableSlots =
      MAX_FILES - retainedImages.length - selectedFiles.length;

    if (availableSlots <= 0) {
      showError(`You can upload a maximum of ${MAX_FILES} images.`);
      return;
    }

    const acceptedFiles: File[] = [];

    for (const file of files) {
      if (acceptedFiles.length >= availableSlots) {
        showError(`You can upload a maximum of ${MAX_FILES} images.`);
        break;
      }

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        showError(`${file.name} is not a supported image format.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        showError(`${file.name} exceeds the 5 MB file size limit.`);
        continue;
      }

      acceptedFiles.push(file);
    }

    if (acceptedFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...acceptedFiles]);
    }
  };

  // Remove newly selected image
  const handleRemoveSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Remove retained image
  const handleRemoveExistingImage = (publicId: string) => {
    setRetainedImages((prev) =>
      prev.filter((image) => image.publicId !== publicId),
    );
  };

  // Submit create / update form
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = formData.title.trim();
    const description = formData.description.trim();

    if (!title) {
      showError("Please enter an album title.");
      return;
    }

    if (!formData.group) {
      showError("Please select a gallery group.");
      return;
    }

    const totalImages = retainedImages.length + selectedFiles.length;

    if (totalImages === 0) {
      showError("Please select at least one image.");
      return;
    }

    if (totalImages > MAX_FILES) {
      showError(`A maximum of ${MAX_FILES} images is allowed.`);
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingGallery) {
        const payload: UpdateGalleryPayload = {
          title,
          description,
          group: formData.group,
          images: retainedImages,
        };

        await galleryUpdateMutation.mutateAsync({
          galleryId: editingGallery._id,
          payload,
          files: selectedFiles,
        });
      } else {
        const payload: CreateGalleryPayload = {
          title,
          description,
          group: formData.group,
        };

        await galleryCreateMutation.mutateAsync({
          payload,
          files: selectedFiles,
        });
      }

      setIsFormModalOpen(false);
      resetForm();
      await handleRefetch();
    } catch (error) {
      console.error("Gallery form submission failed:", error);
      showError(
        editingGallery
          ? "Unable to update gallery."
          : "Unable to create gallery.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // View gallery
  const handleView = (gallery: IGallery) => {
    setSelectedGallery(gallery);
    setIsViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setSelectedGallery(null);
    setIsViewModalOpen(false);
  };

  // Publish / Unpublish handler
  const handleGalleryStatusChange = async (
    galleryId: string,
    isPublished: boolean,
  ) => {
    try {
      await galleryStatusMutation.mutateAsync({
        galleryId,
        isPublished,
      });

      await handleRefetch();
    } catch (error) {
      showError("Unable to update gallery status.");
      console.error(error);
    }
  };

  // Delete handler
  const handleDelete = async (galleryId: string) => {
    try {
      const confirmed = await confirmDelete();

      if (!confirmed.isConfirmed) return;

      await galleryDeleteMutation.mutateAsync({ galleryId });

      await handleRefetch();
    } catch (error) {
      showError("Unable to delete gallery.");
      console.error(error);
    }
  };

  // Search
  const filteredGalleries = useMemo(() => {
    const search = searchValue.toLowerCase().trim();

    if (!search) return galleries;

    return galleries.filter((gallery: IGallery) =>
      [
        gallery.title,
        gallery.description,
        gallery.group.replaceAll("_", " "),
        gallery.isPublished ? "published" : "draft",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [galleries, searchValue]);

  // Table columns
  const columns = useMemo<DataTableColumn<IGallery>[]>(
    () => [
      {
        header: "Cover",
        cell: (gallery) => (
          <div className="h-14 w-20 overflow-hidden rounded-md bg-base-200">
            {gallery.images?.[0]?.url ? (
              <img
                src={gallery.images[0].url}
                alt={gallery.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-base-content/50">
                No image
              </div>
            )}
          </div>
        ),
      },
      {
        header: "Album Title",
        accessorKey: "title",
        sortable: true,
      },
      {
        header: "Group",
        cell: (gallery) => gallery.group.replaceAll("_", " "),
      },
      {
        header: "Images",
        cell: (gallery) => gallery.images.length,
      },
      {
        header: "Status",
        cell: (gallery) => (
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              gallery.isPublished
                ? "bg-success/10 text-success"
                : "bg-warning/10 text-warning"
            }`}
          >
            {gallery.isPublished ? "Published" : "Draft"}
          </span>
        ),
      },
      {
        header: "Created Date",
        cell: (gallery) =>
          gallery.createdAt
            ? new Date(gallery.createdAt).toLocaleDateString()
            : "N/A",
      },
    ],
    [],
  );

  return (
    <QueryStateHandler
      isLoading={isLoading}
      isPending={isPending}
      isError={isError}
      error={error}
      loadingMessage="Loading gallery albums..."
    >
      <div className="space-y-4">
        {/* PAGE HEADER */}
        <PageHeader
          subject="Total Gallery Albums"
          dataLength={galleries.length ?? 0}
          description="Manage institution photo albums and images."
          actions={
            <div className="lg:flex flex-1 grid items-center gap-2">
              <Button onClick={handleCreate} size="xs" variant="primary">
                <LucideIcon.Plus size={16} />
                Add Gallery
              </Button>
            </div>
          }
        />

        {/* GALLERY TABLE */}
        <Card>
          <DataTable
            data={filteredGalleries}
            columns={columns}
            getRowId={(gallery) => gallery._id}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            onSearchClear={() => setSearchValue("")}
            searchPlaceholder="Search gallery albums..."
            labelText="Number of gallery albums displayed:"
            emptyMessage="No gallery albums found."
            icon={<LucideIcon.List size={19} />}
            dataLength={galleries.length}
            actions={(gallery) => (
              <>
                <Button
                  variant="base"
                  size="sm"
                  onClick={() => handleView(gallery)}
                  title="View Gallery"
                >
                  <LucideIcon.Eye size={16} />
                </Button>

                <Button
                  variant="base"
                  size="sm"
                  onClick={() => handleEdit(gallery)}
                  title="Edit Gallery"
                >
                  <LucideIcon.Edit size={16} />
                </Button>

                <Button
                  variant={gallery.isPublished ? "secondary" : "success"}
                  size="sm"
                  onClick={() =>
                    handleGalleryStatusChange(gallery._id, !gallery.isPublished)
                  }
                  title={
                    gallery.isPublished
                      ? "Unpublish Gallery"
                      : "Publish Gallery"
                  }
                >
                  {gallery.isPublished ? (
                    <LucideIcon.ToggleLeftIcon size={16} />
                  ) : (
                    <LucideIcon.ToggleRightIcon size={16} />
                  )}
                </Button>

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(gallery._id)}
                  title="Delete Gallery"
                >
                  <LucideIcon.Trash2 size={16} />
                </Button>
              </>
            )}
          />
        </Card>

        {/* CREATE / UPDATE GALLERY MODAL */}
        <Modal
          isOpen={isFormModalOpen}
          onClose={handleCloseForm}
          title={editingGallery ? "Update Gallery" : "Create Gallery"}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Album title */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">
                Album Title <span className="text-error">*</span>
              </label>

              <input
                type="text"
                value={formData.title}
                onChange={(event) =>
                  handleFieldChange("title", event.target.value)
                }
                placeholder="Enter album title"
                required
                className="input input-bordered w-full"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Description</label>

              <textarea
                value={formData.description}
                onChange={(event) =>
                  handleFieldChange("description", event.target.value)
                }
                placeholder="Write a short album description..."
                rows={3}
                className="textarea textarea-bordered w-full"
              />
            </div>

            {/* Gallery group */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">
                Gallery Group <span className="text-error">*</span>
              </label>

              <select
                value={formData.group}
                onChange={(event) =>
                  handleFieldChange("group", event.target.value)
                }
                required
                className="select select-bordered w-full"
              >
                <option value="">Select a group</option>

                {GALLERY_GROUP_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Existing images during update */}
            {editingGallery && retainedImages.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold">
                    Existing Images
                  </label>

                  <span className="text-xs text-base-content/60">
                    {retainedImages.length} retained
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {retainedImages.map((image) => (
                    <div
                      key={image.publicId}
                      className="group relative overflow-hidden rounded-lg border border-base-content/10"
                    >
                      <img
                        src={image.url}
                        alt={image.name}
                        className="aspect-square w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveExistingImage(image.publicId)
                        }
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-error text-white shadow"
                        title="Remove image"
                      >
                        <LucideIcon.X size={15} />
                      </button>

                      <p className="truncate px-2 py-1.5 text-xs text-base-content/70">
                        {image.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Newly selected images */}
            {selectedPreviews.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold">New Images</label>

                  <span className="text-xs text-base-content/60">
                    {selectedPreviews.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedPreviews.map((preview, index) => (
                    <div
                      key={`${preview.file.name}-${preview.file.lastModified}-${index}`}
                      className="relative overflow-hidden rounded-lg border border-base-content/10"
                    >
                      <img
                        src={preview.url}
                        alt={preview.file.name}
                        className="aspect-square w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => handleRemoveSelectedFile(index)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-error text-white shadow"
                        title="Remove image"
                      >
                        <LucideIcon.X size={15} />
                      </button>

                      <p className="truncate px-2 py-1.5 text-xs text-base-content/70">
                        {preview.file.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Image upload area */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                {editingGallery ? "Add More Images" : "Upload Images"}
                <span className="text-error"> *</span>
              </label>

              <label
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  handleFiles(event.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/10"
                    : "border-base-content/20 hover:border-primary/60"
                }`}
              >
                <LucideIcon.UploadCloud size={32} />

                <span className="mt-2 text-sm font-semibold">
                  Drag and drop images here
                </span>

                <span className="mt-1 text-xs text-base-content/60">
                  or click to browse your files
                </span>

                <span className="mt-2 text-xs text-base-content/50">
                  JPG, PNG, WebP · Maximum 5 MB per image · Up to 10 images
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    if (event.target.files) {
                      handleFiles(event.target.files);
                    }

                    event.target.value = "";
                  }}
                />
              </label>

              <p className="text-xs text-base-content/60">
                Total images: {retainedImages.length + selectedFiles.length}
                {" / "}
                {MAX_FILES}
              </p>
            </div>

            {/* Form actions */}
            <div className="flex justify-end gap-2 border-t border-base-content/10 pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleCloseForm}
                disabled={isSubmitting}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <LucideIcon.Loader size={18} className="animate-spin" />
                ) : (
                  <LucideIcon.UploadCloudIcon size={18} />
                )}
                {isSubmitting
                  ? "Saving..."
                  : editingGallery
                    ? "Update Gallery"
                    : "Create Gallery"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* VIEW GALLERY MODAL */}
        <Modal
          isOpen={isViewModalOpen}
          onClose={handleCloseViewModal}
          title={selectedGallery?.title ?? "Gallery Details"}
        >
          {selectedGallery && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-base-content/70">
                  {selectedGallery.description}
                </p>

                <p className="mt-2 text-sm font-medium">
                  Group: {selectedGallery.group.replaceAll("_", " ")}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {selectedGallery.images.map((image, index) => (
                  <div
                    key={`${image.publicId}-${index}`}
                    className="overflow-hidden rounded-lg border border-base-content/10 shadow-sm"
                  >
                    <img
                      src={image.url}
                      alt={image.name}
                      className="aspect-square w-full object-cover"
                    />

                    <p className="truncate px-2 py-2 text-xs text-base-content/70">
                      {image.name}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={handleCloseViewModal}
                >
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

export default GalleryManagementPage;
