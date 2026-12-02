import AdmissionSectionCard from "./AdmissionSectionCard";

interface AdmissionAttachment {
  url: string;
  publicId?: string;
  originalName?: string;
  fileName?: string;
  resourceType?: string;
  format?: string;
}

interface AdmissionSection {
  _id: string;
  title: string;
  content: string;
  attachments?: AdmissionAttachment[];
  order: number;
  isVisible: boolean;
}

interface AdmissionSectionsProps {
  sections: AdmissionSection[];
}

const AdmissionSections = ({ sections }: AdmissionSectionsProps) => {
  const visibleSections = [...sections]
    .filter((section) => section.isVisible)
    .sort((a, b) => a.order - b.order);

  if (!visibleSections.length) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">
        Admission Instructions
      </h2>

      <div className="space-y-5">
        {visibleSections.map((section, index) => (
          <AdmissionSectionCard
            key={section._id}
            index={index}
            title={section.title}
            content={section.content}
            attachments={section.attachments}
          />
        ))}
      </div>
    </section>
  );
};

export default AdmissionSections;
