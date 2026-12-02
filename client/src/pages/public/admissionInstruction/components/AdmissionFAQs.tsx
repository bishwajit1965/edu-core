import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface AdmissionFAQ {
  _id: string;
  question: string;
  answer: string;
  order: number;
  isVisible: boolean;
}

interface AdmissionFAQsProps {
  faqs: AdmissionFAQ[];
}

const AdmissionFAQs = ({ faqs }: AdmissionFAQsProps) => {
  const [activeFAQ, setActiveFAQ] = useState<string | null>(null);

  const visibleFAQs = [...faqs]
    .filter((faq) => faq.isVisible)
    .sort((a, b) => a.order - b.order);

  if (!visibleFAQs.length) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">
        Frequently Asked Questions
      </h2>

      <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
        {visibleFAQs.map((faq) => {
          const isOpen = activeFAQ === faq._id;

          return (
            <div key={faq._id} className="px-5">
              <button
                type="button"
                onClick={() => setActiveFAQ(isOpen ? null : faq._id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="font-semibold text-gray-800">
                  {faq.question}
                </span>

                <ChevronDown
                  size={20}
                  className={`shrink-0 text-gray-500 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="pb-5 text-sm leading-7 text-gray-600">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AdmissionFAQs;
