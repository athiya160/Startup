import { describe, expect, it } from 'vitest';
import startups from '../src/data/startups.json';
import { extractProfileFromCvText } from '../src/utils/cvParser.js';
import { extractTextFromPdfBuffer } from '../src/utils/pdfExtractor.js';

/**
 * Builds a minimal, valid single-page PDF containing the given ASCII text.
 * Used to verify client-side pdfjs-dist extraction in automated tests.
 */
function buildMinimalPdfBuffer(text) {
  const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const streamContent = `BT\n/F1 12 Tf\n72 720 Td\n(${escaped}) Tj\nET`;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new TextEncoder().encode(pdf).buffer;
}

describe('Startup Dataset Integrity & CV/PDF Extraction', () => {
  it('contains 20 verified Indian startups covering 8 industries without fabricated founder emails', () => {
    expect(startups.length).toBe(20);

    const industries = new Set(startups.map((s) => s.industry));
    expect(industries.size).toBeGreaterThanOrEqual(8);

    for (const s of startups) {
      expect(s.id).toBeTruthy();
      expect(s.name).toBeTruthy();
      expect(s.website).toMatch(/^https:\/\//);
      expect(s.founderName).toBeTruthy();
      expect(s.founderRole).toBeTruthy();
      expect(s.founderContactEmail).toBe('Not publicly verified');
      expect(Array.isArray(s.sourceUrls)).toBe(true);
      expect(s.sourceUrls.length).toBeGreaterThanOrEqual(2);
      expect(s.dateChecked).toBe('2026-12-06');
    }
  });

  it('extracts skills, graduation year, education, and roles from CV text', () => {
    const cv = `
      B.Tech in Computer Science, NIT Surathkal (2026)
      Skills: React, TypeScript, Node.js, PostgreSQL, Docker
      Software Engineering Intern at FinStack
      Project: Built a distributed API monitor
    `;
    const parsed = extractProfileFromCvText(cv);

    expect(parsed.skills).toEqual(
      expect.arrayContaining(['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'])
    );
    expect(parsed.graduationYear).toBe('2026');
    expect(parsed.education).toContain('NIT Surathkal');
    expect(parsed.internshipExperience).toContain('Intern');
    expect(parsed.projects).toContain('API monitor');
  });

  it('extracts selectable text locally from a valid PDF buffer via pdfjs-dist', async () => {
    const buffer = buildMinimalPdfBuffer('React TypeScript Node.js B.Tech 2026');
    const extracted = await extractTextFromPdfBuffer(buffer);

    expect(extracted).toContain('React');
    expect(extracted).toContain('TypeScript');
    expect(extracted).toContain('2026');

    const parsed = extractProfileFromCvText(extracted);
    expect(parsed.skills).toEqual(expect.arrayContaining(['React', 'TypeScript', 'Node.js']));
  }, 15000);
});
