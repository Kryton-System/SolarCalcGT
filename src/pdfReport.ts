/**
 * SolarCalcGT - PDF Report Generator
 * Uses jsPDF to generate a downloadable solar system report
 * Report includes: input summary, system recommendation, cost breakdown, ROI
 */

import jsPDF from 'jspdf';
import { SystemPlan, ROIResult } from './types';

/**
 * Generate and download a PDF report for the selected solar plan
 */
export function generatePDFReport(
  plan: SystemPlan,
  totalLoad: number,
  runningLoad: number,
  dailyEnergy: number,
  loadSheddingHours: number,
  roi: ROIResult | null,
  contactInfo?: { email: string; phone: string }
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPos = 20;

  // ── Branding Colors ──
  const primaryColor = [245, 158, 11]; // Amber-500
  const secondaryColor = [234, 88, 12]; // Orange-600
  const grayColor = [107, 114, 128]; // Gray-500

  // ── Helper: Add a styled header ──
  const addHeader = (text: string) => {
    doc.setFillColor(254, 252, 232); // amber-50
    doc.rect(15, yPos - 6, pageWidth - 30, 10, 'F');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(text, 20, yPos);
    
    yPos += 10;
    doc.setTextColor(0, 0, 0); // Reset
  };

  // ── Helper: Add label-value pair ──
  const addRow = (label: string, value: string, isBold: boolean = false) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);
    doc.text(label, 20, yPos);
    
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(value, pageWidth - 20, yPos, { align: 'right' });
    
    yPos += 7;
  };

  // ────────────────────────────────────────
  // 1. REPORT HEADER & LOGO
  // ────────────────────────────────────────
  // Blue/Amber gradient-like header bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('SolarCalcGT', 20, 25);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(254, 243, 199); // amber-100
  doc.text('Smart Solar Advisory for Bangladesh', 20, 32);

  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Report Date: ${new Date().toLocaleDateString('en-GB')}`, pageWidth - 20, 25, { align: 'right' });
  
  yPos = 55;

  // ────────────────────────────────────────
  // 2. CUSTOMER & SYSTEM OVERVIEW
  // ────────────────────────────────────────
  if (contactInfo && (contactInfo.email || contactInfo.phone)) {
    addHeader('CUSTOMER INFORMATION');
    if (contactInfo.email) addRow('Email Address:', contactInfo.email);
    if (contactInfo.phone) addRow('Phone Number:', contactInfo.phone);
    yPos += 5;
  }

  addHeader('SYSTEM REQUIREMENTS OVERVIEW');
  addRow('Total Load (with surge):', `${totalLoad.toLocaleString()} W`, true);
  addRow('Running Load:', `${runningLoad.toLocaleString()} W`);
  addRow('Daily Energy Consumption:', `${dailyEnergy.toLocaleString()} Wh (${(dailyEnergy / 1000).toFixed(1)} kWh)`);
  addRow('Load Shedding Protection:', `${loadSheddingHours} hours/day`);
  yPos += 5;

  // ────────────────────────────────────────
  // 3. RECOMMENDED SOLUTION
  // ────────────────────────────────────────
  addHeader(`RECOMMENDED SOLUTION: ${plan.nameEn.toUpperCase()}`);
  addRow('Inverter Capacity:', plan.inverter.capacity, true);
  addRow('Inverter Brand/Model:', `${plan.inverter.brand} ${plan.inverter.model}`);
  addRow('Solar Panels:', `${plan.panelCount} x 550W (${plan.panel.brand})`);
  addRow('Battery System:', `${plan.batteryCount} x ${plan.battery.capacity} (${plan.battery.brand})`);
  addRow('System Voltage:', `${plan.voltage}V DC`);
  addRow('Estimated Backup Time:', `${plan.backupHours} hours`, true);
  yPos += 5;

  // ────────────────────────────────────────
  // 4. COST BREAKDOWN
  // ────────────────────────────────────────
  addHeader('FINANCIAL ESTIMATE (BDT)');
  const formatAmt = (n: number) => 'TK ' + n.toLocaleString('en-IN');

  addRow('Solar Panels Cost:', formatAmt(plan.panelCost));
  addRow('Inverter System Cost:', formatAmt(plan.inverterCost));
  addRow('Battery Bank Cost:', formatAmt(plan.batteryCost));
  addRow('Installation, Wiring & Structures:', formatAmt(plan.installationCost));
  
  yPos -= 2;
  doc.setDrawColor(229, 231, 235);
  doc.line( pageWidth / 2, yPos, pageWidth - 20, yPos);
  yPos += 7;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text('TOTAL ESTIMATED INVESTMENT:', 20, yPos);
  doc.text(formatAmt(plan.totalCost), pageWidth - 20, yPos, { align: 'right' });
  yPos += 15;

  // ────────────────────────────────────────
  // 5. ROI & SAVINGS
  // ────────────────────────────────────────
  if (roi && roi.monthlySavings > 0) {
    if (yPos > pageHeight - 60) { doc.addPage(); yPos = 25; }
    
    addHeader('RETURN ON INVESTMENT (ROI)');
    addRow('Estimated Monthly Savings:', formatAmt(roi.monthlySavings), true);
    addRow('Payback Period:', `${roi.paybackYears} years`, true);
    addRow('10-Year Net Savings:', formatAmt(roi.tenYearSavings), true);
    
    yPos += 5;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    doc.text('* Based on average Bangladesh electricity rate of TK 8.50/unit.', 20, yPos);
    yPos += 10;
  }

  // ────────────────────────────────────────
  // FOOTER & CREDITS
  // ────────────────────────────────────────
  const addFooterOnAllPages = () => {
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Gray line
      doc.setDrawColor(229, 231, 235);
      doc.line(15, pageHeight - 25, pageWidth - 15, pageHeight - 25);
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      
      // Left: Policy info
      doc.text('Complies with SREDA guidelines & Net Metering Policy 2018', 20, pageHeight - 15);
      
      // Right: Page number
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - 20, pageHeight - 15, { align: 'right' });
      
      // Center: Made by Kryton System
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('made by kryton system', pageWidth / 2, pageHeight - 10, { align: 'center' });
    }
  };

  addFooterOnAllPages();

  // Download the PDF
  doc.save(`SolarCalcGT-Report-${new Date().getTime()}.pdf`);
}

