/**
 * SolarCalcGT - PDF Report Generator
 * Uses jsPDF to generate a downloadable solar system report
 * Report includes: input summary, system recommendation, cost breakdown, ROI
 */

import jsPDF from 'jspdf';
import { SystemPlan, ROIResult } from './types';

/**
 * Generate and download a PDF report for the selected solar plan
 * @param plan - The selected system plan
 * @param totalLoad - Total load in watts (with surge)
 * @param runningLoad - Running load in watts (without surge)
 * @param dailyEnergy - Daily energy consumption in Wh
 * @param loadSheddingHours - Load shedding hours per day
 * @param roi - ROI calculation results (optional)
 */
export function generatePDFReport(
  plan: SystemPlan,
  totalLoad: number,
  runningLoad: number,
  dailyEnergy: number,
  loadSheddingHours: number,
  roi: ROIResult | null
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  // ── Helper: Add centered text ──
  const addCentered = (text: string, fontSize: number, style: string) => {
    doc.setFontSize(fontSize);
    if (style === 'bold') {
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setFont('helvetica', 'normal');
    }
    const textWidth = doc.getTextWidth(text);
    doc.text(text, (pageWidth - textWidth) / 2, yPos);
    yPos += fontSize * 0.5;
  };

  // ── Helper: Add left-aligned text ──
  const addLeft = (text: string, fontSize: number, style: string = 'normal') => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', style as 'normal' | 'bold');
    doc.text(text, 20, yPos);
    yPos += fontSize * 0.5;
  };

  // ── Helper: Add a divider line ──
  const addDivider = () => {
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 8;
  };

  // ────────────────────────────────────────
  // REPORT HEADER
  // ────────────────────────────────────────
  addCentered('SolarCalcGT', 24, 'bold');
  addCentered('Solar System Estimation Report', 14, 'normal');
  yPos += 2;
  addCentered(`Date: ${new Date().toLocaleDateString('en-GB')}`, 10, 'normal');
  yPos += 5;
  addDivider();

  // ────────────────────────────────────────
  // SYSTEM OVERVIEW
  // ────────────────────────────────────────
  addLeft('SYSTEM OVERVIEW', 14, 'bold');
  yPos += 4;
  addLeft(`Total Load (with surge): ${totalLoad.toLocaleString()} W`, 11);
  addLeft(`Running Load: ${runningLoad.toLocaleString()} W`, 11);
  addLeft(`Daily Energy: ${dailyEnergy.toLocaleString()} Wh (${(dailyEnergy / 1000).toFixed(1)} kWh)`, 11);
  addLeft(`Load Shedding: ${loadSheddingHours} hours/day`, 11);
  yPos += 5;
  addDivider();

  // ────────────────────────────────────────
  // SELECTED PLAN
  // ────────────────────────────────────────
  addLeft(`SELECTED PLAN: ${plan.nameEn.toUpperCase()}`, 14, 'bold');
  yPos += 4;
  addLeft(`Inverter: ${plan.inverter.brand} ${plan.inverter.model} (${plan.inverter.capacity})`, 11);
  addLeft(`Solar Panels: ${plan.panelCount} x ${plan.panel.capacity} (${plan.panel.brand} ${plan.panel.model})`, 11);
  addLeft(`Battery: ${plan.batteryCount} x ${plan.battery.capacity} (${plan.battery.brand}) [${plan.voltage}V system]`, 11);
  addLeft(`Backup Time: ${plan.backupHours} hours`, 11);
  yPos += 5;
  addDivider();

  // ────────────────────────────────────────
  // COST BREAKDOWN
  // ────────────────────────────────────────
  addLeft('COST BREAKDOWN (BDT)', 14, 'bold');
  yPos += 4;

  const formatAmt = (n: number) => 'BDT ' + n.toLocaleString('en-IN');

  addLeft(`Solar Panels (${plan.panelCount} x ${plan.panel.brand}):`, 11);
  doc.setFontSize(11);
  doc.text(formatAmt(plan.panelCost), pageWidth - 20, yPos - 5.5, { align: 'right' });

  addLeft(`Inverter (${plan.inverter.brand} ${plan.inverter.model}):`, 11);
  doc.text(formatAmt(plan.inverterCost), pageWidth - 20, yPos - 5.5, { align: 'right' });

  addLeft(`Battery System (${plan.batteryCount} x ${plan.battery.model}):`, 11);
  doc.text(formatAmt(plan.batteryCost), pageWidth - 20, yPos - 5.5, { align: 'right' });

  addLeft(`Installation & Wiring:`, 11);
  doc.text(formatAmt(plan.installationCost), pageWidth - 20, yPos - 5.5, { align: 'right' });

  yPos += 3;
  doc.setDrawColor(0, 0, 0);
  doc.line(20, yPos - 2, pageWidth - 20, yPos - 2);
  yPos += 2;

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('GRAND TOTAL:', 20, yPos);
  doc.text(formatAmt(plan.totalCost), pageWidth - 20, yPos, { align: 'right' });
  yPos += 10;

  addDivider();

  // ────────────────────────────────────────
  // ROI SUMMARY
  // ────────────────────────────────────────
  if (roi && roi.monthlySavings > 0) {
    addLeft('RETURN ON INVESTMENT (ROI)', 14, 'bold');
    yPos += 4;
    addLeft(`Estimated Monthly Savings: ${formatAmt(roi.monthlySavings)}`, 11);
    addLeft(`Payback Period: ${roi.paybackYears} years`, 11);
    addLeft(`10-Year Net Savings: ${formatAmt(roi.tenYearSavings)}`, 11);
    yPos += 5;

    // 10-year projection table
    addLeft('10-YEAR SAVINGS PROJECTION', 12, 'bold');
    yPos += 4;
    for (let year = 1; year <= 10; year++) {
      const cumulative = roi.monthlySavings * 12 * year;
      const net = cumulative - plan.totalCost;
      addLeft(
        `Year ${year}: Cumulative Savings ${formatAmt(cumulative)} | Net: ${formatAmt(net)}`,
        9
      );
    }
    yPos += 5;
    addDivider();
  }

  // ────────────────────────────────────────
  // FOOTER
  // ────────────────────────────────────────
  yPos += 5;
  addCentered('Prepared by SolarCalcGT', 10, 'bold');
  addCentered('Smart Solar Advisory System for Bangladesh', 9, 'normal');
  addCentered('All products comply with SREDA guidelines', 8, 'normal');
  addCentered('Supports Bangladesh Net Metering Policy 2018 (Updated 2025)', 8, 'normal');

  // Add footer on each page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      'SolarCalcGT Report | Generated: ' + new Date().toLocaleString('en-GB'),
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Download the PDF
  doc.save('SolarCalcGT-Report.pdf');
}
