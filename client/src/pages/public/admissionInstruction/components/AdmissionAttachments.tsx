import {
  Download,
  FileImage,
  FileText,
  FileVideo,
  Paperclip,
} from "lucide-react";

interface AdmissionAttachment {
  name: string;
  url: string;
  publicId: string;
  resourceType: "image" | "raw" | "video";
  format?: string;
  size?: number;
}

interface AdmissionAttachmentsProps {
  attachments?: AdmissionAttachment[];
}

const formatFileSize = (size?: number) => {
  if (!size || size <= 0) return "";

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const AdmissionAttachments = ({
  attachments = [],
}: AdmissionAttachmentsProps) => {
  if (!attachments.length) return null;

  const getFileIcon = (attachment: AdmissionAttachment) => {
    if (attachment.resourceType === "image") return FileImage;
    if (attachment.resourceType === "video") return FileVideo;
    if (attachment.format?.toLowerCase() === "pdf") return FileText;

    return Paperclip;
  };

  return (
    <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-4">
      <div className="flex items-center gap-3">
        <Paperclip className="text-primary" size={22} />
        <h2 className="text-xl font-bold text-gray-900">
          Admission Attachments
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {attachments.map((attachment, index) => {
          const FileIcon = getFileIcon(attachment);
          const fileSize = formatFileSize(attachment.size);

          return (
            <div
              key={attachment.publicId || `${attachment.name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-primary/40 hover:bg-gray-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="shrink-0 rounded-lg bg-primary/10 p-3 text-primary">
                  <FileIcon size={22} />
                </div>

                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-800">
                    {attachment.name}
                  </p>

                  <p className="text-xs uppercase text-gray-500">
                    {[attachment.format, fileSize]
                      .filter(Boolean)
                      .join(" • ") || attachment.resourceType}
                  </p>
                </div>
              </div>

              <a
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${attachment.name}`}
                title={`Open ${attachment.name}`}
                className="shrink-0 rounded-lg bg-primary/10 p-2.5 text-primary transition hover:bg-primary hover:text-white"
              >
                <Download size={18} />
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AdmissionAttachments;
