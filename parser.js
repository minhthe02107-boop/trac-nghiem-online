/**
 * Smart Quiz File Parser (Static Web - file:// & HTTP compatible)
 * Supports: .docx, .txt / .md, .xlsx / .xls / .csv, .json
 */
(() => {
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  function stripAccents(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function isNonBlackColor(val) {
    if (!val) return false;
    const v = val.toUpperCase().replace('#', '');
    return (
      v !== 'AUTO' &&
      v !== '000000' &&
      v !== '000' &&
      v !== 'FFFFFF' &&
      v !== 'FFF' &&
      v !== '333333' &&
      v !== '222222' &&
      v !== '111111'
    );
  }

  window.parseQuizFile = async function parseQuizFile(file) {
    const name = file.name || 'quiz';
    const ext = name.split('.').pop().toLowerCase();

    if (ext === 'docx') {
      const buf = await file.arrayBuffer();
      return parseDocx(buf, name);
    }
    if (ext === 'doc') {
      const buf = await file.arrayBuffer();
      return parseDoc(buf, name);
    }
    if (ext === 'odt') {
      const buf = await file.arrayBuffer();
      return parseOdt(buf, name);
    }
    if (ext === 'pdf') {
      const buf = await file.arrayBuffer();
      return parsePdf(buf, name);
    }
    if (ext === 'xlsx' || ext === 'xls' || ext === 'ods' || ext === 'csv' || ext === 'tsv') {
      const buf = await file.arrayBuffer();
      return parseSpreadsheet(buf, name);
    }
    if (ext === 'rtf') {
      const text = await file.text();
      return parseRtf(text, name);
    }
    if (ext === 'html' || ext === 'htm') {
      const text = await file.text();
      return parseHtml(text, name);
    }
    if (ext === 'json') {
      const text = await file.text();
      return parseJson(text, name);
    }
    if (ext === 'txt' || ext === 'md' || ext === 'text') {
      const text = await file.text();
      return parsePlainText(text, name);
    }

    throw new Error(
      `Định dạng .${ext} chưa được hỗ trợ. Hỗ trợ: .docx, .doc, .pdf, .txt, .md, .rtf, .odt, .html, .xlsx, .xls, .ods, .csv, .tsv, .json.`
    );
  };

  window.extractRawQuizText = async function extractRawQuizText(file) {
    const name = file.name || 'quiz';
    const ext = name.split('.').pop().toLowerCase();

    if (ext === 'docx') {
      if (typeof window.JSZip === 'undefined') throw new Error('Thiếu thư viện JSZip.');
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const xmlText = await zip.file('word/document.xml')?.async('string');
      if (!xmlText) throw new Error('Không đọc được nội dung file Word.');
      const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
      const paras = Array.from(doc.getElementsByTagName('w:p'));
      return paras
        .map((p) => {
          const runs = extractParagraphRuns(p);
          const fullText = runs.map((r) => r.text).join('');
          return annotateLineWithRuns(fullText, runs);
        })
        .filter((s) => s.trim())
        .join('\n');
    }
    if (ext === 'doc') {
      const bytes = new Uint8Array(await file.arrayBuffer());
      return extractBinaryDocText(bytes);
    }
    if (ext === 'odt') {
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const xmlText = await zip.file('content.xml')?.async('string');
      if (!xmlText) throw new Error('Không đọc được nội dung file ODT.');
      const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
      return Array.from(doc.getElementsByTagName('text:p')).map((p) => p.textContent || '').filter((s) => s.trim()).join('\n');
    }
    if (ext === 'pdf') {
      if (typeof window.pdfjsLib === 'undefined') throw new Error('Thiếu thư viện PDF.js.');
      const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const lines = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        lines.push(content.items.map((it) => it.str || '').join(' '));
      }
      return lines.join('\n');
    }
    if (ext === 'html' || ext === 'htm') {
      const html = await file.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return (doc.body?.innerText || doc.body?.textContent || '').trim();
    }
    return file.text();
  };

  async function parseDocx(arrayBuffer, fileName) {
    if (typeof window.JSZip === 'undefined') {
      throw new Error('Không tải được thư viện JSZip để đọc file .docx (cần kết nối mạng lần đầu để tải thư viện).');
    }
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const docFile = zip.file('word/document.xml');
    if (!docFile) {
      throw new Error('File .docx không hợp lệ (thiếu word/document.xml).');
    }
    const xmlText = await docFile.async('string');
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'application/xml');

    // Parse word/numbering.xml to support Word auto-numbered lists (1., 2. / A., B., C., D.)
    const numFormatMap = new Map(); // numId -> Map(ilvl -> numFmt)
    const numFile = zip.file('word/numbering.xml');
    if (numFile) {
      try {
        const numXmlText = await numFile.async('string');
        const numXml = parser.parseFromString(numXmlText, 'application/xml');
        const abstractMap = new Map();
        for (const abs of Array.from(numXml.getElementsByTagName('w:abstractNum'))) {
          const absId = abs.getAttribute('w:abstractNumId');
          const lvlMap = new Map();
          for (const lvl of Array.from(abs.getElementsByTagName('w:lvl'))) {
            const ilvl = lvl.getAttribute('w:ilvl') || '0';
            const fmtNode = lvl.getElementsByTagName('w:numFmt')[0];
            const fmt = fmtNode ? fmtNode.getAttribute('w:val') : 'decimal';
            lvlMap.set(ilvl, fmt);
          }
          abstractMap.set(absId, lvlMap);
        }
        for (const num of Array.from(numXml.getElementsByTagName('w:num'))) {
          const numId = num.getAttribute('w:numId');
          const absRef = num.getElementsByTagName('w:abstractNumId')[0];
          const absId = absRef ? absRef.getAttribute('w:val') : null;
          if (absId && abstractMap.has(absId)) {
            numFormatMap.set(numId, abstractMap.get(absId));
          }
        }
      } catch {
        // ignore numbering parse errors
      }
    }
    const listCounters = new Map(); // `${numId}:${ilvl}` -> count

    const getAutoPrefix = (pNode) => {
      const pPr = pNode.getElementsByTagName('w:pPr')[0];
      if (!pPr) return '';
      const numPr = pPr.getElementsByTagName('w:numPr')[0];
      if (!numPr) return '';
      const numIdNode = numPr.getElementsByTagName('w:numId')[0];
      const ilvlNode = numPr.getElementsByTagName('w:ilvl')[0];
      const numId = numIdNode ? numIdNode.getAttribute('w:val') : null;
      const ilvl = ilvlNode ? ilvlNode.getAttribute('w:val') : '0';
      if (!numId || numId === '0') return '';

      const key = `${numId}:${ilvl}`;
      const nextCount = (listCounters.get(key) || 0) + 1;
      listCounters.set(key, nextCount);

      // Reset deeper levels when a shallower level increments
      for (const k of listCounters.keys()) {
        if (k.startsWith(`${numId}:`) && Number(k.split(':')[1]) > Number(ilvl)) {
          listCounters.set(k, 0);
        }
      }

      const fmt = numFormatMap.get(numId)?.get(ilvl) || (ilvl === '0' ? 'decimal' : 'upperLetter');
      if (fmt === 'upperLetter' || fmt === 'lowerLetter') {
        const letter = LETTERS[(nextCount - 1) % LETTERS.length] || 'A';
        return `${letter}. `;
      }
      if (fmt === 'decimal') {
        return `${nextCount}. `;
      }
      return '';
    };

    const body = xml.getElementsByTagName('w:body')[0] || xml.documentElement;
    const items = [];
    const tableAnswers = new Map();

    const walkBodyNodes = (container) => {
      for (const node of Array.from(container.childNodes)) {
        if (node.nodeName === 'w:p') {
          const parsedRuns = extractParagraphRuns(node);
          if (parsedRuns.fullText.trim()) {
            const prefix = getAutoPrefix(node);
            if (prefix && !/^(?:Câu\s*\d+|Question\s*\d+|\d+\s*[.)]|[A-Ha-h]\s*[.)\]:])/i.test(parsedRuns.fullText.trim())) {
              parsedRuns.fullText = prefix + parsedRuns.fullText;
              parsedRuns.runs.forEach((r) => {
                r.start += prefix.length;
                r.end += prefix.length;
              });
              parsedRuns.runs.unshift({
                text: prefix,
                start: 0,
                end: prefix.length,
                bold: false,
                underline: false,
                color: null,
                highlight: null,
              });
            }
            items.push(parsedRuns);
          }
        } else if (node.nodeName === 'w:sdt') {
          const sdtContent = node.getElementsByTagName('w:sdtContent')[0];
          if (sdtContent) walkBodyNodes(sdtContent);
        } else if (node.nodeName === 'w:tbl') {
          const rows = Array.from(node.getElementsByTagName('w:tr'));
          const tableTexts = rows.map((tr) =>
            Array.from(tr.getElementsByTagName('w:tc')).map((tc) =>
              Array.from(tc.getElementsByTagName('w:p'))
                .map((p) => extractParagraphRuns(p).fullText.trim())
                .filter(Boolean)
                .join(' ')
                .trim()
            )
          );

          const extractedFromTable = extractTableAnswerKey(tableTexts);
          if (extractedFromTable.size > 0) {
            for (const [k, v] of extractedFromTable.entries()) {
              tableAnswers.set(k, v);
            }
          } else {
            for (const tr of rows) {
              const cells = Array.from(tr.getElementsByTagName('w:tc'));
              const mergedRuns = [];
              let mergedText = '';
              for (const tc of cells) {
                for (const p of Array.from(tc.getElementsByTagName('w:p'))) {
                  const pr = extractParagraphRuns(p);
                  if (!pr.fullText.trim()) continue;
                  if (mergedText) {
                    const sepStart = mergedText.length;
                    mergedText += '   ';
                    mergedRuns.push({ text: '   ', start: sepStart, end: mergedText.length, bold: false, underline: false, color: null, highlight: null });
                  }
                  const offset = mergedText.length;
                  mergedText += pr.fullText;
                  for (const r of pr.runs) {
                    mergedRuns.push({ ...r, start: r.start + offset, end: r.end + offset });
                  }
                }
              }
              if (mergedText.trim()) {
                items.push({ fullText: mergedText, runs: mergedRuns });
              }
            }
          }
        }
      }
    };

    walkBodyNodes(body);

    return parseStructuredItems(items, fileName, 'docx', tableAnswers);
  }

  function extractParagraphRuns(pNode) {
    const runs = [];
    let fullText = '';

    const walk = (node) => {
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeName === 'w:r') {
          const rPr = child.getElementsByTagName('w:rPr')[0];
          let bold = false;
          let underline = false;
          let color = null;
          let highlight = null;

          if (rPr) {
            const bNode = rPr.getElementsByTagName('w:b')[0];
            if (bNode) {
              const val = bNode.getAttribute('w:val');
              bold = val !== '0' && val !== 'false';
            }
            const uNode = rPr.getElementsByTagName('w:u')[0];
            if (uNode) {
              const val = uNode.getAttribute('w:val');
              underline = !val || val !== 'none';
            }
            const cNode = rPr.getElementsByTagName('w:color')[0];
            if (cNode) {
              const val = cNode.getAttribute('w:val');
              if (isNonBlackColor(val)) color = val;
            }
            const hNode = rPr.getElementsByTagName('w:highlight')[0];
            if (hNode) {
              const val = hNode.getAttribute('w:val');
              if (val && val !== 'none') highlight = val;
            }
            if (!highlight) {
              const shdNode = rPr.getElementsByTagName('w:shd')[0];
              if (shdNode) {
                const fill = (shdNode.getAttribute('w:fill') || '').toUpperCase();
                if (fill && fill !== 'AUTO' && fill !== 'FFFFFF' && fill !== 'NONE') {
                  highlight = fill;
                }
              }
            }
          }

          let runText = '';
          for (const rChild of Array.from(child.childNodes)) {
            if (rChild.nodeName === 'w:t') {
              runText += rChild.textContent || '';
            } else if (rChild.nodeName === 'w:tab' || rChild.nodeName === 'w:ptab') {
              runText += '\t';
            } else if (rChild.nodeName === 'w:br' || rChild.nodeName === 'w:cr') {
              runText += '\n';
            }
          }

          if (runText) {
            const start = fullText.length;
            fullText += runText;
            runs.push({
              text: runText,
              start,
              end: fullText.length,
              bold,
              underline,
              color,
              highlight,
            });
          }
        } else if (child.nodeName === 'w:hyperlink' || child.nodeName === 'w:ins') {
          walk(child);
        }
      }
    };

    walk(pNode);
    return { fullText, runs };
  }

  function getFormattingForRange(runs, start, end) {
    let boldChars = 0;
    let underlineChars = 0;
    let colorChars = 0;
    let highlightChars = 0;
    let totalNonSpace = 0;

    for (const r of runs) {
      const overlapStart = Math.max(start, r.start);
      const overlapEnd = Math.min(end, r.end);
      if (overlapEnd <= overlapStart) continue;

      const slice = r.text.slice(overlapStart - r.start, overlapEnd - r.start);
      const len = slice.replace(/\s+/g, '').length;
      if (len === 0) continue;

      totalNonSpace += len;
      if (r.bold) boldChars += len;
      if (r.underline) underlineChars += len;
      if (r.color) colorChars += len;
      if (r.highlight) highlightChars += len;
    }

    if (totalNonSpace === 0) {
      return { bold: false, underline: false, color: false, highlight: false };
    }

    return {
      highlight: highlightChars > 0,
      color: colorChars > 0,
      underline: underlineChars > 0,
      bold: boldChars / totalNonSpace >= 0.7 || (boldChars >= 1 && totalNonSpace <= 3),
    };
  }

  function extractTableAnswerKey(tableRows) {
    const map = new Map();
    for (const row of tableRows) {
      for (let i = 0; i < row.length; i++) {
        const cell = row[i].trim();
        const single = cell.match(/^(?:Câu\s*)?(\d+)\s*[.:\-)]?\s*([A-H])$/i);
        if (single) {
          map.set(Number(single[1]), single[2].toUpperCase());
          continue;
        }
        const qNum = cell.match(/^(?:Câu\s*)?(\d+)[.:]?$/i);
        if (qNum && i + 1 < row.length) {
          const ans = row[i + 1].trim().match(/^([A-H])$/i);
          if (ans) {
            map.set(Number(qNum[1]), ans[1].toUpperCase());
            i++;
          }
        }
      }
    }
    return map;
  }

  async function parsePdf(arrayBuffer, fileName) {
    if (typeof window.pdfjsLib === 'undefined') {
      throw new Error('Không tải được thư viện PDF.js để đọc file .pdf (cần kết nối mạng để tải thư viện).');
    }

    // Use disableWorker: true so file:// URLs never hit Web Worker CORS restrictions
    const loadingTask = window.pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      disableWorker: true,
    });
    const pdf = await loadingTask.promise;
    const items = [];

    // Reuse one offscreen canvas to detect colored text (e.g. red answers) in PDFs
    const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    const ctx = canvas ? canvas.getContext('2d', { willReadFrequently: true }) : null;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.0 });

      let imgData = null;
      if (canvas && ctx) {
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }

      const isItemColored = (rawItem) => {
        if (!imgData || !rawItem.str || !rawItem.str.trim()) return false;
        const tx = rawItem.transform ? rawItem.transform[4] : 0;
        const ty = rawItem.transform ? rawItem.transform[5] : 0;
        const [vx, vy] = viewport.convertToViewportPoint(tx, ty);
        const w = Math.max(8, Math.ceil(rawItem.width || 12));
        const h = Math.max(8, Math.ceil(rawItem.height || Math.abs(rawItem.transform?.[3]) || 12));

        const x0 = Math.max(0, Math.floor(vx));
        const x1 = Math.min(imgData.width - 1, Math.ceil(vx + w));
        const y0 = Math.max(0, Math.floor(vy - h));
        const y1 = Math.min(imgData.height - 1, Math.ceil(vy + 2));

        let chromaticHits = 0;
        const data = imgData.data;
        for (let py = y0; py <= y1; py += 2) {
          for (let px = x0; px <= x1; px += 2) {
            const idx = (py * imgData.width + px) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            // Chromatic pixel (red, blue, green, etc. - not black/gray/white)
            if (max - min > 38 && min < 210) {
              chromaticHits++;
              if (chromaticHits >= 2) return true;
            }
          }
        }
        return false;
      };

      const content = await page.getTextContent();
      const styles = content.styles || {};

      // Group text items into visual lines by Y coordinate
      const lineBuckets = [];
      for (const rawItem of content.items) {
        const str = rawItem.str;
        if (!str) continue;
        const x = rawItem.transform ? rawItem.transform[4] : 0;
        const y = rawItem.transform ? rawItem.transform[5] : 0;
        const fontFamily = (styles[rawItem.fontName]?.fontFamily || rawItem.fontName || '').toLowerCase();
        const isBold = fontFamily.includes('bold') || fontFamily.includes('black') || fontFamily.includes('heavy');
        const isColored = isItemColored(rawItem);

        let bucket = lineBuckets.find((b) => Math.abs(b.y - y) <= 3.5);
        if (!bucket) {
          bucket = { y, parts: [] };
          lineBuckets.push(bucket);
        }
        bucket.parts.push({ x, str, bold: isBold, color: isColored ? 'colored' : null });
      }

      // Sort lines top-to-bottom (higher Y first in PDF coordinates)
      lineBuckets.sort((a, b) => b.y - a.y);

      for (const bucket of lineBuckets) {
        bucket.parts.sort((a, b) => a.x - b.x);
        let fullText = '';
        const runs = [];
        let prevEndX = null;

        for (const p of bucket.parts) {
          if (prevEndX !== null && p.x - prevEndX > 8 && !fullText.endsWith(' ') && !p.str.startsWith(' ')) {
            const gapStart = fullText.length;
            const spacer = p.x - prevEndX > 14 ? '   ' : ' ';
            fullText += spacer;
            runs.push({ text: spacer, start: gapStart, end: fullText.length, bold: false, underline: false, color: null, highlight: null });
          }
          const start = fullText.length;
          fullText += p.str;
          runs.push({
            text: p.str,
            start,
            end: fullText.length,
            bold: p.bold,
            underline: false,
            color: p.color,
            highlight: null,
          });
          prevEndX = p.x + p.str.length * 4.5;
        }

        if (fullText.trim()) {
          items.push({ fullText, runs });
        }
      }
    }

    return parseStructuredItems(items, fileName, 'pdf', new Map());
  }

  async function parseDoc(arrayBuffer, fileName) {
    const bytes = new Uint8Array(arrayBuffer);
    // 1. Check if it's actually a .docx (ZIP PK header) renamed to .doc
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
      return parseDocx(arrayBuffer, fileName);
    }

    // 2. Check if it's RTF or HTML/MHTML disguised as .doc (very common from web exports)
    const headStr = new TextDecoder('utf-8', { fatal: false }).decode(bytes.slice(0, 512)).trimStart();
    if (headStr.startsWith('{\\rtf')) {
      const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return parseRtf(text, fileName);
    }
    if (/^(?:<!doctype|<html|<meta|mime-version)/i.test(headStr)) {
      const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return parseHtml(text, fileName);
    }

    // 3. True binary Word 97-2003 (.doc OLE2 Compound File)
    let streamBytes = bytes;
    if (typeof window.XLSX !== 'undefined' && window.XLSX.CFB) {
      try {
        const cfb = window.XLSX.CFB.read(bytes, { type: 'array' });
        const wordDoc = window.XLSX.CFB.find(cfb, '/WordDocument');
        if (wordDoc && wordDoc.content) {
          streamBytes = new Uint8Array(wordDoc.content);
        }
      } catch {
        // fallback to scanning full buffer
      }
    }

    // Extract UTF-16LE runs (standard for Vietnamese Unicode in binary .doc) and ASCII/Latin fallback
    const extracted = extractBinaryDocText(streamBytes);
    if (!extracted.trim()) {
      throw new Error('Không đọc được nội dung văn bản từ file .doc này. Bạn có thể lưu lại sang .docx hoặc .pdf rồi thử lại.');
    }
    return parsePlainText(extracted, fileName);
  }

  function extractBinaryDocText(bytes) {
    const chunks = [];
    // Scan for UTF-16LE text runs (even-aligned or odd-aligned, length >= 6 chars)
    const isReadableChar = (code) =>
      code === 0x0d ||
      code === 0x0a ||
      code === 0x09 ||
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0x00c0 && code <= 0x024f) ||
      (code >= 0x1e00 && code <= 0x1eff);

    let i = 0;
    while (i + 1 < bytes.length) {
      const code = bytes[i] | (bytes[i + 1] << 8);
      if (isReadableChar(code)) {
        let run = '';
        let j = i;
        while (j + 1 < bytes.length) {
          const c = bytes[j] | (bytes[j + 1] << 8);
          if (!isReadableChar(c)) break;
          run += c === 0x0d ? '\n' : String.fromCharCode(c);
          j += 2;
        }
        if (run.trim().length >= 4 && /[a-zA-Z0-9À-ỹ]/.test(run)) {
          chunks.push(run);
        }
        i = j + 2;
      } else {
        i += 2;
      }
    }

    // Also scan 1-byte ASCII runs if UTF-16LE yielded very little
    if (chunks.join('\n').length < 40) {
      let asciiRun = '';
      for (let k = 0; k < bytes.length; k++) {
        const b = bytes[k];
        if (b === 0x0d || b === 0x0a || b === 0x09 || (b >= 0x20 && b <= 0x7e)) {
          asciiRun += b === 0x0d ? '\n' : String.fromCharCode(b);
        } else {
          if (asciiRun.trim().length >= 8 && /[a-zA-Z0-9]/.test(asciiRun)) {
            chunks.push(asciiRun);
          }
          asciiRun = '';
        }
      }
    }

    return chunks.join('\n');
  }

  function parseRtf(rtfText, fileName) {
    // Strip header/metadata groups like {\fonttbl...}, {\colortbl...}, {\stylesheet...}, {\*\...}
    let cleaned = rtfText
      .replace(/\{\\\*\\[^}]*\}/g, '')
      .replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|object)[\s\S]*?\}/g, '');

    // Decode RTF unicode escapes \uN? (signed 16-bit) and hex \'hh
    cleaned = cleaned.replace(/\\u(-?\d+)\??/g, (_, num) => {
      let code = Number(num);
      if (code < 0) code += 65536;
      return String.fromCharCode(code);
    });
    cleaned = cleaned.replace(/\\(?:par|line)\b\s?/g, '\n');
    cleaned = cleaned.replace(/\\tab\b\s?/g, '\t');
    cleaned = cleaned.replace(/\\[a-zA-Z]+-?\d*\s?/g, '');
    cleaned = cleaned.replace(/[{}]/g, '');

    return parsePlainText(cleaned, fileName);
  }

  async function parseOdt(arrayBuffer, fileName) {
    if (typeof window.JSZip === 'undefined') {
      throw new Error('Không tải được thư viện JSZip để đọc file .odt.');
    }
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const contentFile = zip.file('content.xml');
    if (!contentFile) {
      throw new Error('File .odt không hợp lệ (thiếu content.xml).');
    }
    const xmlText = await contentFile.async('string');
    const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
    Array.from(xml.getElementsByTagName('text:line-break')).forEach((br) => {
      br.parentNode?.replaceChild(xml.createTextNode('\n'), br);
    });
    const nodes = Array.from(xml.querySelectorAll('p, h'));
    const lines = nodes.map((n) => (n.textContent || '').trim()).filter(Boolean);
    return parsePlainText(lines.join('\n'), fileName);
  }

  function parseHtml(htmlText, fileName) {
    const doc = new DOMParser().parseFromString(htmlText, 'text/html');
    const blocks = Array.from(doc.querySelectorAll('p, div, li, h1, h2, h3, h4, tr'));
    const items = [];
    const seen = new Set();

    for (const el of blocks) {
      // Skip wrapper divs that contain nested block elements
      if (el.tagName === 'DIV' && el.querySelector('p, div, li, tr')) continue;
      const clone = el.cloneNode(true);
      clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
      const text = (clone.textContent || '').replace(/[ \t\f\v]+/g, ' ').replace(/\r\n?/g, '\n').trim();
      if (!text || seen.has(el)) continue;
      seen.add(el);

      const hasBold = Boolean(el.querySelector('b, strong'));
      const hasUnderline = Boolean(el.querySelector('u'));
      const styleStr = (el.getAttribute('style') || '') + ' ' + Array.from(el.querySelectorAll('[style]')).map((s) => s.getAttribute('style')).join(' ');
      const hasColor = /color\s*:/i.test(styleStr) && !/color\s*:\s*(?:#000|black|rgb\(0,\s*0,\s*0\))/i.test(styleStr);

      items.push({
        fullText: text,
        runs: [
          {
            text,
            start: 0,
            end: text.length,
            bold: hasBold,
            underline: hasUnderline,
            color: hasColor ? 'colored' : null,
            highlight: null,
          },
        ],
      });
    }

    if (items.length === 0) {
      const fallback = (doc.body?.textContent || '').trim();
      return parsePlainText(fallback, fileName);
    }

    return parseStructuredItems(items, fileName, 'html', new Map());
  }

  function parsePlainText(text, fileName) {
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    const items = lines
      .map((line) => ({
        fullText: line,
        runs: [{ text: line, start: 0, end: line.length, bold: false, underline: false, color: null, highlight: null }],
      }))
      .filter((item) => item.fullText.trim().length > 0);

    return parseStructuredItems(items, fileName, 'text', new Map());
  }

  function formatRunTags(fmt) {
    if (!fmt) return '';
    const tags = [];
    if (fmt.highlight) tags.push('TÔ NỀN');
    if (fmt.colored) tags.push('CHỮ MÀU');
    if (fmt.underline) tags.push('GẠCH CHÂN');
    if (fmt.bold) tags.push('IN ĐẬM');
    return tags.length ? ` [${tags.join(' + ')}]` : '';
  }

  function annotateLineWithRuns(fullText, runs) {
    const trimmed = (fullText || '').trim();
    if (!trimmed) return '';
    if (!Array.isArray(runs) || runs.length === 0) return trimmed;
    const splitOpts = splitMultipleOptionsOnLine(fullText, runs);
    if (splitOpts.length > 0) {
      return splitOpts
        .map((o) => `${o.letter}. ${o.text.trim()}${formatRunTags(o)}`)
        .join('   ');
    }
    const fmt = getFormattingForRange(runs, 0, fullText.length);
    const hasSpecial = fmt.highlight || fmt.colored || fmt.underline;
    return hasSpecial ? `${trimmed}${formatRunTags(fmt)}` : trimmed;
  }

  function buildAnnotatedText(items, answerKeyMap) {
    const lines = [];
    for (const it of items || []) {
      const line = annotateLineWithRuns(it.fullText, it.runs);
      if (line) lines.push(line);
    }
    let answerKeyText = '';
    if (answerKeyMap && answerKeyMap.size > 0) {
      const pairs = [];
      for (const [k, v] of answerKeyMap.entries()) {
        pairs.push(`${k}.${v}`);
      }
      answerKeyText = `BẢNG ĐÁP ÁN TỪ FILE: ${pairs.join(' ')}`;
    }
    return {
      annotatedText: lines.join('\n'),
      answerKeyText,
    };
  }

  function extractScenarioRange(text) {
    const m = text.match(/(?:từ\s*)?(?:câu|questions?|q\.?)\s*(\d+)\s*(?:đến|tới|->|\-|–|—|to)\s*(?:câu\s*)?(\d+)/i);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      if (a > 0 && b >= a) return { rangeStart: a, rangeEnd: b };
    }
    return null;
  }

  function detectScenarioHeader(trimmed) {
    const patterns = [
      /^(?:Tình\s+huống(?:\s+số)?\s*\d*(?:\.\d+)*)\s*[:.\-–]?\s*(.*)$/i,
      /^(?:Bài\s+tập\s+tình\s+huống\s*\d*(?:\.\d+)*)\s*[:.\-–]?\s*(.*)$/i,
      /^(?:Chủ\s+đề\s*\d*(?:\.\d+)*)\s*[:.\-–]\s*(.*)$/i,
      /^(?:Đọc\s+(?:kỹ\s+)?(?:tình\s+huống|đoạn\s+văn|đoạn\s+trích|thông\s+tin|dữ\s+kiện|bài\s+đọc)\s+sau.*)$/i,
      /^(?:Dựa\s+vào|Sử\s+dụng)\s+(?:tình\s+huống|thông\s+tin|dữ\s+kiện|đoạn\s+văn|đoạn\s+trích|bảng|biểu\s+đồ)\s+sau.*$/i,
      /^(?:Đoạn\s+văn|Đoạn\s+trích|Bài\s+đọc)\s*\d*(?:\.\d+)*\s*[:.\-–]\s*(.*)$/i,
      /^(?:Passage|Case\s+study|Scenario)\s*\d*(?:\.\d+)*\s*[:.\-–]?\s*(.*)$/i,
      /^(?:Read\s+the\s+following\s+(?:passage|text|scenario|case).*)$/i,
    ];
    for (const re of patterns) {
      if (re.test(trimmed)) {
        const range = extractScenarioRange(trimmed);
        const colonIdx = trimmed.indexOf(':');
        let title = 'Tình huống / Chủ đề';
        let body = trimmed;
        if (colonIdx > 0 && colonIdx <= 60) {
          title = trimmed.slice(0, colonIdx).trim();
          body = trimmed.slice(colonIdx + 1).trim();
        } else {
          title = trimmed.length <= 65 ? trimmed : 'Tình huống / Chủ đề';
          body = trimmed.length <= 65 ? '' : trimmed;
        }
        return { title, body, range };
      }
    }
    return null;
  }

  function splitItemOnSoftBreaks(item) {
    const raw = String(item?.fullText || '');
    if (!/[\r\n\u000b\u2028\u2029]/.test(raw)) {
      return [item];
    }

    const runs = Array.isArray(item.runs) && item.runs.length
      ? item.runs
      : [{ text: raw, start: 0, end: raw.length, bold: false, underline: false, color: null, highlight: null }];

    const out = [];
    const breakRe = /\r\n|[\r\n\u000b\u2028\u2029]/g;
    let segStart = 0;
    let m;

    const pushSegment = (startIdx, endIdx) => {
      const segText = raw.slice(startIdx, endIdx);
      if (!segText.trim()) return;
      const segRuns = [];
      for (const r of runs) {
        const ovStart = Math.max(startIdx, r.start);
        const ovEnd = Math.min(endIdx, r.end);
        if (ovEnd <= ovStart) continue;
        segRuns.push({
          ...r,
          text: r.text.slice(ovStart - r.start, ovEnd - r.start),
          start: ovStart - startIdx,
          end: ovEnd - startIdx,
        });
      }
      out.push({ fullText: segText, runs: segRuns });
    };

    while ((m = breakRe.exec(raw)) !== null) {
      pushSegment(segStart, m.index);
      segStart = m.index + m[0].length;
    }
    pushSegment(segStart, raw.length);

    return out;
  }

  function parseStructuredItems(rawItems, fileName, sourceType, externalAnswerMap) {
    const items = [];
    for (const it of rawItems || []) {
      for (const sub of splitItemOnSoftBreaks(it)) {
        items.push(sub);
      }
    }

    const questions = [];
    const answerKeyMap = new Map(externalAnswerMap);

    let inAnswerKeySection = false;
    let currentQuestion = null;
    let inExplanation = false;
    let activeScenario = null;
    let collectingScenario = false;
    let scenarioSeq = 0;

    const flushQuestion = () => {
      if (currentQuestion && currentQuestion.options.length >= 2) {
        questions.push(currentQuestion);
      }
      currentQuestion = null;
      inExplanation = false;
    };

    for (const item of items) {
      const rawLine = item.fullText;
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      // Skip running PDF page headers/footers like "Thư viện ... Trang 2 / 106"
      if (/(?:^|\s)Trang\s+\d+\s*\/\s*\d+\s*$/i.test(trimmed) || /^Page\s+\d+\s*(?:of|\/)\s*\d+\s*$/i.test(trimmed)) {
        continue;
      }

      if (/^(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN(?:\s+CHI\s+TIẾT|\s+THAM\s+KHẢO)?|ANSWER\s+KEY|KEY)\s*[:.]?$/i.test(trimmed)) {
        flushQuestion();
        activeScenario = null;
        collectingScenario = false;
        inAnswerKeySection = true;
        continue;
      }

      if (inAnswerKeySection) {
        parseAnswerKeyLine(trimmed, answerKeyMap);
        continue;
      }

      // Section break ends any un-ranged scenario
      if (/^(?:PHẦN|CHƯƠNG|MỤC)\s+[IVX\d]+|^(?:CÂU\s+HỎI\s+(?:RIÊNG\s+LẺ|ĐỘC\s+LẬP|TRẮC\s+NGHIỆM\s+ĐƠN))|^[-_=]{5,}$/i.test(trimmed)) {
        flushQuestion();
        activeScenario = null;
        collectingScenario = false;
        continue;
      }

      // Standalone badge line right after an option (e.g. "Đáp án đúng", "✓ Đúng", "Correct answer")
      if (
        currentQuestion &&
        currentQuestion.options.length >= 1 &&
        !inExplanation &&
        /^(?:[✓✔•\-–]\s*)?[\[(]?\s*(?:đáp\s*án\s*đúng|correct\s*answer)\s*[\])]?$/i.test(trimmed)
      ) {
        currentQuestion.options[currentQuestion.options.length - 1].hasInlineCorrectTag = true;
        continue;
      }

      if (currentQuestion && currentQuestion.options.length >= 2) {
        const ansLineMatch = trimmed.match(/^(?:Đáp\s*án(?:\s*đúng)?|Dap\s*an|ĐA|Key|Answer|Correct)\s*[:\-]?\s*([A-H])(?:\b|[.)])(.*)$/i);
        if (ansLineMatch) {
          currentQuestion.explicitAnswer = ansLineMatch[1].toUpperCase();
          const tail = (ansLineMatch[2] || '').replace(/^[\s.)\-–:]+/, '').trim();
          const inlineExp = tail.match(/^(?:Giải\s*thích|Giai\s*thich|Hướng\s*dẫn(?:\s*giải)?|Căn\s*cứ(?:\s*pháp\s*lý)?|Cơ\s*sở(?:\s*pháp\s*lý)?|Lý\s*do|Phân\s*tích|Nhận\s*xét|Lời\s*giải|Trích\s*dẫn|Explanation|Note|Reason|Solution)\s*[:\-–.]?\s*(.*)$/i);
          if (inlineExp && inlineExp[1]) {
            currentQuestion.explanation = currentQuestion.explanation
              ? `${currentQuestion.explanation}\n${inlineExp[1].trim()}`
              : inlineExp[1].trim();
            inExplanation = true;
          }
          continue;
        }
        const expLineMatch = trimmed.match(/^(?:[→=>\-•*💡]\s*)?(?:Giải\s*thích|Giai\s*thich|Hướng\s*dẫn(?:\s*giải)?|Căn\s*cứ(?:\s*pháp\s*lý)?|Cơ\s*sở(?:\s*pháp\s*lý)?|Lý\s*do|Phân\s*tích|Nhận\s*xét|Lời\s*giải|Trích\s*dẫn|Lưu\s*ý|Explanation|Note|Reason|Solution)\s*[:\-–.]\s*(.*)$/i);
        if (expLineMatch) {
          const expBody = (expLineMatch[1] || '').trim();
          if (expBody) {
            currentQuestion.explanation = currentQuestion.explanation
              ? `${currentQuestion.explanation}\n${expBody}`
              : expBody;
          }
          inExplanation = true;
          continue;
        }
      }

      // Detect scenario/topic header before or between questions
      if (!currentQuestion || currentQuestion.options.length >= 2) {
        const sc = detectScenarioHeader(trimmed);
        if (sc) {
          flushQuestion();
          scenarioSeq++;
          activeScenario = {
            id: `sc_${scenarioSeq}`,
            title: sc.title || `Tình huống ${scenarioSeq}`,
            passageLines: sc.body ? [sc.body] : [],
            rangeStart: sc.range ? sc.range.rangeStart : null,
            rangeEnd: sc.range ? sc.range.rangeEnd : null,
            hasExplicitRange: Boolean(sc.range),
          };
          collectingScenario = true;
          continue;
        }
      }

      const qMatch =
        trimmed.match(/^(?:Câu|Question|Bài|Q)\s*(\d+)\s*[:.)\-]?\s*(.*)$/i) ||
        (!currentQuestion || currentQuestion.options.length >= 2
          ? trimmed.match(/^(\d+)\s*[.)]\s+(.+)$/)
          : null);

      if (qMatch) {
        flushQuestion();
        collectingScenario = false;
        const qNum = Number(qMatch[1]);
        let groupMeta = null;
        if (activeScenario) {
          if (activeScenario.hasExplicitRange) {
            if (qNum >= activeScenario.rangeStart && qNum <= activeScenario.rangeEnd) {
              groupMeta = {
                groupId: activeScenario.id,
                groupTitle: activeScenario.title,
                groupPassage: activeScenario.passageLines.join('\n').trim(),
              };
            } else if (qNum > activeScenario.rangeEnd) {
              activeScenario = null;
            }
          } else {
            groupMeta = {
              groupId: activeScenario.id,
              groupTitle: activeScenario.title,
              groupPassage: activeScenario.passageLines.join('\n').trim(),
            };
          }
        }
        let cleanedQText = (qMatch[2] || '')
          .replace(/^(?:Mã\s+[A-Za-z0-9._-]+\s*)?(?:Nhận\s+biết|Thông\s+hiểu|Vận\s+dụng(?:\s+cao)?)\s*/i, '')
          .replace(/^Mã\s+[A-Za-z0-9._-]+\s*$/i, '')
          .trim();
        currentQuestion = {
          number: qNum,
          text: cleanedQText,
          options: [],
          explicitAnswer: null,
          explanation: '',
          groupId: groupMeta ? groupMeta.groupId : null,
          groupTitle: groupMeta ? groupMeta.groupTitle : '',
          groupPassage: groupMeta ? groupMeta.groupPassage : '',
        };
        continue;
      }

      if (collectingScenario && activeScenario) {
        const extraRange = !activeScenario.hasExplicitRange ? extractScenarioRange(trimmed) : null;
        if (extraRange) {
          activeScenario.rangeStart = extraRange.rangeStart;
          activeScenario.rangeEnd = extraRange.rangeEnd;
          activeScenario.hasExplicitRange = true;
        }
        activeScenario.passageLines.push(trimmed);
        continue;
      }

      const splitOptions = splitMultipleOptionsOnLine(rawLine, item.runs);
      if (splitOptions.length > 0 && currentQuestion) {
        for (const opt of splitOptions) {
          currentQuestion.options.push(opt);
        }
        continue;
      }

      if (currentQuestion) {
        if (inExplanation) {
          currentQuestion.explanation = currentQuestion.explanation
            ? `${currentQuestion.explanation}\n${trimmed}`
            : trimmed;
        } else if (currentQuestion.options.length === 0) {
          currentQuestion.text = currentQuestion.text ? `${currentQuestion.text}\n${trimmed}` : trimmed;
        } else {
          const lastOpt = currentQuestion.options[currentQuestion.options.length - 1];
          if (/(?:^|\s)[\[(✓✔•]?\s*(?:đáp\s*án\s*đúng|correct\s*answer)\s*[\])]?\s*$/i.test(trimmed)) {
            lastOpt.hasInlineCorrectTag = true;
          }
          lastOpt.text = `${lastOpt.text} ${trimmed}`.trim();
        }
      }
    }

    flushQuestion();

    let autoDetectedCount = 0;
    const normalizedQuestions = questions.map((q, idx) => {
      const { answerIndex, detectionMethod } = resolveCorrectAnswer(q, idx, answerKeyMap);
      if (answerIndex !== null && answerIndex >= 0 && answerIndex < q.options.length) {
        autoDetectedCount++;
      }
      return {
        id: idx + 1,
        originalNumber: q.number || idx + 1,
        question: q.text || `Câu hỏi ${idx + 1}`,
        options: q.options.map((o) => cleanOptionText(o.text)),
        correctIndex: answerIndex,
        explanation: q.explanation || '',
        detectionMethod,
        groupId: q.groupId || null,
        groupTitle: q.groupTitle || '',
        groupPassage: q.groupPassage || '',
      };
    });

    // Post-pass: link implicit follow-up questions ("trong tình huống trên", "tiếp theo câu X", ...)
    const followUpRe = /(?:tình\s+huống|trường\s+hợp|đoạn\s+văn|dữ\s+kiện|ví\s+dụ)\s+(?:trên|này|đã\s+nêu|vừa\s+nêu)|(?:tiếp\s+theo|từ\s+dữ\s+kiện|dựa\s+vào)\s+câu\s+\d+|như\s+(?:tình\s+huống|trường\s+hợp|câu)\s+(?:trên|\d+)/i;
    for (let i = 1; i < normalizedQuestions.length; i++) {
      const curr = normalizedQuestions[i];
      const prev = normalizedQuestions[i - 1];
      if (!curr.groupId && followUpRe.test(curr.question)) {
        if (prev.groupId) {
          curr.groupId = prev.groupId;
          curr.groupTitle = prev.groupTitle;
          curr.groupPassage = prev.groupPassage;
        } else {
          const gid = `sc_auto_${i}`;
          prev.groupId = gid;
          prev.groupTitle = 'Bộ câu hỏi tình huống';
          curr.groupId = gid;
          curr.groupTitle = 'Bộ câu hỏi tình huống';
        }
      }
    }

    const groupIds = new Set(normalizedQuestions.map((q) => q.groupId).filter(Boolean));
    const { annotatedText, answerKeyText } = buildAnnotatedText(items, answerKeyMap);

    if (normalizedQuestions.length === 0) {
      throw new Error(
        'Không tìm thấy câu hỏi trắc nghiệm nào trong file. Hãy kiểm tra lại định dạng (ví dụ: "Câu 1: ..." và các đáp án "A. ...", "B. ...").'
      );
    }

    return {
      questions: normalizedQuestions,
      meta: {
        fileName,
        sourceType,
        total: normalizedQuestions.length,
        detectedCount: autoDetectedCount,
        missingCount: normalizedQuestions.length - autoDetectedCount,
        scenarioGroupCount: groupIds.size,
        annotatedText,
        answerKeyText,
      },
    };
  }

  function splitMultipleOptionsOnLine(rawLine, runs) {
    // First check if line starts with an option marker (e.g. "a) ...", "A. ...", "*c) ...")
    const startsLikeOption = /^\s*\*?\s*(?:\[[xX✓✔ ]\]\s*)?(?:\([A-Ha-h]\)|[A-Ha-h]\s*[.)\]:])\s+/.test(rawLine);
    const regex = startsLikeOption
      ? /(?:^|\s+|\t)(\*?)\s*(?:\[([xX✓✔ ])\]\s*)?(?:\(([A-Ha-h])\)|([A-Ha-h])\s*[.)\]:])\s+/g
      : /(?:^|(?:\s{2,}|\t))(\*?)\s*(?:\[([xX✓✔ ])\]\s*)?(?:\(([A-Ha-h])\)|([A-Ha-h])\s*[.)\]:])\s*/g;
    const matches = [];
    let m;
    while ((m = regex.exec(rawLine)) !== null) {
      const letter = (m[3] || m[4]).toUpperCase();
      // For subsequent matches on the same line, ensure letters are strictly increasing (e.g. A->B or C->D)
      if (matches.length > 0) {
        const prevIdx = LETTERS.indexOf(matches[matches.length - 1].letter);
        const curIdx = LETTERS.indexOf(letter);
        if (curIdx <= prevIdx) continue;
      }
      matches.push({
        matchStart: m.index,
        contentStart: m.index + m[0].length,
        hasStar: m[1] === '*',
        hasCheck: Boolean(m[2] && m[2].trim()),
        letter,
      });
    }

    if (matches.length === 0) return [];
    if (rawLine.slice(0, matches[0].matchStart).trim().length > 0) return [];

    const results = [];
    for (let i = 0; i < matches.length; i++) {
      const cur = matches[i];
      const end = i + 1 < matches.length ? matches[i + 1].matchStart : rawLine.length;
      const text = rawLine.slice(cur.contentStart, end).trim();
      const fmt = getFormattingForRange(runs, cur.matchStart, end);

      const hasInlineCorrectTag =
        cur.hasStar ||
        cur.hasCheck ||
        /^\*\s*/.test(text) ||
        /\((?:đúng|correct|đáp\s*án(?:\s*đúng)?)\)\s*$/i.test(text) ||
        /(?:^|\s)[\[(✓✔•]?\s*(?:đáp\s*án\s*đúng|correct\s*answer)\s*[\])]?\s*$/i.test(text) ||
        /[✓✔]\s*$/.test(text);

      results.push({
        letter: cur.letter,
        text,
        hasInlineCorrectTag,
        fmt,
      });
    }

    return results;
  }

  function cleanOptionText(text) {
    return String(text || '')
      .replace(/^\*\s*/, '')
      .replace(/\s*\((?:đúng|correct|đáp\s*án(?:\s*đúng)?)\)\s*$/i, '')
      .replace(/\s*[\[(✓✔•]?\s*(?:đáp\s*án\s*đúng|correct\s*answer)\s*[\])]?\s*$/i, '')
      .replace(/\s*[✓✔]\s*$/, '')
      .trim();
  }

  function parseAnswerKeyLine(line, map) {
    const regex = /(?:Câu\s*)?(\d+)\s*[.:\-)]*\s*([A-Ha-h])(?=\s|$|,|;|\.)/g;
    let m;
    while ((m = regex.exec(line)) !== null) {
      map.set(Number(m[1]), m[2].toUpperCase());
    }
  }

  function resolveCorrectAnswer(q, idx, answerKeyMap) {
    const tagIdx = q.options.findIndex((o) => o.hasInlineCorrectTag);
    if (tagIdx !== -1) {
      return { answerIndex: tagIdx, detectionMethod: 'Nhãn "Đáp án đúng" / ký hiệu' };
    }

    if (q.explicitAnswer) {
      const letterIdx = q.options.findIndex((o) => o.letter === q.explicitAnswer);
      if (letterIdx !== -1) {
        return { answerIndex: letterIdx, detectionMethod: 'Dòng "Đáp án"' };
      }
      const fallbackIdx = LETTERS.indexOf(q.explicitAnswer);
      if (fallbackIdx >= 0 && fallbackIdx < q.options.length) {
        return { answerIndex: fallbackIdx, detectionMethod: 'Dòng "Đáp án"' };
      }
    }

    const highlighted = q.options.map((o, i) => (o.fmt.highlight ? i : -1)).filter((i) => i !== -1);
    if (highlighted.length === 1) {
      return { answerIndex: highlighted[0], detectionMethod: 'Tô nền (Highlight)' };
    }

    const colored = q.options.map((o, i) => (o.fmt.color ? i : -1)).filter((i) => i !== -1);
    if (colored.length === 1) {
      return { answerIndex: colored[0], detectionMethod: 'Màu chữ (Color)' };
    }

    const underlined = q.options.map((o, i) => (o.fmt.underline ? i : -1)).filter((i) => i !== -1);
    if (underlined.length === 1) {
      return { answerIndex: underlined[0], detectionMethod: 'Gạch chân (Underline)' };
    }

    const bolded = q.options.map((o, i) => (o.fmt.bold ? i : -1)).filter((i) => i !== -1);
    if (bolded.length === 1) {
      return { answerIndex: bolded[0], detectionMethod: 'In đậm (Bold)' };
    }

    const keyByNumber = answerKeyMap.get(q.number) || answerKeyMap.get(idx + 1);
    if (keyByNumber) {
      const letterIdx = q.options.findIndex((o) => o.letter === keyByNumber);
      if (letterIdx !== -1) {
        return { answerIndex: letterIdx, detectionMethod: 'Bảng đáp án cuối file' };
      }
      const fallbackIdx = LETTERS.indexOf(keyByNumber);
      if (fallbackIdx >= 0 && fallbackIdx < q.options.length) {
        return { answerIndex: fallbackIdx, detectionMethod: 'Bảng đáp án cuối file' };
      }
    }

    return { answerIndex: null, detectionMethod: 'Chưa nhận diện được' };
  }

  function parseSpreadsheet(arrayBuffer, fileName) {
    if (typeof window.XLSX === 'undefined') {
      throw new Error('Không tải được thư viện XLSX để đọc bảng tính (cần kết nối mạng lần đầu để tải thư viện).');
    }
    const wb = window.XLSX.read(arrayBuffer, { type: 'array' });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });

    const nonEmptyRows = rows.filter((r) => r.some((cell) => String(cell).trim() !== ''));
    if (nonEmptyRows.length === 0) {
      throw new Error('Bảng tính trống, không có dữ liệu câu hỏi.');
    }

    const header = nonEmptyRows[0].map((c) => stripAccents(c));
    const findCol = (aliases) => header.findIndex((h) => aliases.some((a) => h === a || h.includes(a)));

    let qCol = findCol(['cau hoi', 'question', 'noi dung', 'de bai']);
    let aCol = findCol(['dap an a', 'lua chon a', 'option a', 'phuong an a']);
    if (aCol === -1) aCol = header.findIndex((h) => h === 'a');
    let bCol = findCol(['dap an b', 'lua chon b', 'option b', 'phuong an b']);
    if (bCol === -1) bCol = header.findIndex((h) => h === 'b');
    let cCol = findCol(['dap an c', 'lua chon c', 'option c', 'phuong an c']);
    if (cCol === -1) cCol = header.findIndex((h) => h === 'c');
    let dCol = findCol(['dap an d', 'lua chon d', 'option d', 'phuong an d']);
    if (dCol === -1) dCol = header.findIndex((h) => h === 'd');
    let ansCol = findCol(['dap an dung', 'dap an', 'answer', 'correct', 'key', 'ket qua']);
    let expCol = findCol(['giai thich', 'explanation', 'ghi chu', 'note']);

    let startRow = 1;
    if (qCol === -1 || aCol === -1 || bCol === -1) {
      qCol = 0;
      aCol = 1;
      bCol = 2;
      cCol = 3;
      dCol = 4;
      ansCol = 5;
      expCol = 6;
      const firstLooksLikeHeader = header[0].includes('cau') || header[0].includes('question');
      startRow = firstLooksLikeHeader ? 1 : 0;
    }

    const questions = [];
    let detectedCount = 0;

    for (let i = startRow; i < nonEmptyRows.length; i++) {
      const r = nonEmptyRows[i];
      const qText = String(r[qCol] ?? '').trim();
      if (!qText) continue;

      const opts = [aCol, bCol, cCol, dCol]
        .filter((col) => col >= 0)
        .map((col) => String(r[col] ?? '').trim())
        .filter((val) => val !== '');

      if (opts.length < 2) continue;

      let correctIndex = null;
      let detectionMethod = 'Chưa có cột đáp án';
      if (ansCol >= 0 && r[ansCol] !== undefined && String(r[ansCol]).trim() !== '') {
        const rawAns = String(r[ansCol]).trim();
        const upper = rawAns.toUpperCase();
        if (LETTERS.includes(upper) && LETTERS.indexOf(upper) < opts.length) {
          correctIndex = LETTERS.indexOf(upper);
          detectionMethod = 'Cột đáp án (Excel/CSV)';
        } else if (/^[1-8]$/.test(upper) && Number(upper) <= opts.length) {
          correctIndex = Number(upper) - 1;
          detectionMethod = 'Cột đáp án (Số)';
        } else {
          const matchIdx = opts.findIndex((o) => stripAccents(o) === stripAccents(rawAns));
          if (matchIdx !== -1) {
            correctIndex = matchIdx;
            detectionMethod = 'Khớp nội dung đáp án';
          }
        }
      }

      if (correctIndex !== null) detectedCount++;

      questions.push({
        id: questions.length + 1,
        originalNumber: questions.length + 1,
        question: qText,
        options: opts,
        correctIndex,
        explanation: expCol >= 0 ? String(r[expCol] ?? '').trim() : '',
        detectionMethod,
      });
    }

    if (questions.length === 0) {
      throw new Error('Không đọc được câu hỏi nào từ file bảng tính.');
    }

    return {
      questions,
      meta: {
        fileName,
        sourceType: 'spreadsheet',
        total: questions.length,
        detectedCount,
        missingCount: questions.length - detectedCount,
      },
    };
  }

  function parseJson(text, fileName) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('File JSON không đúng cú pháp.');
    }

    const arr = Array.isArray(data) ? data : data.questions || data.items || [];
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error('File JSON không chứa danh sách câu hỏi.');
    }

    let detectedCount = 0;
    const questions = arr
      .map((item, idx) => {
        const qText = item.question || item.text || item.title || '';
        const opts = item.options || item.choices || item.answers || [];
        if (!qText || !Array.isArray(opts) || opts.length < 2) return null;

        let correctIndex = null;
        if (typeof item.correctIndex === 'number') {
          correctIndex = item.correctIndex;
        } else if (typeof item.answer === 'string') {
          const up = item.answer.trim().toUpperCase();
          if (LETTERS.includes(up)) {
            correctIndex = LETTERS.indexOf(up);
          } else {
            const found = opts.findIndex((o) => stripAccents(o) === stripAccents(item.answer));
            if (found !== -1) correctIndex = found;
          }
        } else if (typeof item.correct === 'number') {
          correctIndex = item.correct;
        }

        if (correctIndex !== null && correctIndex >= 0 && correctIndex < opts.length) {
          detectedCount++;
        } else {
          correctIndex = null;
        }

        return {
          id: idx + 1,
          originalNumber: idx + 1,
          question: String(qText).trim(),
          options: opts.map((o) => String(o).trim()),
          correctIndex,
          explanation: item.explanation ? String(item.explanation).trim() : '',
          detectionMethod: correctIndex !== null ? 'JSON' : 'Chưa có đáp án',
        };
      })
      .filter(Boolean);

    if (questions.length === 0) {
      throw new Error('Không tìm thấy câu hỏi hợp lệ trong file JSON.');
    }

    return {
      questions,
      meta: {
        fileName,
        sourceType: 'json',
        total: questions.length,
        detectedCount,
        missingCount: questions.length - detectedCount,
      },
    };
  }
})();
