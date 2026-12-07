import { useEffect, useState } from "react";
import QRCode from "qrcode";
import "./TestimonialTemplate.css";

interface TestimonialTemplateProps {
  testimonial: {
    serialNumber: string;
    testimonialContent: string;
    studentSnapshot: {
      name: string;
      fatherName: string;
      motherName: string;
      studentId: string;
      roll: string;
      registrationNumber: string;
      className: string;
      group?: string;
      academicSession: string;
      examination: string;
      result: string;
      leavingDate?: string;
    };
    subjects: {
      subjectCode: string;
      subjectName: string;
    }[];
  };
  institution: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    website?: string;
    logo?: string;
  };
  principalName: string;
  verificationUrl: string;
}

const TestimonialTemplate = ({
  testimonial,
  institution,
  principalName,
  verificationUrl,
}: TestimonialTemplateProps) => {
  const [qrCode, setQrCode] = useState("");

  const student = testimonial.studentSnapshot;

  useEffect(() => {
    QRCode.toDataURL(verificationUrl, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: "H",
    }).then(setQrCode);
  }, [verificationUrl]);

  return (
    <div className="testimonial-page">
      <div className="testimonial-border">
        <header className="testimonial-header">
          <div className="institution-logo">
            {institution.logo && (
              <img src={institution.logo} alt="Institution logo" />
            )}
          </div>

          <div className="institution-heading">
            <h1>{institution.name}</h1>
            <p>{institution.address}</p>
            <p>
              {institution.phone} {institution.email}
            </p>
          </div>

          <div className="verification-qr">
            {qrCode && <img src={qrCode} alt="Verification QR code" />}
            <span>SCAN TO VERIFY</span>
          </div>
        </header>

        <div className="testimonial-divider" />

        <div className="testimonial-title">
          <h2>TESTIMONIAL</h2>
          <p>To Whom It May Concern</p>
          <span>Serial No: {testimonial.serialNumber}</span>
        </div>

        <section className="student-information">
          <div>
            <span>Student Name</span>
            <strong>{student.name}</strong>
          </div>
          <div>
            <span>Father's Name</span>
            <strong>{student.fatherName}</strong>
          </div>
          <div>
            <span>Mother's Name</span>
            <strong>{student.motherName}</strong>
          </div>
          <div>
            <span>Student ID</span>
            <strong>{student.studentId}</strong>
          </div>
          <div>
            <span>Class / Group</span>
            <strong>
              {student.className} / {student.group || "N/A"}
            </strong>
          </div>
          <div>
            <span>Academic Session</span>
            <strong>{student.academicSession}</strong>
          </div>
          <div>
            <span>Roll Number</span>
            <strong>{student.roll}</strong>
          </div>
          <div>
            <span>Registration Number</span>
            <strong>{student.registrationNumber}</strong>
          </div>
          <div>
            <span>Examination / Result</span>
            <strong>
              {student.examination} / {student.result}
            </strong>
          </div>
        </section>

        <section className="testimonial-body">
          {testimonial.testimonialContent}
        </section>

        <section className="testimonial-bottom">
          <div className="subjects-section">
            <h3>SUBJECTS STUDIED</h3>

            <table>
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Subject Name</th>
                </tr>
              </thead>
              <tbody>
                {testimonial.subjects.map((subject) => (
                  <tr key={subject.subjectCode}>
                    <td>{subject.subjectCode}</td>
                    <td>{subject.subjectName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="principal-section">
            <div className="institution-seal">Institution Seal</div>

            <div className="principal-signature">
              <strong>{principalName}</strong>
              <span>Principal</span>
            </div>
          </div>
        </section>

        <footer className="testimonial-footer">
          <span>{institution.name}</span>
          <span>{institution.website}</span>
          <span>Official Institutional Document</span>
        </footer>
      </div>

      <button
        className="testimonial-print-button"
        onClick={() => window.print()}
      >
        Print / Save as PDF
      </button>
    </div>
  );
};

export default TestimonialTemplate;
