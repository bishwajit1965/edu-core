import { Download, FileText, Paperclip } from "lucide-react";

interface AdmissionAttachment {
  url: string;
  publicId?: string;
  originalName?: string;
  fileName?: string;
  resourceType?: string;
  format?: string;
}

interface AdmissionSectionCardProps {
  title: string;
  content: string;
  attachments?: AdmissionAttachment[];
  index?: number;
}

const AdmissionSectionCard = ({
  title,
  content,
  attachments = [],
  index,
}: AdmissionSectionCardProps) => {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-4">
        {typeof index === "number" && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-semibold text-primary">
            {index + 1}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-gray-900 sm:text-xl">
            {title}
          </h3>

          {content && (
            <p className="mt-4 whitespace-pre-line text-base leading-8 text-gray-600">
              {content}
            </p>
          )}
        </div>
      </div>

      {attachments.length > 0 && (
        <div className="mt-6 border-t border-gray-100 pt-5">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Paperclip size={16} />
            Attachments
          </h4>

          <div className="space-y-2">
            {attachments.map((file, fileIndex) => (
              <a
                key={file.publicId || file.url || fileIndex}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3 transition hover:border-primary/40 hover:bg-primary/5"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <FileText size={18} className="shrink-0 text-primary" />

                  <span className="truncate text-sm font-medium text-gray-700 hover:link">
                    {file.originalName ||
                      file.fileName ||
                      `Attachment ${fileIndex + 1}`}
                  </span>
                </span>

                <Download size={17} className="shrink-0 text-gray-500" />
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

export default AdmissionSectionCard;
