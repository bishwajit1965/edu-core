interface AdmissionIntroProps {
  title: string;
  academicSession: string;
  introduction: string;
  publishedAt?: string;
}

const AdmissionIntro = ({
  title,
  academicSession,
  introduction,
  publishedAt,
}: AdmissionIntroProps) => {
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
          Academic Session: {academicSession}
        </span>

        {formattedDate && (
          <span className="text-sm text-gray-500">
            Published: {formattedDate}
          </span>
        )}
      </div>

      <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
        {title}
      </h1>

      {introduction && (
        <p className="mt-5 max-w-4xl text-base leading-8 text-gray-600">
          {introduction}
        </p>
      )}
    </section>
  );
};

export default AdmissionIntro;
