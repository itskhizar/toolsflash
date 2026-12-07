export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  currencySymbol: string;
  issueDate: string;
  dueDate: string;
  fromName: string;
  fromDetails: string;
  toName: string;
  toDetails: string;
  items: InvoiceLineItem[];
  taxPercent: number;
  discountPercent: number;
  notes: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  grandTotal: number;
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxPercent: number,
  discountPercent: number
): InvoiceTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.rate),
    0
  );
  const discountAmount = (subtotal * Math.max(0, discountPercent)) / 100;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = (taxableAmount * Math.max(0, taxPercent)) / 100;
  const grandTotal = taxableAmount + taxAmount;
  return { subtotal, discountAmount, taxableAmount, taxAmount, grandTotal };
}

export async function buildInvoicePdfBytes(data: InvoiceData): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'letter', orientation: 'portrait' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const totals = calculateInvoiceTotals(data.items, data.taxPercent, data.discountPercent);
  const money = (v: number) => `${data.currencySymbol}${v.toFixed(2)}`;

  let y = 20;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(190, 18, 60);
  doc.text('INVOICE', margin, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text(`#${data.invoiceNumber || 'INV-001'}`, pageW - margin, y - 2, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(82, 82, 91);
  doc.text(`Issued: ${data.issueDate || '—'}   |   Due: ${data.dueDate || '—'}`, pageW - margin, y + 4, {
    align: 'right',
  });

  y += 14;

  // From / Bill To columns
  const colMid = pageW / 2 + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text('FROM', margin, y);
  doc.text('BILL TO', colMid, y);
  y += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text(data.fromName || 'Your Business', margin, y);
  doc.text(data.toName || 'Client Name', colMid, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(82, 82, 91);
  const fromLines = doc.splitTextToSize(data.fromDetails || '', pageW / 2 - margin - 6) as string[];
  const toLines = doc.splitTextToSize(data.toDetails || '', pageW / 2 - margin - 6) as string[];
  doc.text(fromLines, margin, y);
  doc.text(toLines, colMid, y);
  y += Math.max(fromLines.length, toLines.length, 1) * 4.5 + 8;

  // Table header
  doc.setFillColor(248, 247, 247);
  doc.rect(margin, y - 4, pageW - margin * 2, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(24, 24, 27);
  doc.text('DESCRIPTION', margin + 2, y + 1);
  doc.text('QTY', pageW - margin - 52, y + 1, { align: 'right' });
  doc.text('RATE', pageW - margin - 28, y + 1, { align: 'right' });
  doc.text('AMOUNT', pageW - margin - 2, y + 1, { align: 'right' });
  y += 9;

  // Line items
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const item of data.items) {
    const amount = Math.max(0, item.quantity) * Math.max(0, item.rate);
    const descLines = doc.splitTextToSize(item.description || 'Service item', pageW - margin * 2 - 66) as string[];
    doc.setTextColor(24, 24, 27);
    doc.text(descLines, margin + 2, y);
    doc.text(String(item.quantity), pageW - margin - 52, y, { align: 'right' });
    doc.text(money(item.rate), pageW - margin - 28, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(money(amount), pageW - margin - 2, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    y += Math.max(descLines.length * 4.8, 7);
    doc.setDrawColor(235, 235, 238);
    doc.line(margin, y - 2, pageW - margin, y - 2);
    y += 2;
  }

  // Totals block
  y += 4;
  const labelX = pageW - margin - 46;
  const valX = pageW - margin - 2;
  doc.setFontSize(9.5);
  doc.setTextColor(82, 82, 91);
  doc.text('Subtotal:', labelX, y, { align: 'right' });
  doc.setTextColor(24, 24, 27);
  doc.text(money(totals.subtotal), valX, y, { align: 'right' });
  y += 5.5;

  if (data.discountPercent > 0) {
    doc.setTextColor(82, 82, 91);
    doc.text(`Discount (${data.discountPercent}%):`, labelX, y, { align: 'right' });
    doc.setTextColor(15, 118, 110);
    doc.text(`-${money(totals.discountAmount)}`, valX, y, { align: 'right' });
    y += 5.5;
  }

  if (data.taxPercent > 0) {
    doc.setTextColor(82, 82, 91);
    doc.text(`Tax (${data.taxPercent}%):`, labelX, y, { align: 'right' });
    doc.setTextColor(24, 24, 27);
    doc.text(money(totals.taxAmount), valX, y, { align: 'right' });
    y += 5.5;
  }

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(190, 18, 60);
  doc.text('TOTAL DUE:', labelX, y, { align: 'right' });
  doc.text(money(totals.grandTotal), valX, y, { align: 'right' });
  y += 12;

  if (data.notes.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(113, 113, 122);
    doc.text('NOTES & PAYMENT TERMS', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(63, 63, 70);
    const noteLines = doc.splitTextToSize(data.notes.trim(), pageW - margin * 2) as string[];
    doc.text(noteLines, margin, y);
  }

  return new Uint8Array(doc.output('arraybuffer'));
}
