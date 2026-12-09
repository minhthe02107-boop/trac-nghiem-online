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
    if (ext === 'pdf') {
      const buf = await file.arrayBuffer();
      return parsePdf(buf, name);
    }
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
      const buf = await file.arrayBuffer();
      return parseSpreadsheet(buf, name);
    }
    if (ext === 'json') {
      const text = await file.text();
      return parseJson(text, name);
    }
    if (ext === 'txt' || ext === 'md' || ext === 'text') {
      const text = await file.text();
      return parsePlainText(text, name);
    }

    throw new Error(`Định dạng .${ext} chưa được hỗ trợ. Vui lòng dùng .docx, .txt, .md, .xlsx, .csv hoặc .json.`);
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
            for (const row of tableTexts) {
              const line = row.filter(Boolean).join('   ');
              if (line.trim()) {
                items.push({
                  fullText: line,
                  runs: [{ text: line, start: 0, end: line.length, bold: false, underline: false, color: null, highlight: null }],
                });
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
            } else if (rChild.nodeName === 'w:tab') {
              runText += '\t';
            } else if (rChild.nodeName === 'w:br') {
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

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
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

        let bucket = lineBuckets.find((b) => Math.abs(b.y - y) <= 3.5);
        if (!bucket) {
          bucket = { y, parts: [] };
          lineBuckets.push(bucket);
        }
        bucket.parts.push({ x, str, bold: isBold });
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
            const spacer = p.x - prevEndX > 25 ? '   ' : ' ';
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
            color: null,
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

  function parseStructuredItems(items, fileName, sourceType, externalAnswerMap) {
    const questions = [];
    const answerKeyMap = new Map(externalAnswerMap);

    let inAnswerKeySection = false;
    let currentQuestion = null;

    const flushQuestion = () => {
      if (currentQuestion && currentQuestion.options.length >= 2) {
        questions.push(currentQuestion);
      }
      currentQuestion = null;
    };

    for (const item of items) {
      const rawLine = item.fullText;
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      if (/^(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN(?:\s+CHI\s+TIẾT|\s+THAM\s+KHẢO)?|ANSWER\s+KEY|KEY)\s*[:.]?$/i.test(trimmed)) {
        flushQuestion();
        inAnswerKeySection = true;
        continue;
      }

      if (inAnswerKeySection) {
        parseAnswerKeyLine(trimmed, answerKeyMap);
        continue;
      }

      if (currentQuestion && currentQuestion.options.length >= 2) {
        const ansLineMatch = trimmed.match(/^(?:Đáp\s*án(?:\s*đúng)?|Dap\s*an|ĐA|Key|Answer|Correct)\s*[:\-]?\s*([A-H])(?:\b|[.)])/i);
        if (ansLineMatch) {
          currentQuestion.explicitAnswer = ansLineMatch[1].toUpperCase();
          continue;
        }
        const expLineMatch = trimmed.match(/^(?:Giải\s*thích|Giai\s*thich|Hướng\s*dẫn|Explanation|Note)\s*[:\-]\s*(.+)$/i);
        if (expLineMatch) {
          currentQuestion.explanation = expLineMatch[1].trim();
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
        currentQuestion = {
          number: Number(qMatch[1]),
          text: (qMatch[2] || '').trim(),
          options: [],
          explicitAnswer: null,
          explanation: '',
        };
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
        if (currentQuestion.options.length === 0) {
          currentQuestion.text = currentQuestion.text ? `${currentQuestion.text}\n${trimmed}` : trimmed;
        } else {
          const lastOpt = currentQuestion.options[currentQuestion.options.length - 1];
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
      };
    });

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
      },
    };
  }

  function splitMultipleOptionsOnLine(rawLine, runs) {
    const regex = /(?:^|(?:\s{2,}|\t))(\*?)\s*(?:\[([xX✓✔ ])\]\s*)?(?:\(([A-Ha-h])\)|([A-Ha-h])\s*[.)\]:])\s*/g;
    const matches = [];
    let m;
    while ((m = regex.exec(rawLine)) !== null) {
      const letter = (m[3] || m[4]).toUpperCase();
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
        /\((?:đúng|correct|đáp án)\)\s*$/i.test(text) ||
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
      .replace(/\s*\((?:đúng|correct|đáp án)\)\s*$/i, '')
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
      return { answerIndex: tagIdx, detectionMethod: 'Ký hiệu (* / [x])' };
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
