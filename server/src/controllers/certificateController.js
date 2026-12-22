import PDFDocument from "pdfkit";
import prisma from "../config/prisma.js";

export const downloadCertificate = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const certificate = await prisma.certificate.findUnique({
      where: { attemptId },
      include: { user: true, quiz: true, attempt: { include: { result: true } } }
    });
    if (!certificate) return res.status(404).json({ success: false, message: "Certificate not found. A passing result is required." });
    if (req.user.role !== "ADMIN" && certificate.userId !== req.user.id) return res.status(403).json({ success: false, message: "Access denied" });
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 48 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="certificate-${certificate.certificateNo}.pdf"`);
    doc.pipe(res);
    const width = doc.page.width, height = doc.page.height;
    doc.rect(24, 24, width-48, height-48).lineWidth(3).stroke("#4338ca");
    doc.rect(34, 34, width-68, height-68).lineWidth(1).stroke("#a5b4fc");
    doc.moveDown(2).font("Helvetica-Bold").fontSize(18).fillColor("#4338ca").text("QUIZHUB", { align: "center" });
    doc.moveDown(1.2).fontSize(34).fillColor("#111827").text("Certificate of Achievement", { align: "center" });
    doc.moveDown(0.8).font("Helvetica").fontSize(16).fillColor("#475569").text("This certificate is proudly presented to", { align: "center" });
    doc.moveDown(0.5).font("Helvetica-Bold").fontSize(30).fillColor("#1e1b4b").text(certificate.user.name, { align: "center" });
    doc.moveDown(0.5).font("Helvetica").fontSize(16).fillColor("#475569").text("for successfully passing the assessment", { align: "center" });
    doc.moveDown(0.4).font("Helvetica-Bold").fontSize(23).fillColor("#4338ca").text(certificate.quiz.title, { align: "center" });
    doc.moveDown(0.8).font("Helvetica").fontSize(14).fillColor("#334155").text(`Score: ${Number(certificate.attempt.result?.percentage || 0).toFixed(2)}%`, { align: "center" });
    doc.moveDown(1.5).fontSize(11).fillColor("#64748b").text(`Certificate No: ${certificate.certificateNo}`, { align: "center" });
    doc.text(`Issued: ${certificate.issuedAt.toLocaleDateString("en-IN")}`, { align: "center" });
    doc.end();
  } catch (error) {
    console.error("Certificate generation failed:", error);
    if (!res.headersSent) res.status(500).json({ success: false, message: "Unable to generate certificate" });
    else res.end();
  }
};
