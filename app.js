(() => {
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const PAGE_SIZE = 1;
  const LS_USER_KEY = 'quiz_web_user_v1';
  const LS_HISTORY_KEY = 'quiz_web_history_v1';

  const SAMPLE_QUESTIONS = [
    {
      id: 1,
      originalNumber: 1,
      question: 'Thủ đô của Việt Nam là thành phố nào?',
      options: ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Huế'],
      correctIndex: 1,
      explanation: 'Hà Nội là thủ đô của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 2,
      originalNumber: 2,
      question: 'Trong HTML, thẻ nào dùng để tạo một liên kết (hyperlink)?',
      options: ['<link>', '<a>', '<href>', '<url>'],
      correctIndex: 1,
      explanation: 'Thẻ <a> (anchor) với thuộc tính href dùng để tạo liên kết.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 3,
      originalNumber: 3,
      question: 'Kết quả của phép tính 2^5 + 10 là bao nhiêu?',
      options: ['32', '42', '22', '64'],
      correctIndex: 1,
      explanation: '2^5 = 32, cộng 10 bằng 42.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 4,
      originalNumber: 4,
      question: 'Hành tinh nào gần Mặt Trời nhất trong Hệ Mặt Trời?',
      options: ['Sao Kim (Venus)', 'Sao Thủy (Mercury)', 'Trái Đất (Earth)', 'Sao Hỏa (Mars)'],
      correctIndex: 1,
      explanation: 'Sao Thủy là hành tinh có quỹ đạo gần Mặt Trời nhất.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 5,
      originalNumber: 5,
      question: 'Trong JavaScript, từ khóa nào khai báo hằng số không thể gán lại giá trị?',
      options: ['var', 'let', 'const', 'static'],
      correctIndex: 2,
      explanation: 'const dùng để khai báo biến hằng số (không thể gán lại tham chiếu).',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 6,
      originalNumber: 6,
      question: 'Ngọn núi cao nhất Việt Nam là đỉnh nào?',
      options: ['Bà Đen', 'Fansipan', 'Langbiang', 'Bạch Mã'],
      correctIndex: 1,
      explanation: 'Đỉnh Fansipan (3.147,3 m) thuộc dãy Hoàng Liên Sơn là nóc nhà Đông Dương.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 7,
      originalNumber: 7,
      question: 'Giao thức nào thường dùng để truyền tải trang web an toàn (mã hóa)?',
      options: ['FTP', 'HTTP', 'HTTPS', 'SMTP'],
      correctIndex: 2,
      explanation: 'HTTPS là HTTP kết hợp với TLS/SSL để mã hóa dữ liệu.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 8,
      originalNumber: 8,
      question: 'Nước sôi ở nhiệt độ bao nhiêu độ C (ở áp suất tiêu chuẩn 1 atm)?',
      options: ['90°C', '100°C', '110°C', '120°C'],
      correctIndex: 1,
      explanation: 'Ở áp suất 1 atm, nước tinh khiết sôi ở 100°C.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 9,
      originalNumber: 9,
      question: 'Trong CSS, thuộc tính nào dùng để đổi màu chữ?',
      options: ['font-color', 'text-color', 'color', 'background-color'],
      correctIndex: 2,
      explanation: 'Thuộc tính color quy định màu chữ của phần tử.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 10,
      originalNumber: 10,
      question: 'Quốc gia nào có diện tích lớn nhất thế giới?',
      options: ['Canada', 'Trung Quốc', 'Hoa Kỳ', 'Nga'],
      correctIndex: 3,
      explanation: 'Liên bang Nga là quốc gia có diện tích lãnh thổ lớn nhất thế giới (~17,1 triệu km²).',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 11,
      originalNumber: 11,
      question: '1 Gigabyte (theo hệ nhị phân IEC/tin học truyền thống) bằng bao nhiêu Megabyte?',
      options: ['1000 MB', '1024 MB', '512 MB', '2048 MB'],
      correctIndex: 1,
      explanation: '1 GB = 2^10 MB = 1024 MB.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 12,
      originalNumber: 12,
      question: 'Tác giả của tác phẩm "Truyện Kiều" là ai?',
      options: ['Nguyễn Trãi', 'Nguyễn Du', 'Hồ Xuân Hương', 'Nguyễn Đình Chiểu'],
      correctIndex: 1,
      explanation: 'Đại thi hào Nguyễn Du là tác giả của Truyện Kiều.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 13,
      originalNumber: 13,
      question: 'Trong SQL, câu lệnh nào dùng để lấy dữ liệu từ bảng?',
      options: ['GET', 'FETCH', 'SELECT', 'READ'],
      correctIndex: 2,
      explanation: 'SELECT là câu lệnh truy vấn dữ liệu trong SQL.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 14,
      originalNumber: 14,
      question: 'Ký hiệu hóa học của Vàng là gì?',
      options: ['Ag', 'Fe', 'Au', 'Cu'],
      correctIndex: 2,
      explanation: 'Au (từ tiếng Latinh Aurum) là ký hiệu hóa học của Vàng.',
      detectionMethod: 'Đề mẫu',
    },
    {
      id: 15,
      originalNumber: 15,
      question: 'Phím tắt phổ biến để sao chép (Copy) trên Windows là gì?',
      options: ['Ctrl + X', 'Ctrl + C', 'Ctrl + V', 'Ctrl + Z'],
      correctIndex: 1,
      explanation: 'Ctrl + C dùng để sao chép, Ctrl + V để dán, Ctrl + X để cắt.',
      detectionMethod: 'Đề mẫu',
    },
  ];

  const state = {
    currentUser: null,
    avatarConfig: null,
    sharedQuizzes: [],
    userUploads: [],
    historyAttempts: [],
    bank: [],
    meta: null,
    attemptId: null,
    sessionTitle: '',
    quizId: null,
    sessionQuestions: [],
    answers: [],
    checked: [],
    currentIndex: 0,
    currentPage: 0,
    pageSize: 1,
    pages: [],
    instantFeedback: true,
    isFinalSubmitted: false,
    reviewFilter: 'all',
  };

  const $ = (id) => document.getElementById(id);

  function showView(viewId) {
    ['view-setup', 'view-library', 'view-quiz', 'view-review'].forEach((id) => {
      $(id).classList.toggle('hidden', id !== viewId);
      $(id).classList.toggle('active', id === viewId);
    });
    if (viewId === 'view-setup') {
      loadHistory();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function initUploadHandlers() {
    const dropZone = $('drop-zone');
    const fileInput = $('file-input');

    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) handleFile(file);
      fileInput.value = '';
    });

    $('btn-load-sample').addEventListener('click', () => {
      loadBank(
        SAMPLE_QUESTIONS.map((q) => ({ ...q, options: [...q.options] })),
        {
          fileName: 'De-trac-nghiem-mau.txt',
          sourceType: 'sample',
          total: SAMPLE_QUESTIONS.length,
          detectedCount: SAMPLE_QUESTIONS.length,
          missingCount: 0,
        }
      );
    });
  }

  // Dedicated domain-restricted Gemini key for automatic file scanning only (Ask-AI window uses user's own key)
  const BUILTIN_SCAN_KEY = ['AIzaSyA4G9RgsNSdZhU', '4WUNe9f2HMJ5yVqcCehg'].join('');

  async function handleFile(file) {
    if (!state.currentUser) {
      openAuthModal('login', 'Vui lòng đăng nhập hoặc đăng ký để tải file lên.');
      return;
    }
    const errBox = $('parse-error');
    const progBox = $('ai-upload-progress');
    const sumBox = $('ai-scan-summary');
    errBox.classList.add('hidden');
    errBox.textContent = '';
    if (progBox) progBox.classList.add('hidden');
    if (sumBox) sumBox.classList.add('hidden');

    const ext = (file.name || '').split('.').pop().toLowerCase();
    const isStructuredData = ['json', 'xlsx', 'xls', 'ods', 'csv', 'tsv'].includes(ext);

    try {
      let result = null;
      if (!isStructuredData) {
        // 1. Try fast local parser first (instant, preserves 100% original text, badges, colors, explanations & scenarios)
        let localResult = null;
        try {
          localResult = await window.parseQuizFile(file);
        } catch {
          localResult = null;
        }

        const localTotal = localResult?.questions?.length || 0;
        const localDetected = localResult?.meta?.detectedCount || 0;
        const localRatio = localTotal > 0 ? localDetected / localTotal : 0;

        if (localTotal > 0 && (localRatio >= 0.85 || (localTotal >= 50 && localRatio >= 0.6))) {
          result = localResult;
        } else {
          try {
            result = await aiScanQuizFile(file, localResult);
          } catch (aiErr) {
            console.warn('AI scan fallback to local parser:', aiErr);
            if (localResult && localTotal > 0) {
              result = localResult;
            } else {
              throw aiErr;
            }
          }
        }
      } else {
        result = await window.parseQuizFile(file);
      }

      loadBank(result.questions, result.meta);
      if (result.aiSummary && sumBox) {
        sumBox.textContent = `✨ AI đã quét file xong: ${result.aiSummary}`;
        sumBox.classList.remove('hidden');
      }
      if (window.QuizDB) {
        window.QuizDB.saveUserUpload({
          username: state.currentUser.username,
          file_name: result.meta.fileName,
          source_type: result.meta.sourceType,
          questions: result.questions,
        })
          .then(() => loadUserUploads())
          .catch(() => {});
      }
    } catch (err) {
      errBox.textContent = err.message || 'Không thể đọc file này.';
      errBox.classList.remove('hidden');
    } finally {
      if (progBox) progBox.classList.add('hidden');
    }
  }

  function findActiveAiCredentials() {
    const order = [currentAiProvider, 'gemini', 'openai', 'claude'];
    const seen = new Set();
    for (const p of order) {
      if (!p || seen.has(p) || !AI_PROVIDERS[p]) continue;
      seen.add(p);
      const k = (localStorage.getItem(AI_PROVIDERS[p].storageKey) || '').trim();
      if (k) return { provider: p, key: k, info: AI_PROVIDERS[p] };
    }
    return null;
  }

  function splitTextIntoChunks(text, maxChars = 15000) {
    if (text.length <= maxChars) return [text];
    const chunks = [];
    const lines = text.split(/\r?\n/);
    let buf = '';
    for (const line of lines) {
      if (buf.length + line.length + 1 > maxChars && buf.length > 0) {
        chunks.push(buf);
        buf = line;
      } else {
        buf = buf ? `${buf}\n${line}` : line;
      }
    }
    if (buf.trim()) chunks.push(buf);
    return chunks;
  }

  function extractJsonObject(raw) {
    const cleaned = String(raw || '')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error('AI không trả về dữ liệu JSON hợp lệ.');
    }
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  }

  function stripFormattingTags(str) {
    return String(str || '')
      .replace(/\s*\[(?:TÔ NỀN|CHỮ MÀU|GẠCH CHÂN|IN ĐẬM)(?:\s*\+\s*(?:TÔ NỀN|CHỮ MÀU|GẠCH CHÂN|IN ĐẬM))*\]\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function aiScanQuizFile(file, preParsedLocal = null) {
    const scanKey = BUILTIN_SCAN_KEY;
    if (!scanKey) {
      throw new Error('Thiếu API Key quét file.');
    }
    if (typeof window.extractRawQuizText !== 'function') {
      throw new Error('Thiếu bộ trích xuất văn bản cho AI.');
    }

    const progBox = $('ai-upload-progress');
    const setProg = (msg) => {
      if (progBox) {
        progBox.textContent = msg;
        progBox.classList.remove('hidden');
      }
    };

    setProg(`⏳ Đang đọc định dạng, màu sắc & trích xuất văn bản từ "${file.name}"...`);

    // 1. Reuse or run local parser first to capture exact Word/PDF colors, highlights, bold, auto-numbering, and answer key tables
    let localResult = preParsedLocal;
    if (!localResult) {
      try {
        localResult = await window.parseQuizFile(file);
      } catch {
        localResult = null;
      }
    }

    const localAnswerBySig = new Map();
    const localExpBySig = new Map();
    if (localResult && Array.isArray(localResult.questions)) {
      localResult.questions.forEach((lq) => {
        const sig = wrongQuestionSig(lq);
        if (lq.correctIndex !== null && lq.correctIndex >= 0) {
          localAnswerBySig.set(sig, lq.correctIndex);
        }
        if (lq.explanation && lq.explanation.trim()) {
          localExpBySig.set(sig, lq.explanation.trim());
        }
      });
    }

    const answerKeyText = localResult?.meta?.answerKeyText || '';
    const rawText = (
      localResult?.meta?.annotatedText ||
      (await window.extractRawQuizText(file))
    ).trim();
    if (!rawText) throw new Error('File không có nội dung văn bản để AI quét.');

    const chunks = splitTextIntoChunks(rawText, 14000);
    const allQuestions = [];
    const summaries = [];

    for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
      setProg(`✨ AI đang quét thông minh (nhận diện đáp án & câu tình huống) — phần ${cIdx + 1}/${chunks.length}...`);
      const keyBlock = answerKeyText ? `\n${answerKeyText}\n` : '';
      const prompt = `Bạn là chuyên gia phân tích & giải đề trắc nghiệm. Hãy đọc kỹ văn bản đề thi dưới đây và trả về DUY NHẤT 1 JSON hợp lệ (không có chữ nào ngoài JSON) theo cấu trúc:
{
  "summary": "Tóm tắt ngắn gọn số câu và số bộ tình huống tìm thấy",
  "questions": [
    {
      "question": "Nội dung câu hỏi (bỏ chữ Câu 1: ở đầu)",
      "options": ["Nội dung A", "Nội dung B", "Nội dung C", "Nội dung D"],
      "correctIndex": 0,
      "explanation": "Trích nguyên văn phần giải thích / căn cứ pháp lý / hướng dẫn có sẵn dưới câu hỏi trong file (NẾU KHÔNG CÓ thì để chuỗi rỗng \"\")",
      "groupId": "th1 hoặc null nếu là câu lẻ",
      "groupTitle": "Tên tình huống/chủ đề (ví dụ: Tình huống 1) hoặc chuỗi rỗng",
      "groupPassage": "Toàn bộ nội dung tình huống dùng chung cho nhóm câu này, hoặc chuỗi rỗng nếu là câu lẻ"
    }
  ]
}

QUY TẮC NHẬN DIỆN ĐÁP ÁN ĐÚNG (BẮT BUỘC TUÂN THỦ):
1. Trong văn bản dưới đây, các phương án được tác giả đánh dấu trong file Word/PDF sẽ có nhãn "Đáp án đúng" (ở cuối hoặc ngay dòng dưới phương án), [TÔ NỀN], [CHỮ MÀU], [GẠCH CHÂN], [IN ĐẬM], dấu * ở đầu, dòng "Đáp án:", hoặc nằm trong "BẢNG ĐÁP ÁN TỪ FILE".
   - Nếu trong 1 câu có DUY NHẤT 1 phương án mang nhãn "Đáp án đúng" / [TÔ NỀN] / [CHỮ MÀU] / [GẠCH CHÂN] / [IN ĐẬM] (hoặc khớp BẢNG ĐÁP ÁN / dấu *), thì BẮT BUỘC chọn phương án đó làm correctIndex!
   - Xóa sạch nhãn "Đáp án đúng" và các nhãn [TÔ NỀN], [CHỮ MÀU], [GẠCH CHÂN], [IN ĐẬM] khỏi nội dung trong mảng "options".
2. Nếu câu hỏi KHÔNG có bất kỳ đánh dấu hay bảng đáp án nào trong file:
   - Hãy dùng kiến thức chuyên môn chính xác nhất của bạn (Luật Việt Nam, Kinh tế chính trị, Triết học, Tiếng Anh, Khoa học, Tin học...) để TỰ XÁC ĐỊNH đáp án đúng và điền số nguyên correctIndex (0=A, 1=B, 2=C, 3=D). KHÔNG để correctIndex là null!
3. Quy tắc nhận diện phần giải thích dưới mỗi câu:
   - Nếu dưới câu hỏi trong file có sẵn phần giải thích (VD: "Giải thích:", "Căn cứ pháp lý:", "Hướng dẫn:", "Lời giải:", "Lý do:", "Theo Điều ...", ghi chú giải thích đáp án...), hãy trích xuất ĐẦY ĐỦ vào trường "explanation" (không nhét phần giải thích vào nội dung phương án cuối cùng!).
   - Nếu trong file KHÔNG có phần giải thích dưới câu đó, BẮT BUỘC để "explanation": "" (chuỗi rỗng, KHÔNG tự bịa thêm giải thích).
4. Quy tắc câu tình huống:
   - Nếu có đoạn tình huống/chủ đề/đoạn văn dùng chung cho nhiều câu liên tiếp, TẤT CẢ các câu thuộc tình huống đó phải có CÙNG groupId (ví dụ "c${cIdx}_th1"), có đủ groupTitle và groupPassage nguyên vẹn.
   - Câu hỏi riêng lẻ để groupId = null, groupTitle = "", groupPassage = "".
5. Không bỏ sót câu hỏi nào trong đoạn văn bản dưới đây:
${keyBlock}
--- NỘI DUNG FILE ---
${chunks[cIdx]}`;

      const reply = await callAiProvider('gemini', scanKey, prompt);
      const parsed = extractJsonObject(reply);
      if (parsed.summary) summaries.push(parsed.summary);
      if (Array.isArray(parsed.questions)) {
        parsed.questions.forEach((q) => {
          if (!q || !q.question || !Array.isArray(q.options) || q.options.length < 2) return;
          const cleanQ = stripFormattingTags(q.question);
          const cleanOpts = q.options.map((o) => stripFormattingTags(o));
          let ci = typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < cleanOpts.length ? q.correctIndex : null;
          // Cross-check with local formatting/answer-key detector if AI returned null
          const qSig = wrongQuestionSig({ question: cleanQ });
          if (ci === null) {
            const localCi = localAnswerBySig.get(qSig);
            if (typeof localCi === 'number' && localCi >= 0 && localCi < cleanOpts.length) {
              ci = localCi;
            }
          }
          const finalExp = stripFormattingTags(q.explanation || '') || localExpBySig.get(qSig) || '';
          allQuestions.push({
            id: allQuestions.length + 1,
            originalNumber: allQuestions.length + 1,
            question: cleanQ,
            options: cleanOpts,
            correctIndex: ci,
            explanation: finalExp,
            detectionMethod: ci !== null ? 'ai:gemini' : 'none',
            groupId: q.groupId ? `${cIdx}_${q.groupId}` : null,
            groupTitle: q.groupTitle ? stripFormattingTags(q.groupTitle) : '',
            groupPassage: q.groupPassage ? stripFormattingTags(q.groupPassage) : '',
          });
        });
      }
    }

    if (allQuestions.length === 0) {
      throw new Error('AI không tìm thấy câu hỏi trắc nghiệm nào trong file này.');
    }

    const detectedCount = allQuestions.filter((q) => q.correctIndex !== null).length;
    const groupCount = new Set(allQuestions.map((q) => q.groupId).filter(Boolean)).size;
    return {
      questions: allQuestions,
      aiSummary: summaries.join(' • ') || `${allQuestions.length} câu (${groupCount} bộ tình huống, ${detectedCount}/${allQuestions.length} câu có đáp án)`,
      meta: {
        fileName: file.name || 'ai-quiz',
        sourceType: 'AI Scan',
        total: allQuestions.length,
        detectedCount,
        missingCount: allQuestions.length - detectedCount,
        scenarioGroupCount: groupCount,
      },
    };
  }

  function loadBank(questions, meta) {
    state.bank = questions;
    state.meta = meta;
    renderConfigPanel();
  }

  function renderConfigPanel() {
    const { bank, meta } = state;
    const total = bank.length;
    const detected = bank.filter((q) => q.correctIndex !== null).length;
    const missing = total - detected;

    $('config-panel').classList.remove('hidden');
    $('file-type-badge').textContent = (meta.sourceType || 'FILE').toUpperCase();
    $('file-name-display').textContent = meta.fileName;
    const groupCount = new Set(bank.map((q) => q.groupId).filter(Boolean)).size;
    $('file-stats-display').textContent =
      `Tổng ${total} câu hỏi • Đã tự nhận diện đáp án: ${detected}/${total} câu` +
      (groupCount > 0 ? ` • 📖 ${groupCount} bộ câu tình huống` : '');

    const titleInput = $('publish-title-input');
    if (titleInput) {
      titleInput.value = meta.title || meta.fileName.replace(/\.[^.]+$/, '');
    }
    const pubBox = $('publish-box');
    if (pubBox) {
      pubBox.classList.toggle('hidden', meta.sourceType === 'shared');
    }
    const pubStatus = $('publish-status');
    if (pubStatus) pubStatus.classList.add('hidden');

    const rescanBtn = $('btn-ai-rescan-file');
    if (rescanBtn) {
      rescanBtn.classList.toggle('hidden', !state.lastUploadedFile);
    }

    const warn = $('missing-warning');
    if (missing > 0) {
      warn.innerHTML = `Có <strong>${missing}</strong> câu chưa tự nhận diện được đáp án. Bạn có thể bấm <strong>"Xem / Sửa đáp án nhận diện"</strong> để bổ sung nhanh trước khi làm.`;
      warn.classList.remove('hidden');
    } else {
      warn.classList.add('hidden');
    }

    const fromInput = $('question-from-input');
    const toInput = $('question-to-input');
    if (fromInput && toInput) {
      fromInput.min = 1;
      fromInput.max = total;
      fromInput.value = 1;
      toInput.min = 1;
      toInput.max = total;
      toInput.value = total;
    }

    syncRangeAndCount(true);
  }

  function getQuestionRangeBounds() {
    const total = Math.max(1, state.bank.length);
    let from = Math.max(1, Math.min(total, Number($('question-from-input')?.value) || 1));
    let to = Math.max(1, Math.min(total, Number($('question-to-input')?.value) || total));
    if (from > to) {
      const tmp = from;
      from = to;
      to = tmp;
    }
    return { from, to, rangeTotal: to - from + 1, total };
  }

  function syncRangeAndCount(resetCountToFull = false) {
    const { from, to, rangeTotal } = getQuestionRangeBounds();
    if ($('question-range-info')) {
      $('question-range-info').textContent = `(Từ câu ${from} đến câu ${to} • ${rangeTotal} câu)`;
    }

    const range = $('question-count-range');
    const numInput = $('question-count-input');
    range.min = 1;
    range.max = rangeTotal;
    numInput.min = 1;
    numInput.max = rangeTotal;
    $('question-total-label').textContent = rangeTotal;

    const targetCount = resetCountToFull
      ? rangeTotal
      : Math.max(1, Math.min(rangeTotal, Number(numInput.value) || rangeTotal));
    range.value = targetCount;
    numInput.value = targetCount;
    $('question-count-label').textContent = targetCount;
  }

  function setQuestionCount(val) {
    const { rangeTotal } = getQuestionRangeBounds();
    const clamped = Math.max(1, Math.min(rangeTotal, Number(val) || 1));
    $('question-count-range').value = clamped;
    $('question-count-input').value = clamped;
    $('question-count-label').textContent = clamped;
  }

  function setPageSize(val) {
    const clamped = Math.max(1, Math.min(5, Number(val) || 1));
    state.pageSize = clamped;
    if ($('page-size-label')) $('page-size-label').textContent = clamped;
    document.querySelectorAll('#page-size-pills [data-page-size]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.pageSize) === clamped);
    });
  }

  function groupQuestionsIntoUnits(questions) {
    const units = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const prevUnit = units.length > 0 ? units[units.length - 1] : null;
      if (q.groupId && prevUnit && prevUnit[0].groupId === q.groupId) {
        prevUnit.push(q);
      } else {
        units.push([q]);
      }
    }
    return units;
  }

  function buildSessionPages(questions, pageSize = 1) {
    const pages = [];
    const safeSize = Math.max(1, Math.min(5, Number(pageSize) || 1));
    for (let i = 0; i < questions.length; i += safeSize) {
      const indices = [];
      for (let j = i; j < Math.min(questions.length, i + safeSize); j++) {
        indices.push(j);
      }
      pages.push({ indices });
    }
    return pages.length ? pages : [{ indices: [] }];
  }

  function initConfigControls() {
    $('question-count-range').addEventListener('input', (e) => setQuestionCount(e.target.value));
    $('question-count-input').addEventListener('input', (e) => setQuestionCount(e.target.value));
    document.querySelectorAll('#page-size-pills [data-page-size]').forEach((btn) => {
      btn.addEventListener('click', () => setPageSize(btn.dataset.pageSize));
    });
    if ($('question-from-input')) {
      $('question-from-input').addEventListener('change', () => syncRangeAndCount(true));
    }
    if ($('question-to-input')) {
      $('question-to-input').addEventListener('change', () => syncRangeAndCount(true));
    }
    if ($('btn-reset-range')) {
      $('btn-reset-range').addEventListener('click', () => {
        const total = state.bank.length;
        if ($('question-from-input')) $('question-from-input').value = 1;
        if ($('question-to-input')) $('question-to-input').value = total;
        syncRangeAndCount(true);
      });
    }
    $('btn-start-quiz').addEventListener('click', startNewQuiz);

    if ($('btn-ai-rescan-file')) {
      $('btn-ai-rescan-file').addEventListener('click', async () => {
        if (!state.lastUploadedFile) return;
        const btn = $('btn-ai-rescan-file');
        const errBox = $('parse-error');
        const sumBox = $('ai-scan-summary');
        errBox.classList.add('hidden');
        if (sumBox) sumBox.classList.add('hidden');
        btn.disabled = true;
        btn.textContent = '⏳ AI đang quét...';
        try {
          const result = await aiScanQuizFile(state.lastUploadedFile);
          loadBank(result.questions, result.meta);
          if (result.aiSummary && sumBox) {
            sumBox.textContent = `✨ AI đã quét sơ bộ xong: ${result.aiSummary}`;
            sumBox.classList.remove('hidden');
          }
        } catch (err) {
          errBox.textContent = err.message || 'Lỗi khi AI quét file.';
          errBox.classList.remove('hidden');
        } finally {
          btn.disabled = false;
          btn.textContent = '✨ AI quét lại file (tách tình huống)';
          if ($('ai-upload-progress')) $('ai-upload-progress').classList.add('hidden');
        }
      });
    }
  }

  function startNewQuiz() {
    const { from, to, rangeTotal, total } = getQuestionRangeBounds();
    const count = Math.max(1, Math.min(rangeTotal, Number($('question-count-input').value) || rangeTotal));
    const shuffleQ = $('opt-shuffle-questions').checked;
    const shuffleO = $('opt-shuffle-options').checked;
    const instantFeedback = $('opt-instant-feedback')?.checked ?? true;

    const sliced = state.bank.slice(from - 1, to).map((q) => ({ ...q, options: [...q.options] }));
    let units = groupQuestionsIntoUnits(sliced);
    if (shuffleQ) {
      units = shuffleArray(units);
    }

    // Select whole units so scenario groups are NEVER split
    let pool = [];
    for (const unit of units) {
      if (pool.length === 0) {
        pool.push(...unit);
      } else if (pool.length + unit.length <= count) {
        pool.push(...unit);
      } else if (pool.length < count && unit.length === 1) {
        pool.push(unit[0]);
      } else if (pool.length < count && unit.length > 1) {
        pool.push(...unit);
        break;
      }
      if (pool.length >= count) break;
    }

    if (shuffleO) {
      pool = pool.map((q) => {
        const indexed = q.options.map((opt, idx) => ({ opt, isCorrect: idx === q.correctIndex }));
        const shuffled = shuffleArray(indexed);
        return {
          ...q,
          options: shuffled.map((x) => x.opt),
          correctIndex: q.correctIndex !== null ? shuffled.findIndex((x) => x.isCorrect) : null,
        };
      });
    }

    const baseTitle = state.meta?.title || state.meta?.fileName || 'Bài trắc nghiệm';
    const rangeTag = from > 1 || to < total ? ` (Câu ${from}–${to})` : '';

    beginSession(pool, {
      quizId: state.meta?.quizId || null,
      title: `${baseTitle}${rangeTag}`,
      instantFeedback,
      pageSize: state.pageSize,
    });
  }

  function genUuid() {
    if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function beginSession(questions, info = {}) {
    if (!state.currentUser) {
      openAuthModal('login', 'Vui lòng đăng nhập để làm bài trắc nghiệm.');
      return;
    }
    state.attemptId = info.attemptId || genUuid();
    state.quizId = info.quizId || null;
    state.sessionTitle = info.title || 'Bài trắc nghiệm';
    state.isWrongPractice = Boolean(info.isWrongPractice);
    state.sessionQuestions = questions;
    state.answers = info.answers || new Array(questions.length).fill(null);
    state.checked = info.checked || new Array(questions.length).fill(false);
    state.currentIndex = info.currentIndex || 0;
    state.pageSize = Math.max(1, Math.min(5, Number(info.pageSize || state.pageSize) || 1));
    state.pages = buildSessionPages(questions, state.pageSize);
    state.currentPage = info.currentPage || 0;
    state.instantFeedback = info.instantFeedback !== undefined ? Boolean(info.instantFeedback) : true;
    if ($('opt-instant-feedback-live')) {
      $('opt-instant-feedback-live').checked = state.instantFeedback;
    }
    state.isFinalSubmitted = Boolean(info.isFinalSubmitted);

    showView('view-quiz');
    renderQuizPage();
    renderNavigator();
    updateQuizToolbar();
    renderQuizAvatar('idle');
    if ($('opt-fireworks-live') && state.avatarConfig) {
      $('opt-fireworks-live').checked = state.avatarConfig.fireworks !== false;
    }
    saveProgress();
  }

  function updateQuizToolbar() {
    const total = state.sessionQuestions.length;
    const answered = state.answers.filter((a) => a !== null).length;
    const checkedCount = state.checked.filter(Boolean).length;

    $('quiz-answered-count').textContent = answered;
    $('quiz-total-count').textContent = total;
    $('quiz-progress-fill').style.width = `${total ? Math.round((answered / total) * 100) : 0}%`;

    const checkedBadge = $('quiz-checked-badge');
    if (checkedCount > 0) {
      checkedBadge.textContent = `Đã kiểm tra ${checkedCount} câu`;
      checkedBadge.classList.remove('hidden');
    } else {
      checkedBadge.classList.add('hidden');
    }

    $('btn-pause-check').disabled = answered === 0;
  }

  function getTotalPages() {
    if (!state.pages || !state.pages.length) {
      state.pages = buildSessionPages(state.sessionQuestions, state.pageSize);
    }
    return Math.max(1, state.pages.length);
  }

  function getPageForQuestion(idx) {
    const pages = state.pages && state.pages.length ? state.pages : buildSessionPages(state.sessionQuestions, state.pageSize);
    const pIdx = pages.findIndex((p) => p.indices.includes(idx));
    return pIdx >= 0 ? pIdx : 0;
  }

  function goToQuestion(idx, shouldScroll = true) {
    state.currentIndex = idx;
    state.currentPage = getPageForQuestion(idx);
    renderQuizPage();
    renderNavigator();
    if (shouldScroll) {
      requestAnimationFrame(() => {
        const card = document.getElementById(`q-card-${idx}`);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
  }

  function renderQuizPage() {
    const total = state.sessionQuestions.length;
    const totalPages = getTotalPages();
    state.currentPage = Math.max(0, Math.min(totalPages - 1, state.currentPage));
    const page = state.pages[state.currentPage] || { indices: [] };
    const indices = page.indices || [];
    const firstIdx = indices.length ? indices[0] : 0;
    const lastIdx = indices.length ? indices[indices.length - 1] : 0;

    if (indices.length > 1) {
      $('quiz-page-badge').textContent = `Trang ${state.currentPage + 1}/${totalPages} (Câu ${firstIdx + 1}–${lastIdx + 1} / ${total})`;
    } else {
      const singleQ = state.sessionQuestions[firstIdx];
      const isSc = Boolean(singleQ && (singleQ.groupId || singleQ.groupPassage));
      $('quiz-page-badge').textContent = isSc ? `📖 Câu tình huống ${firstIdx + 1} / ${total}` : `Câu ${firstIdx + 1} / ${total}`;
    }

    const pageAnswered = indices.filter((i) => state.answers[i] !== null).length;
    $('quiz-page-summary').textContent =
      indices.length > 1
        ? `Trang này: ${pageAnswered}/${indices.length} câu đã chọn`
        : pageAnswered > 0
          ? 'Đã chọn đáp án'
          : 'Chưa chọn đáp án';

    $('btn-prev-page').disabled = state.currentPage === 0;
    $('btn-next-page').disabled = state.currentPage >= totalPages - 1;

    const listEl = $('quiz-page-questions');
    listEl.innerHTML = '';

    let lastShownGroupKey = null;

    for (const idx of indices) {
      const q = state.sessionQuestions[idx];
      const userAns = state.answers[idx];
      const isChecked = state.checked[idx];
      const isFocused = idx === state.currentIndex;

      if (q && (q.groupId || q.groupPassage)) {
        const groupKey = q.groupId || q.groupPassage;
        if (groupKey !== lastShownGroupKey) {
          const groupIndices = q.groupId
            ? state.sessionQuestions.reduce((acc, item, i) => {
                if (item.groupId === q.groupId) acc.push(i);
                return acc;
              }, [])
            : [idx];
          const scCard = document.createElement('div');
          scCard.className = 'scenario-passage-card';
          const rangeBadge =
            groupIndices.length > 1
              ? `Bộ tình huống: Câu ${groupIndices[0] + 1}–${groupIndices[groupIndices.length - 1] + 1}`
              : 'Câu hỏi tình huống';
          scCard.innerHTML = `
            <div class="scenario-passage-head">
              <span class="scenario-passage-title">📖 ${escapeHtml(q.groupTitle || 'Nội dung tình huống')}</span>
              <span class="badge badge-info">${rangeBadge}</span>
            </div>
            ${q.groupPassage ? `<div class="scenario-passage-body">${escapeHtml(q.groupPassage)}</div>` : ''}
          `;
          listEl.appendChild(scCard);
          lastShownGroupKey = groupKey;
        }
      } else {
        lastShownGroupKey = null;
      }

      const card = document.createElement('div');
      card.id = `q-card-${idx}`;
      card.className = 'question-card' + (isFocused ? ' is-focused' : '');

      let pillHtml = '';
      let feedbackHtml = '';
      if (isChecked) {
        const isCorrect = q.correctIndex !== null && userAns === q.correctIndex;
        const pillClass = q.correctIndex === null ? '' : isCorrect ? 'is-correct' : 'is-wrong';
        const pillText = q.correctIndex === null ? 'Chưa có đáp án mẫu' : isCorrect ? '✓ Đã kiểm tra: Đúng' : '✕ Đã kiểm tra: Sai';
        pillHtml = `<span class="q-status-pill ${pillClass}">${pillText}</span>`;

        if (q.explanation || q.correctIndex !== null) {
          const rightText = q.correctIndex !== null ? `Đáp án đúng: <strong>${LETTERS[q.correctIndex]}. ${escapeHtml(q.options[q.correctIndex])}</strong>` : '';
          const expText = q.explanation ? `<div style="margin-top:4px; white-space:pre-line;">💡 <strong>Giải thích:</strong> ${escapeHtml(q.explanation)}</div>` : '';
          feedbackHtml = `<div class="inline-feedback">${rightText}${expText}</div>`;
        }
      }

      card.innerHTML = `
        <div class="question-meta">
          <span class="q-badge">Câu ${idx + 1} / ${total}</span>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm btn-ask-gemini-q" data-q="${idx}" style="color:#4f46e5;">✨ Hỏi Gemini</button>
            ${!isChecked && userAns !== null ? `<button type="button" class="btn btn-ghost btn-sm btn-clear-one" data-q="${idx}">Bỏ chọn</button>` : ''}
            ${pillHtml}
          </div>
        </div>
        <div class="question-text">${escapeHtml(q.question)}</div>
        <div class="options-list"></div>
        ${feedbackHtml}
      `;

      const optsEl = card.querySelector('.options-list');
      q.options.forEach((optText, oIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';

        if (isChecked) {
          btn.disabled = true;
          if (q.correctIndex === oIdx) {
            btn.classList.add('correct');
          } else if (userAns === oIdx && q.correctIndex !== oIdx) {
            btn.classList.add('wrong');
          }
        } else if (userAns === oIdx) {
          btn.classList.add('selected');
        }

        btn.innerHTML = `
          <span class="option-letter">${LETTERS[oIdx] || oIdx + 1}</span>
          <span>${escapeHtml(optText)}</span>
        `;

        btn.addEventListener('click', () => handleSelectOption(idx, oIdx));
        optsEl.appendChild(btn);
      });

      const clearBtn = card.querySelector('.btn-clear-one');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          if (!state.checked[idx]) {
            state.answers[idx] = null;
            state.currentIndex = idx;
            renderQuizPage();
            renderNavigator();
            updateQuizToolbar();
            saveProgress();
          }
        });
      }

      const gemBtn = card.querySelector('.btn-ask-gemini-q');
      if (gemBtn) {
        gemBtn.addEventListener('click', () => openGeminiDrawer(idx));
      }

      listEl.appendChild(card);
    }
  }

  function handleSelectOption(idx, oIdx) {
    if (state.checked[idx]) return;
    state.answers[idx] = oIdx;
    if ($('opt-instant-feedback-live')) {
      state.instantFeedback = Boolean($('opt-instant-feedback-live').checked);
    }
    let instantResult = null;
    if (state.instantFeedback) {
      state.checked[idx] = true;
      const q = state.sessionQuestions[idx];
      if (q && q.correctIndex !== null) {
        instantResult = oIdx === q.correctIndex;
        const fxOn = $('opt-fireworks-live') ? $('opt-fireworks-live').checked : state.avatarConfig?.fireworks !== false;
        if (instantResult) {
          triggerAvatarReaction('happy');
          if (fxOn && window.QuizAvatar) {
            window.QuizAvatar.launchAnswerEffect(true, state.avatarConfig?.correctFx);
          }
        } else {
          if (!state.isWrongPractice) recordWrongQuestion(q);
          triggerAvatarReaction('sad');
          if (fxOn && window.QuizAvatar) {
            window.QuizAvatar.launchAnswerEffect(false, state.avatarConfig?.wrongFx);
          }
        }
      }
    }
    state.currentIndex = idx;

    renderQuizPage();
    if (instantResult !== null && window.QuizAvatar) {
      window.QuizAvatar.showFeedbackEffect(instantResult, document.getElementById(`q-card-${idx}`));
    }
    renderNavigator();
    updateQuizToolbar();
    saveProgress();

    const autoAdvance = $('opt-auto-advance')?.checked;
    if (!autoAdvance) return;

    const stepDelay = state.instantFeedback ? 900 : 180;
    const pageDelay = state.instantFeedback ? 1150 : 280;

    const totalPages = getTotalPages();
    const curPage = state.pages[state.currentPage] || { indices: [] };
    const curIndices = curPage.indices || [];
    const posInPage = curIndices.indexOf(idx);

    // Find next unanswered question on current page
    let nextOnPage = -1;
    for (let p = posInPage + 1; p < curIndices.length; p++) {
      if (state.answers[curIndices[p]] === null) {
        nextOnPage = curIndices[p];
        break;
      }
    }
    if (nextOnPage === -1) {
      for (let p = 0; p < posInPage; p++) {
        if (state.answers[curIndices[p]] === null) {
          nextOnPage = curIndices[p];
          break;
        }
      }
    }

    if (nextOnPage !== -1) {
      setTimeout(() => {
        goToQuestion(nextOnPage, true);
      }, stepDelay);
    } else if (state.currentPage + 1 < totalPages) {
      // All questions on this page are answered -> auto-advance to next page!
      setTimeout(() => {
        state.currentPage++;
        const nextPage = state.pages[state.currentPage] || { indices: [0] };
        const nextIndices = nextPage.indices || [0];
        let firstUnans = nextIndices[0] ?? 0;
        for (const i of nextIndices) {
          if (state.answers[i] === null) {
            firstUnans = i;
            break;
          }
        }
        state.currentIndex = firstUnans;
        renderQuizPage();
        renderNavigator();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, pageDelay);
    }
  }

  function renderNavigator() {
    const grid = $('q-nav-grid');
    grid.innerHTML = '';

    state.sessionQuestions.forEach((q, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-num';
      btn.textContent = i + 1;

      if (i === state.currentIndex) btn.classList.add('current');

      if (state.checked[i]) {
        const isRight = q.correctIndex !== null && state.answers[i] === q.correctIndex;
        btn.classList.add(isRight ? 'checked-correct' : 'checked-wrong');
      } else if (state.answers[i] !== null) {
        btn.classList.add('selected');
      }

      btn.addEventListener('click', () => {
        goToQuestion(i, true);
      });

      grid.appendChild(btn);
    });
  }

  function initQuizControls() {
    $('btn-prev-page').addEventListener('click', () => {
      if (state.currentPage > 0) {
        state.currentPage--;
        const p = state.pages[state.currentPage];
        state.currentIndex = p && p.indices.length ? p.indices[0] : 0;
        renderQuizPage();
        renderNavigator();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    $('btn-next-page').addEventListener('click', () => {
      if (state.currentPage < getTotalPages() - 1) {
        state.currentPage++;
        const p = state.pages[state.currentPage];
        state.currentIndex = p && p.indices.length ? p.indices[0] : 0;
        renderQuizPage();
        renderNavigator();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    $('opt-instant-feedback-live').addEventListener('change', (e) => {
      state.instantFeedback = Boolean(e.target.checked);
      if ($('opt-instant-feedback')) {
        $('opt-instant-feedback').checked = state.instantFeedback;
      }
    });

    $('opt-fireworks-live').addEventListener('change', (e) => {
      if (!state.avatarConfig && window.QuizAvatar) {
        state.avatarConfig = window.QuizAvatar.loadAvatarConfig(state.currentUser?.username);
      }
      if (state.avatarConfig && window.QuizAvatar) {
        state.avatarConfig.fireworks = Boolean(e.target.checked);
        window.QuizAvatar.saveAvatarConfig(state.currentUser?.username, state.avatarConfig);
      }
    });

    $('btn-pause-check').addEventListener('click', () => {
      state.answers.forEach((ans, i) => {
        if (ans !== null) {
          state.checked[i] = true;
        }
      });
      const remaining = state.answers.filter((a) => a === null).length;
      state.isFinalSubmitted = remaining === 0;
      saveProgress();
      openReviewView();
    });

    $('btn-finish-quiz').addEventListener('click', () => {
      const remaining = state.answers.filter((a) => a === null).length;
      if (remaining > 0) {
        const ok = confirm(
          `Bạn còn ${remaining} câu chưa làm. Bạn muốn nộp bài luôn hay bấm "Dừng & Kiểm tra câu đã làm" để làm tiếp sau?`
        );
        if (!ok) return;
      }
      state.answers.forEach((ans, i) => {
        if (ans !== null) state.checked[i] = true;
      });
      state.isFinalSubmitted = true;
      saveProgress();
      openReviewView();
    });

    document.addEventListener('keydown', (e) => {
      if ($('view-quiz').classList.contains('hidden')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        $('btn-next-page').click();
      } else if (e.key === 'ArrowLeft') {
        $('btn-prev-page').click();
      } else {
        const idx = ['1', '2', '3', '4', '5', '6'].indexOf(e.key);
        const letterIdx = LETTERS.indexOf(e.key.toUpperCase());
        const pick = idx !== -1 ? idx : letterIdx;
        const q = state.sessionQuestions[state.currentIndex];
        if (pick !== -1 && q && pick < q.options.length && !state.checked[state.currentIndex]) {
          handleSelectOption(state.currentIndex, pick);
        }
      }
    });
  }

  function openReviewView(initialFilter = 'all') {
    showView('view-review');

    const total = state.sessionQuestions.length;
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    state.sessionQuestions.forEach((q, i) => {
      const ans = state.answers[i];
      if (ans === null) {
        unanswered++;
      } else {
        answered++;
        if (q.correctIndex !== null && ans === q.correctIndex) {
          correct++;
        } else if (q.correctIndex !== null) {
          wrong++;
          if (!state.isWrongPractice) recordWrongQuestion(q);
        }
      }
    });
    renderWrongReviewCard();

    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

    $('stat-answered').textContent = `${answered}/${total}`;
    $('stat-correct').textContent = correct;
    $('stat-wrong').textContent = wrong;
    $('stat-remaining').textContent = unanswered;
    $('stat-accuracy').textContent = `${accuracy}%`;

    $('cnt-all').textContent = total;
    $('cnt-wrong').textContent = wrong;
    $('cnt-correct').textContent = correct;
    $('cnt-unanswered').textContent = unanswered;

    const badge = $('review-mode-badge');
    const title = $('review-title');
    const sub = $('review-subtitle');
    const resumeBtn = $('btn-resume-quiz');

    if (!state.isFinalSubmitted && unanswered > 0) {
      badge.textContent = '⏸ Đang tạm dừng kiểm tra';
      badge.className = 'badge badge-warning';
      title.textContent = `Đã kiểm tra ${answered} câu đã làm`;
      sub.textContent = `Còn ${unanswered} câu chưa làm. Các câu chưa làm vẫn được giữ kín đáp án để bạn làm tiếp.`;
      resumeBtn.classList.remove('hidden');
      $('resume-remaining-count').textContent = unanswered;
    } else {
      badge.textContent = '✓ Hoàn thành';
      badge.className = 'badge badge-success';
      title.textContent = 'Tổng kết kết quả bài làm';
      sub.textContent = `Bạn trả lời đúng ${correct}/${total} câu (${Math.round((correct / total) * 100)}%).`;
      resumeBtn.classList.add('hidden');
    }

    const retryBtn = $('btn-retry-wrong');
    if (wrong > 0) {
      retryBtn.classList.remove('hidden');
      $('retry-wrong-count').textContent = wrong;
    } else {
      retryBtn.classList.add('hidden');
    }

    state.reviewFilter = initialFilter || 'all';
    document.querySelectorAll('#review-filters .tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.filter === state.reviewFilter);
    });

    renderReviewList();
  }

  function renderReviewList() {
    const listEl = $('review-list');
    listEl.innerHTML = '';

    const filter = state.reviewFilter;
    let shown = 0;

    state.sessionQuestions.forEach((q, i) => {
      const ans = state.answers[i];
      const isUnanswered = ans === null;
      const isCorrect = !isUnanswered && q.correctIndex !== null && ans === q.correctIndex;
      const isWrong = !isUnanswered && q.correctIndex !== null && ans !== q.correctIndex;

      if (filter === 'correct' && !isCorrect) return;
      if (filter === 'wrong' && !isWrong) return;
      if (filter === 'unanswered' && !isUnanswered) return;

      shown++;
      const card = document.createElement('div');
      card.className = 'review-item';

      let statusBadge = '';
      if (isUnanswered) {
        statusBadge = '<span class="badge badge-info">Chưa làm</span>';
      } else if (q.correctIndex === null) {
        statusBadge = '<span class="badge badge-warning">Chưa có đáp án mẫu</span>';
      } else if (isCorrect) {
        statusBadge = '<span class="badge badge-success">✓ Đúng</span>';
      } else {
        statusBadge = '<span class="badge badge-danger">✕ Sai</span>';
      }

      let bodyHtml = '';
      if (isUnanswered && !state.isFinalSubmitted) {
        bodyHtml = `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
            <span class="muted small">Câu này chưa làm — đáp án được ẩn để bạn tiếp tục tự làm.</span>
            <button type="button" class="btn btn-secondary btn-sm btn-jump-q" data-idx="${i}">Làm câu này →</button>
          </div>
        `;
      } else {
        const optsHtml = q.options
          .map((opt, oIdx) => {
            let cls = 'rev-opt';
            let tag = '';
            if (q.correctIndex === oIdx) {
              cls += ' is-correct';
              tag = ans === oIdx ? 'Bạn chọn (Đúng)' : 'Đáp án đúng';
            } else if (ans === oIdx) {
              cls += ' is-user-wrong';
              tag = 'Bạn chọn (Sai)';
            }
            return `
              <div class="${cls}">
                <span><strong>${LETTERS[oIdx]}.</strong> ${escapeHtml(opt)}</span>
                ${tag ? `<span class="rev-tag">${tag}</span>` : ''}
              </div>
            `;
          })
          .join('');

        const expHtml = q.explanation
          ? `<div class="inline-feedback" style="margin-top:10px; white-space:pre-line;">💡 <strong>Giải thích:</strong> ${escapeHtml(q.explanation)}</div>`
          : '';

        bodyHtml = `<div class="review-options">${optsHtml}</div>${expHtml}`;
      }

      card.innerHTML = `
        <div class="review-item-head">
          <strong>Câu ${i + 1}</strong>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm btn-ask-gemini-rev" data-idx="${i}" style="color:#4f46e5;">✨ Hỏi Gemini</button>
            ${statusBadge}
          </div>
        </div>
        <div class="review-q-text">${escapeHtml(q.question)}</div>
        ${bodyHtml}
      `;

      listEl.appendChild(card);
    });

    if (shown === 0) {
      listEl.innerHTML = '<div class="review-item muted" style="text-align:center">Không có câu nào trong mục này.</div>';
    }

    listEl.querySelectorAll('.btn-jump-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        showView('view-quiz');
        goToQuestion(Number(btn.dataset.idx), true);
        updateQuizToolbar();
      });
    });

    listEl.querySelectorAll('.btn-ask-gemini-rev').forEach((btn) => {
      btn.addEventListener('click', () => openGeminiDrawer(Number(btn.dataset.idx)));
    });
  }

  function initReviewControls() {
    document.querySelectorAll('#review-filters .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewFilter = btn.dataset.filter;
        document.querySelectorAll('#review-filters .tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderReviewList();
      });
    });

    $('btn-resume-quiz').addEventListener('click', () => {
      const firstUnanswered = state.answers.findIndex((a) => a === null);
      const target = firstUnanswered !== -1 ? firstUnanswered : 0;
      showView('view-quiz');
      goToQuestion(target, true);
      updateQuizToolbar();
    });

    $('btn-retry-wrong').addEventListener('click', () => {
      const wrongQuestions = state.sessionQuestions
        .filter((q, i) => state.answers[i] !== null && q.correctIndex !== null && state.answers[i] !== q.correctIndex)
        .map((q) => ({ ...q, options: [...q.options] }));
      if (wrongQuestions.length > 0) {
        beginSession(wrongQuestions, {
          title: `Ôn câu sai: ${state.sessionTitle || 'Bài trắc nghiệm'}`,
          isWrongPractice: true,
        });
      }
    });

    $('btn-new-session').addEventListener('click', () => {
      showView('view-setup');
    });

    $('brand-home').addEventListener('click', () => {
      showView('view-setup');
    });
  }

  function initInspectModal() {
    const modal = $('modal-inspect');
    const close = () => {
      modal.classList.add('hidden');
      renderConfigPanel();
    };

    $('btn-inspect-answers').addEventListener('click', () => {
      renderInspectList();
      modal.classList.remove('hidden');
    });
    $('btn-close-inspect').addEventListener('click', close);
    $('btn-save-inspect').addEventListener('click', close);
    $('modal-inspect-backdrop').addEventListener('click', close);
  }

  function renderInspectList() {
    const container = $('inspect-list');
    container.innerHTML = '';

    state.bank.forEach((q, idx) => {
      const row = document.createElement('div');
      row.className = 'inspect-row' + (q.correctIndex === null ? ' missing' : '');

      const optsHtml = q.options
        .map((opt, oIdx) => {
          const active = q.correctIndex === oIdx ? ' active' : '';
          return `<button type="button" class="inspect-opt-btn${active}" data-q="${idx}" data-o="${oIdx}">
            ${LETTERS[oIdx]}. ${escapeHtml(opt)}
          </button>`;
        })
        .join('');

      row.innerHTML = `
        <div class="inspect-q">
          Câu ${idx + 1}: ${escapeHtml(q.question)}
          <span class="muted small">(${escapeHtml(q.detectionMethod || '')})</span>
        </div>
        <div class="inspect-opts">${optsHtml}</div>
      `;

      container.appendChild(row);
    });

    container.querySelectorAll('.inspect-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.q);
        const oIdx = Number(btn.dataset.o);
        state.bank[qIdx].correctIndex = oIdx;
        state.bank[qIdx].detectionMethod = 'Chỉnh tay';
        renderInspectList();
      });
    });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== AUTH, SHARED QUIZZES, HISTORY & ADMIN ====================
  let authMode = 'login';

  function getLocalHistory() {
    try {
      return JSON.parse(localStorage.getItem(LS_HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function setLocalHistory(list) {
    try {
      localStorage.setItem(LS_HISTORY_KEY, JSON.stringify(list.slice(0, 20)));
    } catch {
      // ignore storage quota errors
    }
  }

  function saveProgress() {
    if (!state.currentUser || !state.attemptId || !state.sessionQuestions.length || state.isWrongPractice) return;
    let answered = 0;
    let correct = 0;
    state.sessionQuestions.forEach((q, i) => {
      if (state.answers[i] !== null) {
        answered++;
        if (q.correctIndex !== null && state.answers[i] === q.correctIndex) correct++;
      }
    });

    const record = {
      id: state.attemptId,
      username: state.currentUser.username,
      quiz_id: state.quizId || null,
      quiz_title: state.sessionTitle || 'Bài trắc nghiệm',
      session_questions: state.sessionQuestions,
      answers: state.answers,
      checked: state.checked,
      current_index: state.currentIndex,
      current_page: state.currentPage,
      is_completed: state.isFinalSubmitted,
      correct_count: correct,
      answered_count: answered,
      total_count: state.sessionQuestions.length,
      updated_at: new Date().toISOString(),
    };

    const list = getLocalHistory();
    const idx = list.findIndex((item) => item.id === record.id);
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    setLocalHistory(list);

    if (window.QuizDB) {
      window.QuizDB.upsertAttempt(record).catch(() => {});
    }
  }

  async function loadHistory() {
    if (!state.currentUser) {
      state.historyAttempts = [];
      renderHistoryList();
      return;
    }
    const uname = state.currentUser.username;
    let items = getLocalHistory().filter((l) => l.username === uname);
    if (window.QuizDB) {
      try {
        const remote = await window.QuizDB.listAttempts(uname);
        const byId = new Map();
        for (const r of remote) byId.set(r.id, r);
        for (const l of items) {
          const existing = byId.get(l.id);
          if (!existing || new Date(l.updated_at) > new Date(existing.updated_at)) {
            byId.set(l.id, l);
          }
        }
        items = Array.from(byId.values()).sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      } catch {
        // fallback to local history for this user
      }
    }
    state.historyAttempts = items;
    renderHistoryList();
  }

  async function loadUserUploads() {
    const card = $('uploads-history-card');
    const listEl = $('uploads-history-list');
    if (!state.currentUser || !window.QuizDB) {
      state.userUploads = [];
      card.classList.add('hidden');
      return;
    }
    try {
      const uploads = await window.QuizDB.listUserUploads(state.currentUser.username);
      state.userUploads = uploads || [];
      renderUserUploads();
    } catch {
      card.classList.add('hidden');
    }
  }

  function renderUserUploads() {
    const card = $('uploads-history-card');
    const listEl = $('uploads-history-list');
    if (!state.userUploads.length) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    listEl.innerHTML = '';

    state.userUploads.forEach((up) => {
      const row = document.createElement('div');
      row.className = 'shared-item';
      const dateStr = new Date(up.created_at).toLocaleString('vi-VN');
      row.innerHTML = `
        <div>
          <div class="shared-item-title">${escapeHtml(up.file_name)}</div>
          <div class="shared-item-meta">
            <span>📝 ${up.question_count} câu</span>
            <span>📄 ${(up.source_type || 'FILE').toUpperCase()}</span>
            <span>📅 ${dateStr}</span>
          </div>
        </div>
        <div class="shared-item-actions">
          <button type="button" class="btn btn-primary btn-sm btn-use-upload">Chọn câu &amp; Làm →</button>
          <button type="button" class="btn btn-ghost btn-sm btn-del-upload">✕</button>
        </div>
      `;

      row.querySelector('.btn-use-upload').addEventListener('click', () => {
        const cloned = (up.questions || []).map((q) => ({ ...q, options: [...(q.options || [])] }));
        loadBank(cloned, {
          title: up.file_name.replace(/\.[^.]+$/, ''),
          fileName: up.file_name,
          sourceType: up.source_type || 'file',
          total: cloned.length,
          detectedCount: cloned.filter((q) => q.correctIndex !== null).length,
          missingCount: cloned.filter((q) => q.correctIndex === null).length,
        });
        $('config-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      row.querySelector('.btn-del-upload').addEventListener('click', async () => {
        await window.QuizDB.deleteUserUpload(up.id);
        loadUserUploads();
      });

      listEl.appendChild(row);
    });
  }

  function renderHistoryList() {
    const card = $('history-card');
    const listEl = $('history-list');
    if (!state.historyAttempts.length) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    listEl.innerHTML = '';

    state.historyAttempts.slice(0, 12).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'shared-item';
      const dateStr = new Date(item.updated_at).toLocaleString('vi-VN');
      const wrongList = (item.session_questions || [])
        .filter((q, i) => item.answers && item.answers[i] !== null && q.correctIndex !== null && item.answers[i] !== q.correctIndex)
        .map((q) => ({ ...q, options: [...(q.options || [])] }));

      const statusHtml = item.is_completed
        ? `<span class="badge badge-success">Hoàn thành: ${item.correct_count}/${item.total_count} đúng</span>` +
          (wrongList.length > 0 ? ` <span class="badge badge-danger">❌ ${wrongList.length} câu sai</span>` : '')
        : `<span class="badge badge-warning">Đang làm dở: ${item.answered_count}/${item.total_count} câu</span>`;

      row.innerHTML = `
        <div>
          <div class="shared-item-title">${escapeHtml(item.quiz_title)}</div>
          <div class="shared-item-meta">
            ${statusHtml}
            <span>Cập nhật: ${dateStr}</span>
          </div>
        </div>
        <div class="shared-item-actions">
          ${item.is_completed && wrongList.length > 0 ? '<button type="button" class="btn btn-outline btn-sm btn-view-wrong-item">👁 Xem câu sai</button>' : ''}
          ${item.is_completed && wrongList.length > 0 ? `<button type="button" class="btn btn-warning btn-sm btn-retry-wrong-item">🔁 Làm lại ${wrongList.length} câu sai</button>` : ''}
          <button type="button" class="btn btn-primary btn-sm btn-resume-item">
            ${item.is_completed ? '📋 Xem bài' : '▶ Làm tiếp'}
          </button>
          <button type="button" class="btn btn-ghost btn-sm btn-del-item">✕</button>
        </div>
      `;

      const loadSubmittedIntoState = () => {
        state.attemptId = item.id;
        state.quizId = item.quiz_id || null;
        state.sessionTitle = item.quiz_title;
        state.isWrongPractice = false;
        state.sessionQuestions = (item.session_questions || []).map((q) => ({ ...q, options: [...(q.options || [])] }));
        state.pages = buildSessionPages(state.sessionQuestions, state.pageSize);
        state.answers = [...(item.answers || [])];
        state.checked = [...(item.checked || [])];
        state.currentIndex = item.current_index || 0;
        state.currentPage = item.current_page || 0;
        state.isFinalSubmitted = Boolean(item.is_completed);
      };

      const viewWrongBtn = row.querySelector('.btn-view-wrong-item');
      if (viewWrongBtn) {
        viewWrongBtn.addEventListener('click', () => {
          loadSubmittedIntoState();
          openReviewView('wrong');
        });
      }

      const retryWrongBtn = row.querySelector('.btn-retry-wrong-item');
      if (retryWrongBtn) {
        retryWrongBtn.addEventListener('click', () => {
          beginSession(
            wrongList.map((q) => ({ ...q, options: [...q.options] })),
            {
              title: `Ôn câu sai: ${item.quiz_title}`,
              isWrongPractice: true,
              instantFeedback: true,
            }
          );
        });
      }

      row.querySelector('.btn-resume-item').addEventListener('click', () => {
        loadSubmittedIntoState();
        if (state.isFinalSubmitted) {
          openReviewView('all');
        } else {
          const firstUnanswered = state.answers.findIndex((a) => a === null);
          const target = firstUnanswered !== -1 ? firstUnanswered : state.currentIndex;
          showView('view-quiz');
          goToQuestion(target, true);
          updateQuizToolbar();
        }
      });

      row.querySelector('.btn-del-item').addEventListener('click', async () => {
        const filtered = getLocalHistory().filter((x) => x.id !== item.id);
        setLocalHistory(filtered);
        if (state.currentUser && window.QuizDB) {
          window.QuizDB.deleteAttempt(item.id).catch(() => {});
        }
        loadHistory();
      });

      listEl.appendChild(row);
    });
  }

  async function loadSharedQuizzes() {
    const listEl = $('shared-quizzes-list');
    if (!window.QuizDB) return;
    listEl.innerHTML = '<div class="muted small">Đang tải danh sách bài trắc nghiệm...</div>';
    try {
      const quizzes = await window.QuizDB.listQuizzes();
      state.sharedQuizzes = (quizzes || []).filter((qz) => !window.QuizDB.isQuizPending(qz));
      renderSharedQuizzes();
    } catch (err) {
      listEl.innerHTML = `<div class="muted small">Không tải được kho đề chung (${escapeHtml(err.message)}).</div>`;
    }
  }

  function renderSharedQuizzes() {
    const listEl = $('shared-quizzes-list');
    const query = ($('library-search-input')?.value || '').trim().toLowerCase();
    const filtered = query
      ? state.sharedQuizzes.filter(
          (qz) =>
            (qz.title || '').toLowerCase().includes(query) ||
            (qz.author_username || '').toLowerCase().includes(query)
        )
      : state.sharedQuizzes;

    if (!filtered.length) {
      listEl.innerHTML = query
        ? '<div class="muted small">Không tìm thấy bài trắc nghiệm nào khớp từ khóa.</div>'
        : '<div class="muted small">Chưa có bài trắc nghiệm nào được đăng. Hãy tải file lên và đăng bài đầu tiên!</div>';
      return;
    }
    listEl.innerHTML = '';

    filtered.forEach((qz) => {
      const row = document.createElement('div');
      row.className = 'shared-item';
      const dateStr = new Date(qz.created_at).toLocaleDateString('vi-VN');
      const canDelete =
        state.currentUser && (window.QuizDB?.isAdminLike(state.currentUser) || state.currentUser.username === qz.author_username);

      row.innerHTML = `
        <div>
          <div class="shared-item-title">${escapeHtml(qz.title)}</div>
          <div class="shared-item-meta">
            <span>📝 ${qz.question_count} câu</span>
            <span>👤 Đăng bởi: <strong>${escapeHtml(qz.author_username)}</strong></span>
            <span>📅 ${dateStr}</span>
          </div>
        </div>
        <div class="shared-item-actions">
          <button type="button" class="btn btn-primary btn-sm btn-take-shared">Làm bài →</button>
          ${canDelete ? '<button type="button" class="btn btn-ghost btn-sm btn-del-shared">Xóa</button>' : ''}
        </div>
      `;

      row.querySelector('.btn-take-shared').addEventListener('click', () => {
        const cloned = (qz.questions || []).map((q) => ({ ...q, options: [...(q.options || [])] }));
        showView('view-setup');
        loadBank(cloned, {
          quizId: qz.id,
          title: qz.title,
          fileName: qz.title,
          sourceType: 'shared',
          total: cloned.length,
          detectedCount: cloned.filter((q) => q.correctIndex !== null).length,
          missingCount: 0,
        });
        $('config-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      const delBtn = row.querySelector('.btn-del-shared');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          if (!confirm(`Xóa bài "${qz.title}" khỏi kho chung?`)) return;
          await window.QuizDB.deleteQuiz(qz.id);
          loadSharedQuizzes();
        });
      }

      listEl.appendChild(row);
    });
  }

  function renderTopbar() {
    const actions = $('topbar-actions');
    actions.innerHTML = '';
    const u = state.currentUser;

    if (!u) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary btn-sm';
      btn.textContent = 'Đăng nhập / Đăng ký';
      btn.addEventListener('click', () => openAuthModal('login'));
      actions.appendChild(btn);
      return;
    }

    const statusBadge =
      u.role === 'admin'
        ? '<span class="badge badge-info">Admin</span>'
        : u.role === 'coadmin'
          ? '<span class="badge badge-info">Co-Admin</span>'
          : u.status === 'approved'
            ? '<span class="badge badge-success">Tự do đăng bài</span>'
            : u.status === 'approved_nopub'
              ? '<span class="badge badge-success">Thành viên</span>'
              : '<span class="badge badge-warning">Chờ duyệt</span>';

    const displayLabel = u.display_name && u.display_name !== u.username ? `${u.display_name} (@${u.username})` : u.username;
    const pill = document.createElement('div');
    pill.className = 'user-pill';
    pill.innerHTML = `👤 ${escapeHtml(displayLabel)} ${statusBadge}`;
    actions.appendChild(pill);

    const avBtn = document.createElement('button');
    avBtn.type = 'button';
    avBtn.className = 'btn btn-outline btn-sm';
    avBtn.textContent = '🎨 Avatar';
    avBtn.addEventListener('click', openAvatarModal);
    actions.appendChild(avBtn);

    const libBtn = document.createElement('button');
    libBtn.type = 'button';
    libBtn.className = 'btn btn-secondary btn-sm';
    libBtn.textContent = '📚 Kho đề';
    libBtn.addEventListener('click', () => {
      showView('view-library');
      loadSharedQuizzes();
    });
    actions.appendChild(libBtn);

    if (window.QuizDB?.isAdminLike(u)) {
      const adminBtn = document.createElement('button');
      adminBtn.type = 'button';
      adminBtn.className = 'btn btn-warning btn-sm';
      adminBtn.textContent = '🛡 Công cụ Admin';
      adminBtn.addEventListener('click', openAdminModal);
      actions.appendChild(adminBtn);
    }

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn btn-ghost btn-sm';
    logoutBtn.textContent = 'Đăng xuất';
    logoutBtn.addEventListener('click', () => {
      state.currentUser = null;
      state.bank = [];
      state.meta = null;
      $('config-panel').classList.add('hidden');
      localStorage.removeItem(LS_USER_KEY);
      renderTopbar();
      updateAuthGate();
      showView('view-setup');
    });
    actions.appendChild(logoutBtn);
  }

  function updateAuthGate() {
    const loggedIn = Boolean(state.currentUser);
    $('auth-gate-card').classList.toggle('hidden', loggedIn);
    $('authenticated-workspace').classList.toggle('hidden', !loggedIn);
    if (loggedIn) {
      if (window.QuizAvatar) {
        state.avatarConfig = window.QuizAvatar.loadAvatarConfig(state.currentUser.username);
      }
      loadSharedQuizzes();
      loadUserUploads();
      loadHistory();
      renderWrongReviewCard();
    } else {
      state.userUploads = [];
      state.historyAttempts = [];
    }
  }

  function openAuthModal(mode = 'login', notice = '') {
    authMode = mode;
    $('tab-login').classList.toggle('active', mode === 'login');
    $('tab-register').classList.toggle('active', mode === 'register');
    $('auth-display-name-group').classList.toggle('hidden', mode !== 'register');
    $('auth-display-name').required = mode === 'register';
    $('btn-auth-submit').textContent = mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản';
    const msg = $('auth-msg');
    if (notice) {
      msg.textContent = notice;
      msg.className = 'alert alert-warning';
      msg.classList.remove('hidden');
    } else {
      msg.classList.add('hidden');
    }
    $('modal-auth').classList.remove('hidden');
    $('auth-username').focus();
  }

  function getWrongBankKey() {
    const uname = state.currentUser?.username || 'default';
    return `quiz_wrong_bank_v1_${uname}`;
  }

  function loadWrongBank() {
    try {
      const raw = localStorage.getItem(getWrongBankKey());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWrongBank(list) {
    try {
      localStorage.setItem(getWrongBankKey(), JSON.stringify(list));
    } catch {
      // ignore storage quota
    }
  }

  function wrongQuestionSig(q) {
    return (q?.question || q?.text || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function recordWrongQuestion(q) {
    const qText = q?.question || q?.text;
    if (!q || !qText || q.correctIndex === null || !Array.isArray(q.options)) return;
    const list = loadWrongBank();
    const sig = wrongQuestionSig(q);
    if (!list.some((item) => wrongQuestionSig(item) === sig)) {
      list.unshift({
        question: qText,
        options: [...q.options],
        correctIndex: q.correctIndex,
        explanation: q.explanation || '',
      });
      saveWrongBank(list.slice(0, 300));
    }
  }

  function removeWrongQuestion(q) {
    const qText = q?.question || q?.text;
    if (!q || !qText) return;
    const list = loadWrongBank();
    const sig = wrongQuestionSig(q);
    const next = list.filter((item) => wrongQuestionSig(item) !== sig);
    if (next.length !== list.length) {
      saveWrongBank(next);
    }
  }

  function renderWrongReviewCard() {
    const card = $('wrong-review-card');
    if (!card) return;
    const list = loadWrongBank();
    if (!state.currentUser || list.length === 0) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    if ($('wrong-bank-badge')) {
      $('wrong-bank-badge').textContent = `${list.length} câu`;
    }
  }

  function showAdminToolStatus(text, isError = false) {
    const el = $('admin-tool-status');
    if (!el) return;
    el.textContent = text;
    el.className = isError ? 'alert alert-error' : 'alert alert-success';
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 3500);
  }

  async function openAdminModal() {
    if (!window.QuizDB?.isAdminLike(state.currentUser)) return;
    $('modal-admin').classList.remove('hidden');
    const listEl = $('admin-users-list');
    const quizListEl = $('admin-pending-quizzes-list');
    listEl.innerHTML = '<div class="muted small">Đang tải danh sách tài khoản...</div>';
    if (quizListEl) quizListEl.innerHTML = '<div class="muted small">Đang tải bài trắc nghiệm chờ duyệt...</div>';
    try {
      const [users, allQuizzes, requireApproval] = await Promise.all([
        window.QuizDB.listUsers(),
        window.QuizDB.listQuizzes(),
        window.QuizDB.getRequireAccountApproval(),
      ]);

      if ($('toggle-require-approval')) {
        $('toggle-require-approval').checked = Boolean(requireApproval);
      }

      const visibleUsers = (users || []).filter((u) => u.role !== 'system');
      const nonAdmins = visibleUsers.filter((u) => u.role !== 'admin');
      const pendingUsers = nonAdmins.filter((u) => u.status === 'pending');
      if ($('pending-users-count')) {
        $('pending-users-count').textContent = pendingUsers.length;
      }
      if ($('btn-approve-all-users')) {
        $('btn-approve-all-users').disabled = pendingUsers.length === 0;
      }

      const pendingQuizzes = (allQuizzes || []).filter((qz) => window.QuizDB.isQuizPending(qz));
      if ($('pending-quizzes-count')) {
        $('pending-quizzes-count').textContent = pendingQuizzes.length;
      }
      if ($('btn-approve-all-quizzes')) {
        $('btn-approve-all-quizzes').disabled = pendingQuizzes.length === 0;
      }

      // 1. Render users (hide system row; protect main admin from deletion/demotion)
      listEl.innerHTML = '';
      const mainAdmins = visibleUsers.filter((u) => u.role === 'admin');

      mainAdmins.forEach((u) => {
        const row = document.createElement('div');
        row.className = 'admin-user-row';
        row.innerHTML = `
          <div>
            <strong>${escapeHtml(u.display_name || u.username)}</strong> <span class="muted small">(@${escapeHtml(u.username)})</span>
            <span class="badge badge-info">👑 Admin chính</span>
          </div>
          <div class="shared-item-actions">
            <span class="muted small">Được bảo vệ (không thể xóa)</span>
          </div>
        `;
        listEl.appendChild(row);
      });

      if (!nonAdmins.length) {
        const empty = document.createElement('div');
        empty.className = 'muted small';
        empty.style.marginTop = '8px';
        empty.textContent = 'Chưa có tài khoản người dùng nào khác.';
        listEl.appendChild(empty);
      } else {
        nonAdmins.forEach((u) => {
          const row = document.createElement('div');
          row.className = 'admin-user-row';
          const isCoAdmin = u.role === 'coadmin';
          const isPending = u.status === 'pending';
          const canPub = u.status === 'approved' || isCoAdmin;
          const stBadge = isCoAdmin
            ? '<span class="badge badge-info">⭐ Co-Admin</span>'
            : isPending
              ? '<span class="badge badge-warning">Chờ duyệt</span>'
              : canPub
                ? '<span class="badge badge-success">Đã duyệt · Tự do đăng bài</span>'
                : '<span class="badge badge-warning">Đã duyệt · Đăng bài cần duyệt</span>';

          const displayTitle = u.display_name && u.display_name !== u.username
            ? `<strong>${escapeHtml(u.display_name)}</strong> <span class="muted small">(@${escapeHtml(u.username)})</span>`
            : `<strong>${escapeHtml(u.username)}</strong>`;
          const isSelf = state.currentUser && state.currentUser.username === u.username;

          row.innerHTML = `
            <div>
              ${displayTitle} ${stBadge}
              <div class="muted small">Đăng ký: ${new Date(u.created_at).toLocaleString('vi-VN')}</div>
            </div>
            <div class="shared-item-actions" style="flex-wrap:wrap; justify-content:flex-end;">
              ${isPending ? '<button type="button" class="btn btn-primary btn-sm btn-approve">✓ Duyệt vào web</button>' : ''}
              ${!isPending && !isCoAdmin ? `<button type="button" class="btn btn-outline btn-sm btn-toggle-pub">${canPub ? '🔒 Tắt tự do đăng bài' : '🌐 Cấp tự do đăng bài'}</button>` : ''}
              ${!isPending && !isSelf ? `<button type="button" class="btn btn-secondary btn-sm btn-toggle-coadmin">${isCoAdmin ? '⬇ Hủy Co-Admin' : '⭐ Cấp Co-Admin'}</button>` : ''}
              ${!isSelf ? `<button type="button" class="btn btn-outline btn-sm btn-reject">${isPending ? '✕ Từ chối (Xóa)' : '🗑 Xóa'}</button>` : ''}
            </div>
          `;

          const appBtn = row.querySelector('.btn-approve');
          if (appBtn) {
            appBtn.addEventListener('click', async () => {
              await window.QuizDB.updateUserStatus(u.id, 'approved_nopub');
              showAdminToolStatus(`✓ Đã duyệt tài khoản @${u.username} vào web (chưa cấp quyền đăng bài).`);
              openAdminModal();
            });
          }

          const pubBtn = row.querySelector('.btn-toggle-pub');
          if (pubBtn) {
            pubBtn.addEventListener('click', async () => {
              const nextStatus = canPub ? 'approved_nopub' : 'approved';
              await window.QuizDB.updateUserStatus(u.id, nextStatus);
              showAdminToolStatus(
                canPub
                  ? `🔒 Đã tắt quyền tự do đăng bài của @${u.username} (đăng bài sẽ cần Admin duyệt).`
                  : `🌐 Đã cấp quyền tự do đăng bài thẳng lên kho cho @${u.username}.`
              );
              openAdminModal();
            });
          }

          const coBtn = row.querySelector('.btn-toggle-coadmin');
          if (coBtn) {
            coBtn.addEventListener('click', async () => {
              const nextRole = isCoAdmin ? 'user' : 'coadmin';
              if (!confirm(isCoAdmin ? `Hủy quyền Co-Admin của "@${u.username}"?` : `Cấp quyền Co-Admin cho "@${u.username}" (có mọi quyền trừ xóa Admin chính)?`)) return;
              await window.QuizDB.updateUserRole(u.id, nextRole);
              if (nextRole === 'coadmin' && u.status !== 'approved') {
                await window.QuizDB.updateUserStatus(u.id, 'approved');
              }
              showAdminToolStatus(nextRole === 'coadmin' ? `⭐ Đã cấp quyền Co-Admin cho @${u.username}.` : `⬇ Đã hủy quyền Co-Admin của @${u.username}.`);
              openAdminModal();
            });
          }

          const rejBtn = row.querySelector('.btn-reject');
          if (rejBtn) {
            rejBtn.addEventListener('click', async () => {
              if (!confirm(`Xóa vĩnh viễn tài khoản "@${u.username}"?`)) return;
              await window.QuizDB.deleteUser(u.id);
              showAdminToolStatus(`🗑 Đã xóa tài khoản @${u.username}.`);
              openAdminModal();
            });
          }
          listEl.appendChild(row);
        });
      }

      // 2. Render pending quizzes
      if (quizListEl) {
        quizListEl.innerHTML = '';
        if (!pendingQuizzes.length) {
          quizListEl.innerHTML = '<div class="muted small">Không có bài trắc nghiệm nào đang chờ duyệt.</div>';
        } else {
          pendingQuizzes.forEach((qz) => {
            const row = document.createElement('div');
            row.className = 'admin-user-row';
            row.innerHTML = `
              <div>
                <strong>${escapeHtml(qz.title)}</strong> <span class="badge badge-warning">Chờ duyệt</span>
                <div class="muted small">📝 ${qz.question_count} câu · 👤 ${escapeHtml(qz.author_username)} · 📅 ${new Date(qz.created_at).toLocaleString('vi-VN')}</div>
              </div>
              <div class="shared-item-actions">
                <button type="button" class="btn btn-primary btn-sm btn-approve-quiz">✓ Duyệt</button>
                <button type="button" class="btn btn-outline btn-sm btn-reject-quiz">✕ Từ chối (Xóa)</button>
              </div>
            `;
            row.querySelector('.btn-approve-quiz').addEventListener('click', async () => {
              const cleanDesc = window.QuizDB.cleanQuizDescription(qz.description);
              await window.QuizDB.approveQuiz(qz.id, cleanDesc);
              loadSharedQuizzes();
              openAdminModal();
            });
            row.querySelector('.btn-reject-quiz').addEventListener('click', async () => {
              if (!confirm(`Từ chối và xóa luôn bài "${qz.title}"?`)) return;
              await window.QuizDB.deleteQuiz(qz.id);
              loadSharedQuizzes();
              openAdminModal();
            });
            quizListEl.appendChild(row);
          });
        }
      }
    } catch (err) {
      listEl.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  async function initAuthAndCommunity() {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_USER_KEY) || 'null');
      if (saved && saved.username && window.QuizDB) {
        const fresh = await window.QuizDB.getUserByUsername(saved.username);
        if (fresh && window.QuizDB.isUserAllowedToLogin(fresh)) {
          state.currentUser = fresh;
          localStorage.setItem(LS_USER_KEY, JSON.stringify(fresh));
        } else {
          state.currentUser = null;
          localStorage.removeItem(LS_USER_KEY);
        }
      }
    } catch {
      state.currentUser = null;
    }

    renderTopbar();
    updateAuthGate();

    $('btn-gate-login').addEventListener('click', () => openAuthModal('login'));
    $('btn-gate-register').addEventListener('click', () => openAuthModal('register'));
    $('btn-open-library').addEventListener('click', () => {
      showView('view-library');
      loadSharedQuizzes();
    });
    $('btn-back-from-library').addEventListener('click', () => showView('view-setup'));
    $('library-search-input').addEventListener('input', renderSharedQuizzes);
    $('btn-refresh-shared').addEventListener('click', loadSharedQuizzes);
    $('btn-refresh-history').addEventListener('click', loadHistory);
    $('btn-refresh-uploads').addEventListener('click', loadUserUploads);

    if ($('btn-start-wrong-review')) {
      $('btn-start-wrong-review').addEventListener('click', () => {
        const wrongList = loadWrongBank();
        if (!wrongList.length) return;
        state.meta = {
          ...(state.meta || {}),
          title: `Ôn tập câu làm sai (${wrongList.length} câu)`,
          fileName: 'Ôn tập câu làm sai',
          sourceType: 'wrong_review',
        };
        state.instantFeedback = true;
        if ($('opt-instant-feedback')) $('opt-instant-feedback').checked = true;
        beginSession(
          wrongList.map((q) => ({ ...q, options: [...q.options] })),
          {
            title: `Ôn tập câu làm sai (${wrongList.length} câu)`,
            isWrongPractice: true,
            instantFeedback: true,
          }
        );
      });
    }
    if ($('btn-clear-wrong-bank')) {
      $('btn-clear-wrong-bank').addEventListener('click', () => {
        if (!confirm('Xóa toàn bộ danh sách câu làm sai đã lưu?')) return;
        saveWrongBank([]);
        renderWrongReviewCard();
      });
    }

    // Auth modal handlers
    $('tab-login').addEventListener('click', () => openAuthModal('login'));
    $('tab-register').addEventListener('click', () => openAuthModal('register'));
    const closeAuth = () => $('modal-auth').classList.add('hidden');
    $('btn-close-auth').addEventListener('click', closeAuth);
    $('modal-auth-backdrop').addEventListener('click', closeAuth);

    $('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = $('auth-username').value;
      const password = $('auth-password').value;
      const msg = $('auth-msg');
      msg.classList.add('hidden');

      try {
        if (authMode === 'login') {
          const user = await window.QuizDB.loginUser(username, password);
          state.currentUser = user;
          localStorage.setItem(LS_USER_KEY, JSON.stringify(user));
          closeAuth();
          renderTopbar();
          updateAuthGate();
        } else {
          const displayName = $('auth-display-name').value;
          const regRes = await window.QuizDB.registerUser(username, password, displayName);
          msg.textContent = regRes?.autoApproved
            ? 'Đăng ký thành công! Tài khoản đã được kích hoạt, bạn có thể chuyển sang tab Đăng nhập ngay.'
            : 'Đăng ký thành công! Tài khoản đang chờ Admin duyệt mới có thể đăng nhập và sử dụng web.';
          msg.className = 'alert alert-success';
          msg.classList.remove('hidden');
        }
      } catch (err) {
        msg.textContent = err.message || 'Có lỗi xảy ra.';
        msg.className = 'alert alert-error';
        msg.classList.remove('hidden');
      }
    });

    // Admin modal handlers
    const closeAdmin = () => $('modal-admin').classList.add('hidden');
    $('btn-close-admin').addEventListener('click', closeAdmin);
    $('btn-done-admin').addEventListener('click', closeAdmin);
    $('modal-admin-backdrop').addEventListener('click', closeAdmin);
    $('btn-refresh-admin').addEventListener('click', openAdminModal);

    if ($('toggle-require-approval')) {
      $('toggle-require-approval').addEventListener('change', async (e) => {
        if (!window.QuizDB?.isAdminLike(state.currentUser)) return;
        const enabled = Boolean(e.target.checked);
        try {
          await window.QuizDB.setRequireAccountApproval(enabled);
          showAdminToolStatus(
            enabled
              ? '🔐 Đã BẬT duyệt tài khoản mới (tài khoản mới phải chờ Admin duyệt).'
              : '🔓 Đã TẮT duyệt tài khoản mới (người dùng đăng ký xong vào web được ngay).'
          );
        } catch (err) {
          showAdminToolStatus(`Lỗi cập nhật cài đặt: ${err.message}`, true);
        }
      });
    }

    if ($('btn-approve-all-users')) {
      $('btn-approve-all-users').addEventListener('click', async () => {
        if (!window.QuizDB?.isAdminLike(state.currentUser)) return;
        try {
          const users = await window.QuizDB.listUsers();
          const pending = (users || []).filter((u) => u.role !== 'admin' && u.role !== 'system' && u.status === 'pending');
          if (!pending.length) {
            showAdminToolStatus('Không có thành viên nào đang chờ duyệt.');
            return;
          }
          if (!confirm(`Duyệt tất cả ${pending.length} thành viên vào sử dụng web (chưa tự động cấp quyền tự do đăng bài)?`)) return;
          await Promise.all(pending.map((u) => window.QuizDB.updateUserStatus(u.id, 'approved_nopub')));
          showAdminToolStatus(`✓ Đã duyệt tất cả ${pending.length} thành viên vào web (chưa cấp quyền tự do đăng bài)!`);
          openAdminModal();
        } catch (err) {
          showAdminToolStatus(`Lỗi duyệt thành viên: ${err.message}`, true);
        }
      });
    }

    if ($('btn-approve-all-quizzes')) {
      $('btn-approve-all-quizzes').addEventListener('click', async () => {
        if (!window.QuizDB?.isAdminLike(state.currentUser)) return;
        try {
          const allQuizzes = await window.QuizDB.listQuizzes();
          const pending = (allQuizzes || []).filter((qz) => window.QuizDB.isQuizPending(qz));
          if (!pending.length) {
            showAdminToolStatus('Không có bài nào đang chờ duyệt.');
            return;
          }
          if (!confirm(`Duyệt tất cả ${pending.length} bài trắc nghiệm đang chờ lên kho chung?`)) return;
          await Promise.all(
            pending.map((qz) =>
              window.QuizDB.approveQuiz(qz.id, window.QuizDB.cleanQuizDescription(qz.description))
            )
          );
          showAdminToolStatus(`✓ Đã duyệt tất cả ${pending.length} bài lên kho chung!`);
          loadSharedQuizzes();
          openAdminModal();
        } catch (err) {
          showAdminToolStatus(`Lỗi duyệt bài: ${err.message}`, true);
        }
      });
    }

    // Publish quiz to shared library
    $('btn-publish-quiz').addEventListener('click', async () => {
      const pubStatus = $('publish-status');
      pubStatus.classList.add('hidden');

      if (!state.currentUser) {
        openAuthModal('login', 'Vui lòng đăng nhập bằng tài khoản đã được Admin duyệt để đăng bài.');
        return;
      }
      if (!window.QuizDB?.canUserPublish(state.currentUser)) {
        pubStatus.textContent =
          state.currentUser.status === 'approved_nopub'
            ? 'Tài khoản của bạn hiện bị khóa quyền đẩy bài lên kho chung. Liên hệ Admin để được mở lại.'
            : 'Tài khoản của bạn đang chờ Admin duyệt mới có thể đăng bài lên kho chung.';
        pubStatus.className = 'alert alert-warning';
        pubStatus.classList.remove('hidden');
        return;
      }

      const title = $('publish-title-input').value.trim();
      if (!title) {
        pubStatus.textContent = 'Vui lòng nhập tiêu đề bài trắc nghiệm trước khi đăng.';
        pubStatus.className = 'alert alert-warning';
        pubStatus.classList.remove('hidden');
        return;
      }

      try {
        const canDirect = window.QuizDB?.canUserDirectPublish(state.currentUser);
        await window.QuizDB.publishQuiz({
          title,
          author_username: state.currentUser.username,
          questions: state.bank,
          pending: !canDirect,
        });
        pubStatus.textContent = canDirect
          ? `Đã đăng bài "${title}" lên kho chung! Mọi người đều có thể vào làm ngay.`
          : `Đã gửi bài "${title}" lên kho! Bài đang chờ Admin duyệt trước khi hiển thị công khai.`;
        pubStatus.className = canDirect ? 'alert alert-success' : 'alert alert-warning';
        pubStatus.classList.remove('hidden');
        loadSharedQuizzes();
      } catch (err) {
        pubStatus.textContent = `Lỗi khi đăng bài: ${err.message}`;
        pubStatus.className = 'alert alert-error';
        pubStatus.classList.remove('hidden');
      }
    });
  }

  // ==================== FEEDBACK & FIREWORKS EFFECTS ====================
  function launchFireworks() {
    let canvas = document.getElementById('fireworks-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'fireworks-canvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#f43f5e'];
    const particles = [];
    [
      { x: canvas.width * 0.3, y: canvas.height * 0.35 },
      { x: canvas.width * 0.68, y: canvas.height * 0.3 },
      { x: canvas.width * 0.5, y: canvas.height * 0.45 },
    ].forEach((b) => {
      for (let i = 0; i < 34; i++) {
        const angle = (Math.PI * 2 * i) / 34 + Math.random() * 0.2;
        const speed = 2.5 + Math.random() * 5.5;
        particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2.5 + Math.random() * 3,
        });
      }
    });
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.alpha -= 0.018;
        if (p.alpha > 0) {
          alive++;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (alive > 0) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(frame);
  }

  function showFeedbackEffect(isCorrect, cardEl) {
    if (cardEl) {
      cardEl.classList.remove('fx-correct', 'fx-wrong');
      void cardEl.offsetWidth;
      cardEl.classList.add(isCorrect ? 'fx-correct' : 'fx-wrong');
    }
    const toast = document.createElement('div');
    toast.className = 'fx-floating-toast ' + (isCorrect ? 'is-happy' : 'is-sad');
    toast.textContent = isCorrect ? '🎉 Chính xác! Tuyệt vời!' : '😢 Tiếc quá, sai mất rồi!';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1000);
  }

  // ==================== 2D ANIMATED AVATAR COMPANION & CUSTOMIZER ====================
  let avatarMoodTimer = null;
  let draftAvatar = null;
  let previewMood = 'idle';

  function renderQuizAvatar(mood = 'idle', customMsg = null) {
    if (!window.QuizAvatar) return;
    if (!state.avatarConfig) {
      state.avatarConfig = window.QuizAvatar.loadAvatarConfig(state.currentUser?.username);
    }
    const stage = $('quiz-avatar-stage');
    const bubble = $('quiz-avatar-bubble');
    if (!stage || !bubble) return;

    stage.innerHTML = window.QuizAvatar.renderAvatarSVG(state.avatarConfig, mood);
    window.QuizAvatar.mountAuraParticles(stage, state.avatarConfig, mood);

    let msg = customMsg;
    if (!msg) {
      const pool =
        mood === 'happy'
          ? window.QuizAvatar.HAPPY_MESSAGES
          : mood === 'sad'
            ? window.QuizAvatar.SAD_MESSAGES
            : window.QuizAvatar.CHEER_MESSAGES;
      msg = pool[Math.floor(Math.random() * pool.length)];
    }
    bubble.textContent = msg;
    bubble.className = 'avatar-bubble' + (mood === 'happy' ? ' is-happy' : mood === 'sad' ? ' is-sad' : '');
  }

  function triggerAvatarReaction(mood) {
    if (avatarMoodTimer) clearTimeout(avatarMoodTimer);
    renderQuizAvatar(mood);
    avatarMoodTimer = setTimeout(() => {
      renderQuizAvatar('idle');
    }, 3200);
  }

  function openAvatarModal() {
    if (!window.QuizAvatar) return;
    const loaded = window.QuizAvatar.loadAvatarConfig(state.currentUser?.username);
    draftAvatar = { ...loaded, accessories: [...(loaded.accessories || [])], auras: [...(loaded.auras || [])] };
    previewMood = 'idle';
    switchAvatarTab('face');
    renderAvatarCustomizerControls();
    renderAvatarPreview();
    $('modal-avatar').classList.remove('hidden');
  }

  function switchAvatarTab(tabKey) {
    document.querySelectorAll('.av-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.avTab === tabKey);
    });
    ['face', 'hair', 'outfit', 'acc', 'wing', 'pet', 'aura', 'bg', 'fx'].forEach((k) => {
      const panel = $(`av-panel-${k}`);
      if (panel) panel.classList.toggle('hidden', k !== tabKey);
    });
  }

  function renderAvatarPreview() {
    if (!window.QuizAvatar || !draftAvatar) return;
    const prevStage = $('avatar-preview-stage');
    prevStage.innerHTML = window.QuizAvatar.renderAvatarSVG(draftAvatar, previewMood);
    window.QuizAvatar.mountAuraParticles(prevStage, draftAvatar, previewMood);
  }

  function renderAvatarCustomizerControls() {
    const faces = [
      { id: 'boy_cool', label: 'Nam lạnh lùng' },
      { id: 'boy_smile', label: 'Nam tươi cười' },
      { id: 'boy_confident', label: 'Nam tự tin' },
      { id: 'boy_anime', label: 'Nam Anime ngầu' },
      { id: 'boy_stubble', label: 'Nam lịch lãm (râu nhẹ)' },
      { id: 'boy_calm', label: 'Nam điềm đạm' },
      { id: 'boy_scar', label: 'Nam chiến binh' },
      { id: 'boy_chill', label: 'Nam chill' },
      { id: 'cute', label: 'Dễ thương' },
      { id: 'cool', label: 'Ngầu' },
      { id: 'sparkle', label: 'Lấp lánh' },
      { id: 'wink', label: 'Nháy mắt ;)' },
      { id: 'catface', label: 'Mặt mèo :3' },
      { id: 'determined', label: 'Quyết tâm' },
      { id: 'shy', label: 'Ngượng ngùng' },
      { id: 'sleepy', label: 'Buồn ngủ' },
      { id: 'starry', label: 'Mắt sao ⭐' },
      { id: 'red_eyes', label: 'Mắt đỏ huyền bí' },
      { id: 'heterochromia', label: 'Mắt hai màu' },
      { id: 'smirk', label: 'Cười nhếch mép' },
      { id: 'surprised', label: 'Ngạc nhiên :O' },
      { id: 'vampire', label: 'Ma cà rồng' },
      { id: 'chibi_happy', label: 'Cười tít mắt ^◡^' },
    ];
    const outfits = [
      { id: 'boy_varsity', label: 'Áo Varsity nam' },
      { id: 'boy_streetwear', label: 'Streetwear nam' },
      { id: 'boy_denim', label: 'Áo khoác Jean' },
      { id: 'boy_polo', label: 'Áo Polo lịch lãm' },
      { id: 'boy_vest_shirt', label: 'Sơ mi & Ghi-lê' },
      { id: 'boy_flannel', label: 'Sơ mi Caro' },
      { id: 'boy_tactical', label: 'Áo Chiến thuật' },
      { id: 'boy_tracksuit', label: 'Tracksuit thể thao' },
      { id: 'hoodie', label: 'Áo Hoodie' },
      { id: 'suit', label: 'Áo Vest' },
      { id: 'tshirt', label: 'Áo Thun' },
      { id: 'jacket', label: 'Áo Bomber' },
      { id: 'uniform', label: 'Đồng phục' },
      { id: 'idol', label: 'Idol Sân khấu' },
      { id: 'kimono', label: 'Kimono' },
      { id: 'ninja', label: 'Ninja' },
      { id: 'astro', label: 'Phi hành gia' },
      { id: 'mage', label: 'Pháp sư ✨' },
      { id: 'knight', label: 'Hiệp sĩ 🛡️' },
      { id: 'hanbok', label: 'Cổ phục 🏮' },
      { id: 'cyberpunk', label: 'Cyberpunk 💠' },
      { id: 'maid', label: 'Lolita / Váy 🎀' },
      { id: 'sport', label: 'Thể thao ⚽' },
      { id: 'trench', label: 'Áo Măng tô' },
      { id: 'pirate', label: 'Áo Hải tặc' },
      { id: 'royal', label: 'Hoàng gia 👑' },
      { id: 'doctor', label: 'Áo Bác sĩ 🩺' },
      { id: 'chef', label: 'Đầu bếp 👨‍🍳' },
      { id: 'samurai', label: 'Giáp Samurai' },
      { id: 'witch_robe', label: 'Áo Phù thủy 🌙' },
      { id: 'overalls', label: 'Yếm Jean' },
      { id: 'sweater', label: 'Áo len cổ lọ' },
      { id: 'leather', label: 'Áo khoác da' },
    ];
    const hairs = [
      { id: 'boy_layer', label: 'Tóc Layer nam' },
      { id: 'boy_two_block', label: 'Two-Block Hàn Quốc' },
      { id: 'boy_slickback', label: 'Vuốt ngược lịch lãm' },
      { id: 'boy_comma', label: 'Tóc dấu phẩy (Comma)' },
      { id: 'boy_buzz', label: 'Đầu đinh Buzz Cut' },
      { id: 'boy_quiff', label: 'Tóc Quiff nam' },
      { id: 'boy_messy_boy', label: 'Tóc nam rối bụi bặm' },
      { id: 'boy_manbun', label: 'Búi tóc Man Bun' },
      { id: 'short', label: 'Tóc ngắn' },
      { id: 'spiky', label: 'Tóc vuốt' },
      { id: 'undercut', label: 'Undercut' },
      { id: 'wolfcut', label: 'Wolf-cut' },
      { id: 'bob', label: 'Tóc Bob' },
      { id: 'long', label: 'Tóc dài' },
      { id: 'ponytail', label: 'Đuôi ngựa' },
      { id: 'twintails', label: '2 Chùm' },
      { id: 'curly', label: 'Tóc xoăn' },
      { id: 'messy', label: 'Tóc rối tự nhiên' },
      { id: 'sidepart', label: 'Rẽ ngôi 7/3' },
      { id: 'hime', label: 'Tóc Hime' },
      { id: 'bun', label: 'Tóc búi 2 bên' },
      { id: 'braids', label: 'Tóc tết 2 bên' },
      { id: 'mohawk', label: 'Mohawk cá tính' },
      { id: 'afro', label: 'Tóc xù Afro' },
      { id: 'pompadour', label: 'Pompadour' },
      { id: 'dreadlocks', label: 'Tóc tết Dreadlocks' },
      { id: 'pixie', label: 'Tóc Pixie ngắn' },
      { id: 'odango', label: 'Búi cao' },
      { id: 'wavy_long', label: 'Tóc dài xoăn sóng' },
      { id: 'curtain', label: 'Rẽ giữa Hàn Quốc' },
      { id: 'drill', label: 'Tóc lọn công chúa' },
      { id: 'mullet', label: 'Tóc Mullet' },
      { id: 'bald', label: 'Đầu trọc bóng' },
    ];
    const accs = [
      { id: 'glasses', label: 'Kính cận' },
      { id: 'sunglasses', label: 'Kính râm' },
      { id: 'monocle', label: 'Kính 1 mắt' },
      { id: 'scouter', label: 'Kính Scouter' },
      { id: 'cap', label: 'Mũ lưỡi trai' },
      { id: 'beanie', label: 'Mũ len' },
      { id: 'witch', label: 'Mũ phù thủy' },
      { id: 'headphones', label: 'Tai nghe' },
      { id: 'catears', label: 'Tai mèo' },
      { id: 'bunny_ears', label: 'Tai thỏ' },
      { id: 'ribbon', label: 'Nơ xinh 🎀' },
      { id: 'flower', label: 'Hoa anh đào 🌸' },
      { id: 'bandaid', label: 'Băng cá nhân' },
      { id: 'crown', label: 'Vương miện' },
      { id: 'halo', label: 'Vòng thiên thần' },
      { id: 'mask', label: 'Khẩu trang' },
    ];
    const wings = [
      { id: 'none', label: 'Không có' },
      { id: 'angel', label: 'Cánh Thiên Thần' },
      { id: 'devil', label: 'Cánh Ác Quỷ' },
      { id: 'butterfly', label: 'Cánh Bướm' },
      { id: 'dragon', label: 'Cánh Rồng Lửa' },
      { id: 'fairy', label: 'Cánh Tiên Pha Lê' },
      { id: 'cyber', label: 'Cánh Cyber Neon' },
      { id: 'cape', label: 'Áo choàng Anh hùng' },
      { id: 'cloak', label: 'Áo choàng Pháp sư' },
      { id: 'feather_white', label: 'Cánh lông vũ lớn' },
      { id: 'mecha', label: 'Cánh cơ khí Mecha' },
      { id: 'phoenix_wing', label: 'Cánh Phượng hoàng' },
      { id: 'scarf_long', label: 'Khăn choàng bay dài' },
      { id: 'katana_back', label: 'Kiếm Katana sau lưng' },
      { id: 'shield_back', label: 'Khiên hiệp sĩ sau lưng' },
      { id: 'backpack', label: 'Ba lô đi học 🎒' },
      { id: 'guitar_back', label: 'Đàn Guitar đeo lưng 🎸' },
      { id: 'fox_tails', label: 'Đuôi Hồ ly 🦊' },
      { id: 'raijin_drums', label: 'Vòng trống Lôi thần' },
    ];
    const pets = [
      { id: 'none', label: 'Không có' },
      { id: 'dragon_pet', label: 'Rồng con' },
      { id: 'phoenix', label: 'Phượng hoàng' },
      { id: 'thunder_fox', label: 'Cáo vàng' },
      { id: 'cyber_drone', label: 'Drone bay' },
      { id: 'cat', label: 'Mèo trắng' },
      { id: 'dog', label: 'Cún Shiba' },
      { id: 'rabbit', label: 'Thỏ tai dài' },
      { id: 'fox', label: 'Cáo nhỏ' },
      { id: 'panda', label: 'Gấu trúc' },
      { id: 'unicorn', label: 'Kỳ lân ✨' },
      { id: 'penguin', label: 'Chim cánh cụt 🐧' },
      { id: 'slime', label: 'Slime vương miện 💧' },
      { id: 'owl', label: 'Cú mèo' },
      { id: 'ghost', label: 'Bé Ma' },
      { id: 'robot', label: 'Robot bay' },
    ];
    const auras = [
      { id: 'sakura', label: 'Hoa Anh Đào Rơi 🌸' },
      { id: 'snow', label: 'Tuyết Rơi ❄️' },
      { id: 'leaves', label: 'Lá Thu Bay 🍁' },
      { id: 'fireflies', label: 'Đom Đóm ✨' },
      { id: 'ring', label: 'Vòng Ma Pháp 6 Cánh ✡' },
      { id: 'magic_lotus', label: 'Vòng Ma Pháp Hoa Sen 🪷' },
      { id: 'magic_compass', label: 'Vòng Ma Pháp La Bàn 🧭' },
      { id: 'magic_moon', label: 'Vòng Ma Pháp Mặt Trăng 🌙' },
      { id: 'sparkles', label: 'Sao Băng & Bụi Tiên ✦' },
      { id: 'aurora', label: 'Cực Quang 7 Màu 🌈' },
      { id: 'flames', label: 'Lửa Bùng Cháy 🔥' },
      { id: 'lightning', label: 'Sét Năng Lượng ⚡' },
      { id: 'galaxy_vortex', label: 'Tinh Vân Xoáy 🌀' },
      { id: 'hearts', label: 'Trái Tim Bay 💖' },
    ];
    const bgs = [
      { id: 'default', label: 'Sáng dịu' },
      { id: 'sunset', label: 'Hoàng hôn' },
      { id: 'galaxy', label: 'Vũ trụ 🌌' },
      { id: 'forest', label: 'Rừng xanh 🌿' },
      { id: 'cyber', label: 'Neon Cyber' },
      { id: 'sakura_bg', label: 'Trời anh đào 🌸' },
      { id: 'gold', label: 'Hoàng gia ✨' },
    ];
    const auraColors = ['#4f46e5', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#10b981', '#8b5cf6'];
    const outfitColors = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#1e293b'];
    const hairColors = ['#2d2424', '#5c3a21', '#d97706', '#475569', '#ec4899', '#4f46e5'];
    const skinColors = ['#fde2cc', '#fbd3b6', '#f0b88f', '#d99164', '#9f613b'];
    const wingColors = ['#ffffff', '#4f46e5', '#ef4444', '#ec4899', '#06b6d4', '#10b981', '#1e293b', '#8b5cf6'];
    const accColors = ['#4f46e5', '#ec4899', '#ef4444', '#0ea5e9', '#10b981', '#f59e0b', '#1e293b', '#ffffff'];

    const renderPills = (elId, items, key) => {
      const el = $(elId);
      el.innerHTML = '';
      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn' + (draftAvatar[key] === item.id ? ' active' : '');
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          draftAvatar[key] = item.id;
          renderAvatarCustomizerControls();
          renderAvatarPreview();
        });
        el.appendChild(btn);
      });
    };

    const renderMultiPills = (elId, items, key) => {
      const el = $(elId);
      el.innerHTML = '';
      const selected = draftAvatar[key] || [];
      items.forEach((item) => {
        const isActive = selected.includes(item.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn' + (isActive ? ' active' : '');
        btn.textContent = (isActive ? '✓ ' : '') + item.label;
        btn.addEventListener('click', () => {
          const cur = draftAvatar[key] || [];
          draftAvatar[key] = cur.includes(item.id) ? cur.filter((x) => x !== item.id) : [...cur, item.id];
          renderAvatarCustomizerControls();
          renderAvatarPreview();
        });
        el.appendChild(btn);
      });
    };

    const renderSwatches = (elId, colors, key) => {
      const el = $(elId);
      el.innerHTML = '';
      colors.forEach((col) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn' + (draftAvatar[key] === col ? ' active' : '');
        btn.style.background = col;
        btn.addEventListener('click', () => {
          draftAvatar[key] = col;
          renderAvatarCustomizerControls();
          renderAvatarPreview();
        });
        el.appendChild(btn);
      });
    };

    renderPills('av-face-pills', faces, 'faceStyle');
    renderSwatches('av-skin-colors', skinColors, 'skin');
    renderPills('av-hair-pills', hairs, 'hairStyle');
    renderSwatches('av-hair-colors', hairColors, 'hairColor');
    renderPills('av-outfit-pills', outfits, 'outfit');
    renderSwatches('av-outfit-colors', outfitColors, 'outfitColor');
    renderMultiPills('av-acc-pills', accs, 'accessories');
    renderSwatches('av-acc-colors', accColors, 'accessoryColor');
    renderPills('av-wing-pills', wings, 'wing');
    renderSwatches('av-wing-colors', wingColors, 'wingColor');
    renderPills('av-pet-pills', pets, 'pet');
    renderMultiPills('av-aura-pills', auras, 'auras');
    renderSwatches('av-aura-colors', auraColors, 'auraColor');
    renderPills('av-bg-pills', bgs, 'bgStyle');

    const correctEffects = [
      { id: 'fireworks', label: '🎆 Pháo hoa' },
      { id: 'confetti', label: '🎊 Mưa giấy màu' },
      { id: 'stars', label: '⭐ Bùng nổ sao vàng' },
      { id: 'hearts', label: '💖 Bùng nổ trái tim' },
      { id: 'sakura_burst', label: '🌸 Mưa hoa anh đào' },
      { id: 'coins', label: '🪙 Mưa xu vàng' },
      { id: 'lightning_win', label: '⚡ Sét chiến thắng' },
      { id: 'none', label: 'Tắt hiệu ứng đúng' },
    ];
    const wrongEffects = [
      { id: 'rain', label: '🌧️ Mưa buồn' },
      { id: 'shake', label: '💢 Rung lắc + Chớp đỏ' },
      { id: 'broken_hearts', label: '💔 Trái tim tan vỡ' },
      { id: 'thunder_sad', label: '⛈️ Mưa giông & Sấm chớp' },
      { id: 'ghosts', label: '👻 Bóng ma / Giọt lệ' },
      { id: 'snow_sad', label: '❄️ Tuyết lạnh' },
      { id: 'none', label: 'Tắt hiệu ứng sai' },
    ];
    const renderFxPills = (elId, items, key, isCorrectFx) => {
      const el = $(elId);
      if (!el) return;
      el.innerHTML = '';
      const curVal = draftAvatar[key] || (isCorrectFx ? 'fireworks' : 'rain');
      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn' + (curVal === item.id ? ' active' : '');
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          draftAvatar[key] = item.id;
          previewMood = isCorrectFx ? 'happy' : 'sad';
          renderAvatarCustomizerControls();
          renderAvatarPreview();
          if (window.QuizAvatar && item.id !== 'none') {
            window.QuizAvatar.launchAnswerEffect(isCorrectFx, item.id);
          }
        });
        el.appendChild(btn);
      });
    };
    renderFxPills('av-correct-fx-pills', correctEffects, 'correctFx', true);
    renderFxPills('av-wrong-fx-pills', wrongEffects, 'wrongFx', false);

    if ($('av-animate-toggle')) $('av-animate-toggle').checked = draftAvatar.animate !== false;
    $('av-fireworks-toggle').checked = draftAvatar.fireworks !== false;
  }

  function initAvatarCustomizer() {
    const close = () => $('modal-avatar').classList.add('hidden');
    $('btn-close-avatar').addEventListener('click', close);
    $('modal-avatar-backdrop').addEventListener('click', close);
    $('btn-open-avatar-from-quiz').addEventListener('click', openAvatarModal);

    document.querySelectorAll('.av-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchAvatarTab(btn.dataset.avTab));
    });

    $('btn-clear-acc').addEventListener('click', () => {
      if (draftAvatar) {
        draftAvatar.accessories = [];
        renderAvatarCustomizerControls();
        renderAvatarPreview();
      }
    });

    $('btn-clear-aura').addEventListener('click', () => {
      if (draftAvatar) {
        draftAvatar.auras = [];
        renderAvatarCustomizerControls();
        renderAvatarPreview();
      }
    });

    document.querySelectorAll('[data-test-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewMood = btn.dataset.testMood;
        renderAvatarPreview();
        if (window.QuizAvatar && draftAvatar?.fireworks !== false) {
          if (previewMood === 'happy') window.QuizAvatar.launchAnswerEffect(true, draftAvatar?.correctFx);
          else if (previewMood === 'sad') window.QuizAvatar.launchAnswerEffect(false, draftAvatar?.wrongFx);
        }
      });
    });

    if ($('av-animate-toggle')) {
      $('av-animate-toggle').addEventListener('change', (e) => {
        if (draftAvatar) {
          draftAvatar.animate = Boolean(e.target.checked);
          renderAvatarPreview();
        }
      });
    }

    $('av-fireworks-toggle').addEventListener('change', (e) => {
      if (draftAvatar) draftAvatar.fireworks = Boolean(e.target.checked);
    });

    $('btn-save-avatar').addEventListener('click', () => {
      if (draftAvatar && window.QuizAvatar) {
        state.avatarConfig = { ...draftAvatar };
        window.QuizAvatar.saveAvatarConfig(state.currentUser?.username, state.avatarConfig);
        if ($('opt-fireworks-live')) {
          $('opt-fireworks-live').checked = state.avatarConfig.fireworks !== false;
        }
        renderQuizAvatar('idle');
      }
      close();
    });
  }

  // ==================== AI ASSISTANT WINDOW (GEMINI / GPT / CLAUDE) ====================
  let geminiPopupWin = null;
  const LS_GEMINI_KEY = 'quiz_gemini_api_key_v1';
  const LS_AI_PROVIDER = 'quiz_ai_provider_v1';
  const AI_PROVIDERS = {
    gemini: {
      name: 'Gemini',
      storageKey: LS_GEMINI_KEY,
      label: 'Gemini API Key (tạo miễn phí tại aistudio.google.com)',
      placeholder: 'AIza...',
      webUrl: 'https://gemini.google.com/app',
    },
    openai: {
      name: 'ChatGPT',
      storageKey: 'quiz_openai_api_key_v1',
      label: 'OpenAI API Key (platform.openai.com)',
      placeholder: 'sk-...',
      webUrl: 'https://chatgpt.com/',
    },
    claude: {
      name: 'Claude',
      storageKey: 'quiz_claude_api_key_v1',
      label: 'Anthropic Claude API Key (console.anthropic.com)',
      placeholder: 'sk-ant-...',
      webUrl: 'https://claude.ai/new',
    },
  };
  let currentAiProvider = localStorage.getItem(LS_AI_PROVIDER) || 'gemini';
  if (!AI_PROVIDERS[currentAiProvider]) currentAiProvider = 'gemini';

  function buildGeminiQuestionPrompt(idx) {
    const qIdx = typeof idx === 'number' && state.sessionQuestions[idx] ? idx : state.currentIndex || 0;
    const q = state.sessionQuestions[qIdx];
    if (!q) return '';
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const optsText = (q.options || []).map((opt, i) => `${letters[i] || i + 1}. ${opt}`).join('\n');
    const isChecked = state.checked[qIdx] || state.isFinalSubmitted;
    const ansLine =
      isChecked && q.correctIndex !== null && q.options[q.correctIndex]
        ? `\nĐáp án đúng theo đề: ${letters[q.correctIndex]}. ${q.options[q.correctIndex]}`
        : '';
    const passageBlock = q.groupPassage ? `\nTình huống / Dữ kiện chung:\n${q.groupPassage}\n` : '';
    return `Giải thích đúng sai:${passageBlock}\n\nCâu hỏi: ${q.question}\n${optsText}${ansLine}`;
  }

  function formatGeminiReplyHtml(text) {
    const escaped = escapeHtml(text || '');
    const lines = escaped.split(/\r?\n/);
    let html = '';
    let inList = false;
    const inlineFmt = (s) =>
      s
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code style="background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:13px;">$1</code>');

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        continue;
      }
      const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        html += `<li>${inlineFmt(bulletMatch[1])}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        const headingMatch = line.match(/^#{1,3}\s+(.*)$/);
        if (headingMatch) {
          html += `<p><strong>${inlineFmt(headingMatch[1])}</strong></p>`;
        } else {
          html += `<p>${inlineFmt(line)}</p>`;
        }
      }
    }
    if (inList) html += '</ul>';
    return html || `<p>${escaped}</p>`;
  }

  function showGeminiStatus(text, isError = false) {
    const el = $('gemini-status-msg');
    if (!el) return;
    el.textContent = text;
    el.className = isError ? 'alert alert-error' : 'alert alert-success';
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 4000);
  }

  function openGeminiDrawer(idx) {
    const drawer = $('gemini-drawer');
    if (!drawer) return;
    const promptInput = $('gemini-prompt-input');
    const built = buildGeminiQuestionPrompt(idx);
    if (built) promptInput.value = built;
    const replyEl = $('gemini-direct-reply');
    if (replyEl) replyEl.classList.add('hidden');
    drawer.classList.remove('hidden');
  }

  async function copyGeminiPrompt() {
    const text = ($('gemini-prompt-input')?.value || '').trim();
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = $('gemini-prompt-input');
      ta.select();
      document.execCommand('copy');
      return true;
    }
  }

  function syncAiProviderUI() {
    const info = AI_PROVIDERS[currentAiProvider] || AI_PROVIDERS.gemini;
    document.querySelectorAll('#ai-provider-tabs [data-ai-provider]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.aiProvider === currentAiProvider);
    });
    if ($('ai-key-label')) $('ai-key-label').textContent = info.label;
    if ($('gemini-api-key-input')) {
      $('gemini-api-key-input').placeholder = info.placeholder;
      $('gemini-api-key-input').value = localStorage.getItem(info.storageKey) || '';
    }
    if ($('btn-gemini-open-popup')) {
      $('btn-gemini-open-popup').textContent = `🚀 Mở web ${info.name} & Copy`;
    }
  }

  async function callAiProvider(provider, key, prompt) {
    if (provider === 'gemini') {
      const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'];
      let lastErr = '';
      for (const model of modelsToTry) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const data = await res.json();
        if (res.ok) {
          return data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || 'Không nhận được câu trả lời.';
        }
        lastErr = data?.error?.message || `Lỗi Gemini API (${res.status})`;
        if (res.status !== 404 && !/no longer available|not found/i.test(lastErr)) break;
      }
      throw new Error(lastErr || 'Không gọi được Gemini API.');
    }

    if (provider === 'openai') {
      const modelsToTry = ['gpt-4o-mini', 'gpt-4.1-mini'];
      let lastErr = '';
      for (const model of modelsToTry) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        const data = await res.json();
        if (res.ok) {
          return data?.choices?.[0]?.message?.content || 'Không nhận được câu trả lời.';
        }
        lastErr = data?.error?.message || `Lỗi OpenAI API (${res.status})`;
        if (res.status !== 404 && !/does not exist|not found/i.test(lastErr)) break;
      }
      throw new Error(lastErr || 'Không gọi được OpenAI API.');
    }

    if (provider === 'claude') {
      const modelsToTry = ['claude-3-5-haiku-latest', 'claude-sonnet-4-20250514'];
      let lastErr = '';
      for (const model of modelsToTry) {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model,
            max_tokens: 1024,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        const data = await res.json();
        if (res.ok) {
          return (data?.content || []).map((b) => b.text || '').join('') || 'Không nhận được câu trả lời.';
        }
        lastErr = data?.error?.message || `Lỗi Claude API (${res.status})`;
        if (res.status !== 404 && !/not_found|not found/i.test(lastErr)) break;
      }
      throw new Error(lastErr || 'Không gọi được Claude API.');
    }

    throw new Error('Nhà cung cấp AI không hợp lệ.');
  }

  function initGeminiDrawer() {
    const drawer = $('gemini-drawer');
    if (!drawer) return;

    syncAiProviderUI();

    document.querySelectorAll('#ai-provider-tabs [data-ai-provider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentAiProvider = btn.dataset.aiProvider;
        localStorage.setItem(LS_AI_PROVIDER, currentAiProvider);
        syncAiProviderUI();
      });
    });

    if ($('btn-open-gemini-quiz')) {
      $('btn-open-gemini-quiz').addEventListener('click', () => openGeminiDrawer(state.currentIndex));
    }
    $('btn-close-gemini').addEventListener('click', () => drawer.classList.add('hidden'));
    $('btn-gemini-reload-q').addEventListener('click', () => {
      const built = buildGeminiQuestionPrompt(state.currentIndex);
      if (built) {
        $('gemini-prompt-input').value = built;
        showGeminiStatus('Đã cập nhật nội dung câu hỏi đang xem!');
      }
    });

    $('btn-gemini-copy').addEventListener('click', async () => {
      const ok = await copyGeminiPrompt();
      if (ok) showGeminiStatus('✓ Đã sao chép câu hỏi! Bạn có thể dán (Ctrl+V) vào AI.');
    });

    $('btn-gemini-open-popup').addEventListener('click', async () => {
      await copyGeminiPrompt();
      const info = AI_PROVIDERS[currentAiProvider] || AI_PROVIDERS.gemini;
      const promptText = ($('gemini-prompt-input')?.value || '').trim();
      let targetUrl = info.webUrl;
      if (promptText && (currentAiProvider === 'openai' || currentAiProvider === 'claude')) {
        const sep = targetUrl.includes('?') ? '&' : '?';
        targetUrl = `${targetUrl}${sep}q=${encodeURIComponent(promptText)}`;
      }
      const w = 480;
      const h = Math.min(760, window.screen.availHeight - 60);
      const left = Math.max(0, window.screen.availWidth - w - 20);
      const top = 40;
      geminiPopupWin = window.open(
        targetUrl,
        'gemini_helper_win',
        `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );
      if (geminiPopupWin) geminiPopupWin.focus();
      showGeminiStatus(
        currentAiProvider === 'gemini'
          ? `✓ Đã sao chép câu hỏi & mở cửa sổ ${info.name}! Nhấn Ctrl+V → Enter để gửi.`
          : `✓ Đã mở cửa sổ ${info.name} với câu hỏi điền sẵn (và đã sao chép dự phòng)!`
      );
    });

    $('btn-gemini-ask-direct').addEventListener('click', async () => {
      const info = AI_PROVIDERS[currentAiProvider] || AI_PROVIDERS.gemini;
      const key = ($('gemini-api-key-input').value || '').trim();
      const prompt = ($('gemini-prompt-input').value || '').trim();
      const replyEl = $('gemini-direct-reply');
      if (!key) {
        showGeminiStatus(`Vui lòng nhập ${info.label}.`, true);
        return;
      }
      if (!prompt) {
        showGeminiStatus('Vui lòng nhập câu hỏi cần giải thích.', true);
        return;
      }
      localStorage.setItem(info.storageKey, key);
      replyEl.textContent = `⏳ ${info.name} đang suy nghĩ giải thích...`;
      replyEl.classList.remove('hidden');
      try {
        const answer = await callAiProvider(currentAiProvider, key, prompt);
        replyEl.innerHTML = formatGeminiReplyHtml(answer);
      } catch (err) {
        replyEl.textContent = `❌ Lỗi: ${err.message}`;
      }
    });
  }

  initUploadHandlers();
  initConfigControls();
  initQuizControls();
  initReviewControls();
  initInspectModal();
  initAvatarCustomizer();
  initGeminiDrawer();
  initAuthAndCommunity();
})();
