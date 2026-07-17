import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generateInvoicePDF(invoice: any, clinicSettings?: any) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const clinicName = clinicSettings?.name || "Unnati'S Skin Clinic ERM";
  const clinicAddress = clinicSettings?.address || "Plot 104, Medical Center Hub, Bandra West, Mumbai 400050";
  const clinicPhone = clinicSettings?.phone || "+91 98200 12345 / +91 22 2640 8899";
  const clinicEmail = clinicSettings?.email || "care@unnatisskinclinic.com";
  const clinicGst = clinicSettings?.gstNumber || "27AAACU1234F1Z8";

  // Header Box
  doc.setFillColor(13, 148, 136); // Teal 600
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(clinicName.toUpperCase(), 14, 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(clinicAddress, 14, 23);
  doc.text(`Phone: ${clinicPhone} | Email: ${clinicEmail} | GSTIN: ${clinicGst}`, 14, 29);

  // Invoice Title Box right aligned in header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text("OPD TAX INVOICE", 150, 16);
  doc.setFontSize(10);
  doc.text(`No: ${invoice?.invoiceNumber || 'INV-DRAFT'}`, 150, 24);
  doc.text(`Date: ${invoice?.invoiceDate || new Date().toISOString().split('T')[0]}`, 150, 30);

  // Doctor & Patient Grid
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text("CONSULTING SPECIALIST:", 14, 46);
  doc.text("PATIENT INFORMATION:", 110, 46);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Doctor: ${invoice?.doctor?.name || 'Dr. Unnati Sharma'}`, 14, 52);
  doc.text(`Dept: ${invoice?.department || invoice?.doctor?.department || 'Dermatology & Aesthetics'}`, 14, 57);
  doc.text(`Reg No: ${invoice?.doctor?.registrationNo || 'MHC-2012-48291'}`, 14, 62);
  doc.text(`Consultation: ${invoice?.consultationType || 'General Consultation'}`, 14, 67);

  doc.text(`Patient ID: ${invoice?.patient?.patientId || 'PAT-NEW'}`, 110, 52);
  doc.text(`Name: ${invoice?.patient?.name || 'N/A'} (${invoice?.patient?.age || '-'}Y/${invoice?.patient?.gender?.charAt(0) || '-'})`, 110, 57);
  doc.text(`Mobile: ${invoice?.patient?.mobile || 'N/A'}`, 110, 62);
  if (invoice?.patient?.bmi) {
    doc.text(`Vitals BMI: ${invoice.patient.bmi} kg/m²`, 110, 67);
  }

  let currentY = 74;

  // Clinical Summary box if present
  if (invoice?.chiefComplaint || invoice?.diagnosis) {
    doc.setFillColor(241, 245, 249); // Slate 100
    doc.rect(14, currentY, 182, 16, 'F');
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text("CLINICAL DIAGNOSIS & COMPLAINT:", 17, currentY + 5);
    doc.setFont('helvetica', 'normal');
    doc.text(`Chief Complaint: ${invoice?.chiefComplaint || 'None recorded'}`, 17, currentY + 10);
    doc.text(`Diagnosis: ${invoice?.diagnosis || 'General Dermatological Assessment'}`, 110, currentY + 10);
    currentY += 21;
  } else {
    currentY += 5;
  }

  // Services Table
  const tableData = (invoice?.items || []).map((item: any, idx: number) => [
    idx + 1,
    item.serviceName || 'Procedure / Consultation',
    item.quantity || 1,
    `INR ${parseFloat(item.unitPrice || 0).toLocaleString()}`,
    item.discount ? `INR ${item.discount}` : '0',
    `${item.gst || 0}%`,
    `INR ${parseFloat(item.total || 0).toLocaleString()}`
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'Service Description / Procedure', 'Qty', 'Unit Price', 'Discount', 'GST', 'Total Amount']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 9, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 26, halign: 'right' },
      4: { cellWidth: 22, halign: 'right' },
      5: { cellWidth: 18, halign: 'center' },
      6: { cellWidth: 30, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // Medicines Prescription Table if present
  if (invoice?.medicines && invoice.medicines.length > 0) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text("PRESCRIBED DERMATOLOGY MEDICATION & ADVICE:", 14, currentY);
    
    const medData = invoice.medicines.map((med: any, idx: number) => [
      idx + 1,
      med.medicineName,
      med.dosage || '-',
      med.frequency || '-',
      med.duration || '-'
    ]);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['#', 'Medicine Name & Strength', 'Dosage Instructions', 'Frequency', 'Duration']],
      body: medData,
      theme: 'striped',
      headStyles: { fillColor: [20, 184, 166], textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
      margin: { left: 14, right: 14 },
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // Payment Summary Panel
  const rightColX = 135;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text("Subtotal:", rightColX, currentY);
  const subtotalVal = (invoice?.consultationCharges || 0) + (invoice?.procedureCharges || 0) + (invoice?.medicineCharges || 0);
  doc.text(`INR ${subtotalVal.toLocaleString()}`, 196, currentY, { align: 'right' });

  currentY += 5;
  doc.text("Total Discount:", rightColX, currentY);
  doc.text(`- INR ${(invoice?.totalDiscount || 0).toLocaleString()}`, 196, currentY, { align: 'right' });

  currentY += 5;
  doc.text("Total GST (18% / Exempt):", rightColX, currentY);
  doc.text(`INR ${(invoice?.totalGst || 0).toLocaleString()}`, 196, currentY, { align: 'right' });

  currentY += 6;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text("GRAND TOTAL:", rightColX, currentY);
  doc.text(`INR ${(invoice?.grandTotal || 0).toLocaleString()}`, 196, currentY, { align: 'right' });

  currentY += 6;
  doc.setFontSize(9.5);
  doc.setTextColor(22, 163, 74); // Emerald 600
  doc.text("Amount Paid:", rightColX, currentY);
  doc.text(`INR ${(invoice?.paidAmount || 0).toLocaleString()}`, 196, currentY, { align: 'right' });

  currentY += 5;
  doc.setTextColor(225, 29, 72); // Rose 600
  doc.text("Due Balance:", rightColX, currentY);
  doc.text(`INR ${(invoice?.dueAmount || 0).toLocaleString()}`, 196, currentY, { align: 'right' });

  // Digital Signature & Terms
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text("Note: Follow-up consultation is complimentary within 7 days from the invoice date.", 14, currentY - 5);
  if (invoice?.followUpDate) {
    doc.text(`Recommended Follow-up Date: ${invoice.followUpDate}`, 14, currentY);
  }

  const sigY = currentY + 22;
  doc.setFont('helvetica', 'normal');
  doc.text("___________________________________", 135, sigY);
  doc.text("Doctor's Digital Signature / Clinic Seal", 135, sigY + 5);

  // Footer
  doc.setFillColor(241, 245, 249);
  doc.rect(0, 282, 210, 15, 'F');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated by ${clinicName} AI Platform | Invoice Hash: ${invoice?.id || 'VERIFIED'}`, 105, 290, { align: 'center' });

  // Return PDF data URI / save file
  return doc;
}
