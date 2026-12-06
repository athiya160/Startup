/**
 * Local client-side PDF text extraction using pdfjs-dist.
 * Never uploads user CVs to external servers.
 */

export async function extractTextFromPdfBuffer(arrayBuffer) {
  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw new Error('The uploaded PDF file is empty.');
  }

  const isTestEnv =
    typeof import.meta !== 'undefined' &&
    Boolean(import.meta.env?.VITEST);

  const pdfjs = isTestEnv
    ? await import('pdfjs-dist/legacy/build/pdf.mjs')
    : await import('pdfjs-dist');

  if (!isTestEnv && pdfjs.GlobalWorkerOptions) {
    const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
  }

  const data = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
  const loadingTask = pdfjs.getDocument({
    data,
    verbosity: 0,
    isEvalSupported: false,
  });

  const pdfDoc = await loadingTask.promise;
  const pageTexts = [];

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pageTexts.push(strings.join(' '));
  }

  return pageTexts.join('\n').replace(/\s+\n/g, '\n').trim();
}

export async function extractTextFromPdfFile(file) {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (file.type && file.type !== 'application/pdf' && !file.name?.toLowerCase().endsWith('.pdf')) {
    throw new Error('Please upload a valid .pdf file.');
  }
  const buffer = await file.arrayBuffer();
  return extractTextFromPdfBuffer(buffer);
}
