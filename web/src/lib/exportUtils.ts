import * as xlsx from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportOptions {
  title: string;
  filename: string;
  columns: string[];
  data: any[][];
}

export const exportToExcel = (options: ExportOptions) => {
  const { title, filename, columns, data } = options;
  
  // Format for Excel
  const worksheetData = [
    [`RR_Youth - Ramanapalli`],
    [`Ganesh Chaturthi 2026`],
    [title],
    [`Generated: ${new Date().toLocaleString()}`],
    [],
    columns,
    ...data
  ];

  const ws = xlsx.utils.aoa_to_sheet(worksheetData);
  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, ws, "Sheet1");
  xlsx.writeFile(wb, `${filename}.xlsx`);
};

export const exportToPDF = (options: ExportOptions) => {
  const { title, filename, columns, data } = options;
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(16);
  doc.text('RR_Youth - Ramanapalli', 14, 15);
  doc.setFontSize(12);
  doc.text('Ganesh Chaturthi 2026', 14, 22);
  doc.text(title, 14, 29);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
  
  autoTable(doc, {
    head: [columns],
    body: data,
    startY: 40,
    theme: 'grid',
    styles: { fontSize: 9 },
    headStyles: { fillColor: [249, 115, 22] } // Sacred Orange
  });
  
  doc.save(`${filename}.pdf`);
};
