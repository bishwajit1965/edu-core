import { useEffect, useState } from "react";
import QueryStateHandler from "../../components/ui/QueryStateHandler";
import {
  getPublicGallery,
  type IGallery,
} from "../../features/gallery/galleryApiService";
import { GALLERY_GROUP } from "../../constants/gallery.constant";

import { useApiQuery } from "../../hooks/apiQuery/useApiQuery";
import { PUBLIC_API_KEY_CONSTANTS } from "../../globalApiConstantKeyHub/publicApiKeyConstants.js";
import PublicPageHeader from "../../components/public/PublicPageHeader.js";
import { Home, Image } from "lucide-react";
import Button from "../../components/ui/Button.js";

const PAGE_LIMIT = 12;
const SLIDE_INTERVAL = 4000;

type GalleryGroup = (typeof GALLERY_GROUP)[keyof typeof GALLERY_GROUP];

const Gallery = () => {
  const [page, setPage] = useState(1);
  const [group, setGroup] = useState<GalleryGroup | "">("");
  const [selectedAlbum, setSelectedAlbum] = useState<IGallery | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovering, setIsHovering] = useState(false);

  const { data, isLoading, isPending, isError, error } = useApiQuery({
    key: [...PUBLIC_API_KEY_CONSTANTS.GALLERY, page, group],
    queryFn: () => getPublicGallery(group || undefined, page, PAGE_LIMIT),
  });

  const albums = data?.galleries ?? [];
  const pagination = data?.pagination;

  const activeImage = selectedAlbum?.images[activeImageIndex];

  // Modal keyboard navigation and body scroll lock
  useEffect(() => {
    if (!selectedAlbum) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAlbum(null);
        setIsPlaying(false);
        setActiveImageIndex(0);
      }

      if (event.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev + 1) % selectedAlbum.images.length);
      }

      if (event.key === "ArrowLeft") {
        setActiveImageIndex(
          (prev) =>
            (prev - 1 + selectedAlbum.images.length) %
            selectedAlbum.images.length,
        );
      }

      if (event.code === "Space") {
        event.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };

    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAlbum]);

  // Automatic slideshow
  useEffect(() => {
    if (
      !selectedAlbum ||
      !isPlaying ||
      isHovering ||
      selectedAlbum.images.length <= 1
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % selectedAlbum.images.length);
    }, SLIDE_INTERVAL);

    return () => window.clearInterval(interval);
  }, [selectedAlbum, isPlaying, isHovering]);

  const openAlbum = (album: IGallery) => {
    if (!album.images.length) return;

    setActiveImageIndex(0);
    setIsPlaying(true);
    setIsHovering(false);
    setSelectedAlbum(album);
  };

  const closeAlbum = () => {
    setSelectedAlbum(null);
    setActiveImageIndex(0);
    setIsPlaying(false);
    setIsHovering(false);
  };

  const showPreviousImage = () => {
    if (!selectedAlbum) return;

    setActiveImageIndex(
      (prev) =>
        (prev - 1 + selectedAlbum.images.length) % selectedAlbum.images.length,
    );
  };

  const showNextImage = () => {
    if (!selectedAlbum) return;

    setActiveImageIndex((prev) => (prev + 1) % selectedAlbum.images.length);
  };

  const handleGroupChange = (value: GalleryGroup | "") => {
    setGroup(value);
    setPage(1);
  };

  return (
    <QueryStateHandler
      isLoading={isLoading}
      isPending={isPending}
      isError={isError}
      error={error}
      loadingMessage="Loading gallery albums..."
    >
      <>
        <PublicPageHeader
          title="PHOTO GALLERY"
          slogan=" LIFE AT OUR INSTITUTION"
          counter={albums?.length ?? 0}
          icon={<Image size={32} />}
          breadcrumbs={[
            { label: "HOME", href: "/" },
            { label: "PHOTO GALLERY" },
          ]}
          description="Explore memorable moments, events, activities, and achievements
              from our institution."
          actions={
            <div>
              <Button size="xs" variant="teal" href="/">
                <Home size={18} /> Go Home
              </Button>
            </div>
          }
        />
        <section className="mx-auto min-h-screen max-w-7xl px-5 py-12 md:px-8">
          {/* Category filter */}
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => handleGroupChange("")}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                group === ""
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              All Albums
            </button>

            {Object.values(GALLERY_GROUP).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => handleGroupChange(item)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                  group === item
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {item.replaceAll("_", " ")}
              </button>
            ))}
          </div>

          {/* Album grid */}
          {albums.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {albums.map((album: IGallery) => (
                <button
                  key={album._id}
                  type="button"
                  onClick={() => openAlbum(album)}
                  disabled={!album.images.length}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg disabled:cursor-not-allowed"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-gray-100 border">
                    {album.images[0]?.url && (
                      <img
                        src={album.images[0].url}
                        alt={album.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105 cursor-pointer"
                      />
                    )}

                    <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
                      {album.images.length} Photos
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
                      {album.group.replaceAll("_", " ")}
                    </p>

                    <h2 className="text-lg font-semibold text-gray-900">
                      {album.title}
                    </h2>

                    {album.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                        {album.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center">
              <h2 className="text-lg font-semibold text-gray-800">
                No albums found
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                No published albums are available in this category.
              </p>
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}

          {pagination && (
            <p className="mt-4 text-center text-sm text-gray-500">
              Showing {albums.length} of {pagination.total} albums
            </p>
          )}
        </section>

        {/* Cinematic Gallery Slideshow */}

        {/* Elegant Light Gallery Slideshow */}
        {selectedAlbum && activeImage && (
          <div
            className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/95 p-3 backdrop-blur-sm md:p-6"
            role="presentation"
            onClick={closeAlbum}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedAlbum.title} slideshow`}
              className="relative flex h-full max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 md:px-7">
                <div className="min-w-0">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    {selectedAlbum.group.replaceAll("_", " ")}
                  </p>

                  <h2 className="truncate text-lg font-bold text-gray-900 md:text-2xl">
                    {selectedAlbum.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeAlbum}
                  aria-label="Close slideshow"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-600 transition hover:bg-gray-200 hover:text-gray-900"
                >
                  &times;
                </button>
              </div>

              {/* Main Image Area */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-gray-50 p-3 md:p-6">
                <img
                  key={activeImage.url}
                  src={activeImage.url}
                  alt={activeImage.name}
                  className="max-h-full max-w-full rounded-lg object-contain shadow-lg animate-gallery-fade"
                />

                {/* Previous */}
                {selectedAlbum.images.length > 1 && (
                  <button
                    type="button"
                    onClick={showPreviousImage}
                    aria-label="Previous image"
                    className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-3xl text-gray-700 shadow-md transition hover:bg-white hover:text-primary md:left-6 md:h-12 md:w-12 cursor-pointer"
                  >
                    &#8249;
                  </button>
                )}

                {/* Next */}
                {selectedAlbum.images.length > 1 && (
                  <button
                    type="button"
                    onClick={showNextImage}
                    aria-label="Next image"
                    className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-3xl text-gray-700 shadow-md transition hover:bg-white hover:text-primary md:right-6 md:h-12 md:w-12 cursor-pointer"
                  >
                    &#8250;
                  </button>
                )}
              </div>

              {/* Footer and Controls */}
              <div className="border-t border-gray-200 bg-white px-4 py-4 md:px-7">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {activeImage.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Photo {activeImageIndex + 1} of{" "}
                      {selectedAlbum.images.length}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="rounded-full bg-gray-100 px-3 py-2 text-sm font-semibold tabular-nums text-gray-700">
                      {String(activeImageIndex + 1).padStart(2, "0")} /{" "}
                      {String(selectedAlbum.images.length).padStart(2, "0")}
                    </span>

                    <button
                      type="button"
                      onClick={() => setIsPlaying((prev) => !prev)}
                      className="flex min-w-28 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <span>Ⅱ</span> Pause
                        </>
                      ) : (
                        <>
                          <span>▶</span> Play
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Thumbnail Navigation */}
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {selectedAlbum.images.map((image, index) => (
                    <button
                      key={image.publicId}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`Show image ${index + 1}`}
                      aria-current={
                        activeImageIndex === index ? "true" : undefined
                      }
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 md:h-20 md:w-28 ${
                        activeImageIndex === index
                          ? "border-primary opacity-100 shadow-md"
                          : "border-transparent opacity-60 hover:border-gray-300 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={image.name}
                        loading="lazy"
                        className="h-full w-full object-cover cursor-pointer"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    </QueryStateHandler>
  );
};

export default Gallery;
