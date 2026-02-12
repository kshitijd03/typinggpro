import { useState, useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { saveAs } from "file-saver";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const CertificateGenerator = ({ isOpen, onClose, loginId, instituteName }) => {
  const [step, setStep] = useState("verify"); // verify, generate
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [studentName, setStudentName] = useState("");
  const [certificateDate, setCertificateDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const certificateRef = useRef(null);

  // Load fonts dynamically
  useEffect(() => {
    const loadFonts = async () => {
      try {
        // Create style element for fonts
        const style = document.createElement('style');
        style.textContent = `
          @font-face {
            font-family: 'GreatVibes';
            src: url('${process.env.PUBLIC_URL}/GreatVibes-Regular.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }
          @font-face {
            font-family: 'GothamBold';
            src: url('${process.env.PUBLIC_URL}/GothamBold.otf') format('opentype');
            font-weight: bold;
            font-style: normal;
          }
          @font-face {
            font-family: 'GothamMedium';
            src: url('${process.env.PUBLIC_URL}/GothamMedium.otf') format('opentype');
            font-weight: 500;
            font-style: normal;
          }
        `;
        document.head.appendChild(style);

        // Wait for fonts to load
        await document.fonts.ready;
        setFontsLoaded(true);
      } catch (err) {
        console.log("Font loading:", err);
        setFontsLoaded(true); // Continue anyway
      }
    };
    loadFonts();
  }, []);

  const handleVerify = () => {
    // Password is the login ID (e.g., "900726")
    if (verifyPassword === loginId) {
      setVerifyError("");
      setStep("generate");
    } else {
      setVerifyError("Incorrect verification password. Please enter your Login ID.");
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const generateCertificate = async (format) => {
    if (!studentName.trim()) {
      alert("Please enter the student name");
      return;
    }

    setIsGenerating(true);

    try {
      const element = certificateRef.current;
      
      // Wait for fonts to be applied
      await new Promise(resolve => setTimeout(resolve, 800));

      const canvas = await html2canvas(element, {
        scale: 5, // High resolution
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      if (format === "png") {
        canvas.toBlob((blob) => {
          saveAs(blob, `certificate_${studentName.replace(/\s+/g, "_")}.png`);
        }, "image/png");
      } else if (format === "jpg") {
        canvas.toBlob((blob) => {
          saveAs(blob, `certificate_${studentName.replace(/\s+/g, "_")}.jpg`);
        }, "image/jpeg", 0.95);
      } else if (format === "pdf") {
        const imgData = canvas.toDataURL("image/png", 0.95);
        const pdf = new jsPDF({
          orientation: "landscape",
          unit: "px",
          format: [canvas.width, canvas.height],
        });
        pdf.addImage(imgData, "JPEG", 0, 0, canvas.width, canvas.height);
        pdf.save(`certificate_${studentName.replace(/\s+/g, "_")}.pdf`);
      }
    } catch (err) {
      console.error("Error generating certificate:", err);
      alert("Error generating certificate. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    setStep("verify");
    setVerifyPassword("");
    setVerifyError("");
    setStudentName("");
    setCertificateDate(new Date().toISOString().split("T")[0]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={step === "generate" ? "max-w-6xl max-h-[90vh] overflow-y-auto" : "max-w-md"}>
        <DialogHeader>
          <DialogTitle className="text-xl text-blue-600">
            {step === "verify" ? "Verify Access" : "Generate Certificate"}
          </DialogTitle>
          <DialogDescription>
            {step === "verify"
              ? "Enter your username to access certificate generation"
              : "Create a professional typing proficiency certificate"}
          </DialogDescription>
        </DialogHeader>

        {step === "verify" ? (
          <div className="space-y-4 mt-4">
            <div>
              <Label>Verification Password</Label>
              <Input
                data-testid="cert-verify-password"
                type="password"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                placeholder="Enter your Login ID"
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
              />
              {verifyError && (
                <p className="text-red-500 text-sm mt-1">{verifyError}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Tip: Don't enter the login password!
              </p>
            </div>
            <Button
              data-testid="cert-verify-btn"
              onClick={handleVerify}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Verify & Continue
            </Button>
          </div>
        ) : (
          <div className="space-y-4 mt-4">
            {/* Form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Student Name</Label>
                <Input
                  data-testid="cert-student-name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student name"
                />
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  data-testid="cert-date"
                  type="date"
                  value={certificateDate}
                  onChange={(e) => setCertificateDate(e.target.value)}
                />
              </div>
            </div>

            {/* Certificate Preview */}
            <div className="border rounded-lg overflow-hidden bg-gray-100 p-4 overflow-x-auto">
              <div
                ref={certificateRef}
                style={{
                  width: "1000px",
                  height: "707px",
                  position: "relative",
                  backgroundImage: "url(/certificate-template.jpg)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  fontFamily: "Arial, sans-serif",
                }}
              >
                {/* Student Name - Great Vibes font */}
                <div
                  style={{
                    position: "absolute",
                    top: "275px",
                    left: "330px",
                    right: "50px",
                    textAlign: "center",
                    fontFamily: '"GreatVibes", cursive',
                    fontSize: "52px",
                    color: "#646c75",
                    whiteSpace: "nowrap",
                  }}
                >
                  {studentName || "Student Name"}
                </div>

                {/* Institute Name - Gotham Bold font */}
                <div
                  style={{
                    position: "absolute",
                    top: "360px",
                    left: "350px",
                    right: "50px",
                    textAlign: "center",
                    fontFamily: '"GothamBold", Arial, sans-serif',
                    fontSize: "46px",
                    color: "#646c75",
                    fontWeight: "bold",
                  }}
                >
                  {instituteName || "Institute Name"}
                </div>

                {/* Date - Gotham Medium font */}
                <div
                  style={{
                    position: "absolute",
                    top: "540px",
                    left: "470px",
                    fontFamily: '"GothamMedium", Arial, sans-serif',
                    fontSize: "18px",
                    color: "#646c75",
                    fontWeight: "500",
                  }}
                >
                  {formatDate(certificateDate)}
                </div>
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex gap-3 justify-center">
              <Button
                data-testid="download-pdf"
                onClick={() => generateCertificate("pdf")}
                disabled={isGenerating || !fontsLoaded}
                className="bg-red-600 hover:bg-red-700"
              >
                {isGenerating ? "Generating..." : "Download PDF"}
              </Button>
              <Button
                data-testid="download-jpg"
                onClick={() => generateCertificate("jpg")}
                disabled={isGenerating || !fontsLoaded}
                className="bg-green-600 hover:bg-green-700"
              >
                {isGenerating ? "Generating..." : "Download JPG"}
              </Button>
              <Button
                data-testid="download-png"
                onClick={() => generateCertificate("png")}
                disabled={isGenerating || !fontsLoaded}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isGenerating ? "Generating..." : "Download PNG"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CertificateGenerator;
