/**
 * Study Materials (Tài liệu học tập) module
 * Supports categorized folders ("mục"), file uploads & links, and role/toggle-based upload permissions.
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

  const docState = {
    getCurrentUser: () => null,
    showView: () => {},
    allowPublicDocs: false,
    folders: [],
    fileCounts: new Map(),
    totalFiles: 0,
    activeFolder: null,
    activeFiles: [],
    initialized: false,
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getFileIcon(fileName, mimeType, isLink) {
    if (isLink) return '🔗';
    const ext = String(fileName || '').split('.').pop().toLowerCase();
    if (ext === 'pdf' || /pdf/i.test(mimeType)) return '📕';
    if (['doc', 'docx', 'rtf', 'odt'].includes(ext)) return '📘';
    if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return '📗';
    if (['ppt', 'pptx'].includes(ext)) return '📙';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext) || /^image\//i.test(mimeType)) return '🖼️';
    if (['zip', 'rar', '7z'].includes(ext)) return '🗜️';
    if (['mp4', 'mov', 'webm', 'mp3', 'wav'].includes(ext)) return '🎬';
    return '📄';
  }

  function canManageDocs() {
    const u = docState.getCurrentUser();
    if (!u || !window.QuizDB) return false;
    if (window.QuizDB.isAdminLike(u)) return true;
    if (docState.allowPublicDocs && window.QuizDB.isUserAllowedToLogin(u)) return true;
    return window.QuizDB.hasUserDocPermission(u);
  }

  function setStatus(msg, isError = false) {
    const el = $('docs-status-msg');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      return;
    }
    el.textContent = msg;
    el.className = `alert ${isError ? 'alert-error' : 'alert-success'}`;
    el.classList.remove('hidden');
    clearTimeout(setStatus._t);
    setStatus._t = setTimeout(() => el.classList.add('hidden'), 5000);
  }

  function syncPermissionUI() {
    const u = docState.getCurrentUser();
    const isAdmin = Boolean(window.QuizDB?.isAdminLike(u));
    const allowed = canManageDocs();

    const adminBar = $('docs-admin-bar');
    if (adminBar) adminBar.classList.toggle('hidden', !isAdmin);

    const inlineToggle = $('toggle-public-docs-inline');
    if (inlineToggle) inlineToggle.checked = Boolean(docState.allowPublicDocs);

    const modalToggle = $('toggle-allow-public-docs');
    if (modalToggle) modalToggle.checked = Boolean(docState.allowPublicDocs);

    const permBadge = $('docs-permission-badge');
    if (permBadge) {
      if (docState.allowPublicDocs) {
        permBadge.textContent = '🌐 Mọi thành viên đều có thể thêm mục & đẩy file';
        permBadge.className = 'badge badge-success';
      } else if (allowed) {
        permBadge.textContent = isAdmin
          ? '👑 Admin / Co-Admin: Toàn quyền quản lý tài liệu'
          : '✅ Bạn được cấp quyền thêm mục & đẩy tài liệu';
        permBadge.className = 'badge badge-info';
      } else {
        permBadge.textContent = '🔒 Chỉ Admin & người được cấp quyền mới được thêm mục / đẩy file';
        permBadge.className = 'badge badge-warning';
      }
    }

    const createToggleBtn = $('btn-toggle-create-folder');
    if (createToggleBtn) createToggleBtn.classList.toggle('hidden', !allowed);
    if (!allowed && $('docs-create-folder-box')) {
      $('docs-create-folder-box').classList.add('hidden');
    }

    const uploadCard = $('docs-upload-box');
    if (uploadCard) uploadCard.classList.toggle('hidden', !allowed);

    const delFolderBtn = $('btn-delete-active-folder');
    if (delFolderBtn) delFolderBtn.classList.toggle('hidden', !isAdmin);
  }

  async function refreshSummary() {
    if (!window.QuizDB) return;
    try {
      const [folders, countInfo, allowPublic] = await Promise.all([
        window.QuizDB.listDocFolders(),
        window.QuizDB.listDocFileCounts(),
        window.QuizDB.getAllowPublicDocs(),
      ]);
      docState.folders = folders || [];
      docState.fileCounts = countInfo?.counts || new Map();
      docState.totalFiles = countInfo?.total || 0;
      docState.allowPublicDocs = Boolean(allowPublic);

      const badge = $('docs-count-badge');
      if (badge) {
        badge.textContent = `${docState.folders.length} mục • ${docState.totalFiles} tài liệu`;
      }
      syncPermissionUI();
    } catch (err) {
      console.warn('refreshSummary docs failed:', err);
    }
  }

  async function loadFoldersView() {
    const grid = $('docs-folders-grid');
    if (grid) grid.innerHTML = '<div class="muted small">Đang tải danh sách mục tài liệu...</div>';
    await refreshSummary();
    renderFoldersGrid();
  }

  function renderFoldersGrid() {
    const grid = $('docs-folders-grid');
    if (!grid) return;

    const q = ($('docs-search-input')?.value || '').trim().toLowerCase();
    const filtered = docState.folders.filter((f) => {
      if (!q) return true;
      return (
        String(f.title || '').toLowerCase().includes(q) ||
        String(f.description || '').toLowerCase().includes(q) ||
        String(f.created_by_name || '').toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="muted small" style="grid-column:1/-1; padding:16px 4px;">${
        q
          ? 'Không tìm thấy mục tài liệu nào khớp từ khóa.'
          : canManageDocs()
            ? 'Chưa có mục tài liệu nào. Hãy bấm "+ Tạo mục mới" để tạo mục đầu tiên!'
            : 'Chưa có mục tài liệu học tập nào được đăng.'
      }</div>`;
      return;
    }

    grid.innerHTML = '';
    const u = docState.getCurrentUser();
    const isAdmin = Boolean(window.QuizDB?.isAdminLike(u));

    filtered.forEach((folder) => {
      const fCount = docState.fileCounts.get(folder.id) || 0;
      const card = document.createElement('div');
      card.className = 'docs-folder-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      card.innerHTML = `
        <div class="docs-folder-top">
          <div class="docs-folder-icon">${escapeHtml(folder.icon || '📁')}</div>
          <span class="badge badge-info">${fCount} file</span>
        </div>
        <div class="docs-folder-title">${escapeHtml(folder.title)}</div>
        ${folder.description ? `<div class="docs-folder-desc">${escapeHtml(folder.description)}</div>` : ''}
        <div class="docs-folder-foot">
          <span class="muted small">👤 ${escapeHtml(folder.created_by_name || 'Admin')}</span>
          ${isAdmin ? '<button type="button" class="btn btn-ghost btn-sm btn-del-folder-card" title="Xóa mục này" style="padding:2px 6px; font-size:12px;">🗑</button>' : ''}
        </div>
      `;

      const openThis = () => openFolder(folder);
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-del-folder-card')) return;
        openThis();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openThis();
        }
      });

      const delBtn = card.querySelector('.btn-del-folder-card');
      if (delBtn) {
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (!confirm(`Xóa mục "${folder.title}" cùng toàn bộ ${fCount} file bên trong?`)) return;
          try {
            await window.QuizDB.deleteDocFolder(folder.id);
            setStatus(`🗑 Đã xóa mục "${folder.title}".`);
            await loadFoldersView();
          } catch (err) {
            setStatus(err.message || 'Lỗi khi xóa mục.', true);
          }
        });
      }

      grid.appendChild(card);
    });
  }

  async function openFolder(folder) {
    docState.activeFolder = folder;
    $('docs-folders-panel')?.classList.add('hidden');
    $('docs-files-panel')?.classList.remove('hidden');

    if ($('docs-active-folder-title')) {
      $('docs-active-folder-title').textContent = `${folder.icon || '📁'} ${folder.title}`;
    }
    if ($('docs-active-folder-desc')) {
      $('docs-active-folder-desc').textContent = folder.description || 'Danh sách tài liệu trong mục này.';
    }
    if ($('docs-file-search-input')) {
      $('docs-file-search-input').value = '';
    }

    syncPermissionUI();
    await loadActiveFolderFiles();
  }

  function backToFolders() {
    docState.activeFolder = null;
    docState.activeFiles = [];
    $('docs-files-panel')?.classList.add('hidden');
    $('docs-folders-panel')?.classList.remove('hidden');
    loadFoldersView();
  }

  async function loadActiveFolderFiles() {
    if (!docState.activeFolder || !window.QuizDB) return;
    const listEl = $('docs-files-list');
    if (listEl) listEl.innerHTML = '<div class="muted small">Đang tải danh sách tài liệu...</div>';
    try {
      docState.activeFiles = await window.QuizDB.listDocFilesInFolder(docState.activeFolder.id);
      renderActiveFiles();
    } catch (err) {
      if (listEl) listEl.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message || 'Không tải được tài liệu.')}</div>`;
    }
  }

  let currentViewerFile = null;

  function dataUrlToBytes(dataUrl) {
    const parts = String(dataUrl || '').split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8 = new Uint8Array(n);
    while (n--) u8[n] = bstr.charCodeAt(n);
    return { bytes: u8, mime };
  }

  function dataUrlToBlob(dataUrl) {
    const parsed = dataUrlToBytes(dataUrl);
    if (!parsed) return null;
    return new Blob([parsed.bytes], { type: parsed.mime });
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || '';
    return /FBAN|FBAV|Messenger|Instagram|Zalo|Line\/|MicroMessenger|wv\)/i.test(ua);
  }

  async function downloadDocFile(file) {
    if (!file) return;
    if (file.externalUrl && !file.dataUrl) {
      window.open(file.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const blob = dataUrlToBlob(file.dataUrl);
    if (!blob) return;
    const safeName = file.fileName || 'tai-lieu';

    // On iOS / Messenger / Zalo in-app browsers, <a download> on blob: is blocked — try native Share Sheet first
    if (isInAppBrowser() && typeof navigator.share === 'function' && typeof File === 'function') {
      try {
        const f = new File([blob], safeName, { type: blob.type || 'application/octet-stream' });
        if (!navigator.canShare || navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: safeName });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);

    if (isInAppBrowser()) {
      setStatus('💡 Nếu trình duyệt trong Messenger/Zalo chặn tải file, hãy bấm nút ↗ (góc dưới) chọn "Mở bằng Safari / Chrome" hoặc bấm "👁 Xem" để đọc trực tiếp ngay tại đây!');
    }
  }

  async function openDocViewerModal(file) {
    const modal = $('modal-doc-viewer');
    const bodyEl = $('doc-viewer-body');
    const titleEl = $('doc-viewer-title');
    const metaEl = $('doc-viewer-meta');
    if (!modal || !bodyEl) return;

    currentViewerFile = file;
    if (titleEl) titleEl.textContent = `${getFileIcon(file.fileName, file.mimeType, false)} ${file.fileName}`;
    if (metaEl) metaEl.textContent = `${formatBytes(file.size)} • 👤 ${file.uploaded_by_name || 'Thành viên'}`;
    bodyEl.innerHTML = '<div class="muted small" style="padding:24px; text-align:center;">⏳ Đang mở tài liệu...</div>';
    modal.classList.remove('hidden');

    const isPdf =
      /pdf/i.test(file.mimeType || '') ||
      /\.pdf$/i.test(file.fileName || '') ||
      /^data:application\/pdf/i.test(file.dataUrl || '');
    const isImg =
      /^image\//i.test(file.mimeType || '') ||
      /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(file.fileName || '') ||
      /^data:image\//i.test(file.dataUrl || '');
    const isTxt =
      /^text\//i.test(file.mimeType || '') ||
      /\.(txt|md|csv|json)$/i.test(file.fileName || '');

    try {
      if (isImg) {
        bodyEl.innerHTML = `
          <div class="doc-viewer-page-wrap" style="padding:8px;">
            <img src="${file.dataUrl}" alt="${escapeHtml(file.fileName)}" style="max-width:100%; height:auto; border-radius:6px;" />
          </div>
        `;
        return;
      }

      if (isTxt) {
        const parsed = dataUrlToBytes(file.dataUrl);
        const text = parsed ? new TextDecoder('utf-8').decode(parsed.bytes) : '';
        const pre = document.createElement('pre');
        pre.style.cssText = 'white-space:pre-wrap; word-break:break-word; background:#fff; padding:16px; border-radius:10px; width:100%; margin:0; font-family:inherit; font-size:14px; line-height:1.6;';
        pre.textContent = text;
        bodyEl.innerHTML = '';
        bodyEl.appendChild(pre);
        return;
      }

      if (isPdf && typeof window.pdfjsLib !== 'undefined') {
        if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
        }
        const parsed = dataUrlToBytes(file.dataUrl);
        if (!parsed) throw new Error('Dữ liệu PDF không hợp lệ.');
        const pdf = await window.pdfjsLib.getDocument({ data: parsed.bytes }).promise;
        if (metaEl) {
          metaEl.textContent = `${pdf.numPages} trang • ${formatBytes(file.size)} • 👤 ${file.uploaded_by_name || 'Thành viên'}`;
        }
        bodyEl.innerHTML = '';
        const targetWidth = Math.min(840, Math.max(300, (bodyEl.clientWidth || window.innerWidth) - 28));
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (currentViewerFile !== file) return; // modal closed or switched
          const page = await pdf.getPage(pageNum);
          const unscaled = page.getViewport({ scale: 1 });
          const scale = targetWidth / unscaled.width;
          const viewport = page.getViewport({ scale });

          const wrap = document.createElement('div');
          wrap.className = 'doc-viewer-page-wrap';

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;

          const ctx = canvas.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const label = document.createElement('div');
          label.className = 'doc-viewer-page-label';
          label.textContent = `Trang ${pageNum} / ${pdf.numPages}`;

          wrap.appendChild(canvas);
          wrap.appendChild(label);
          bodyEl.appendChild(wrap);

          await page.render({ canvasContext: ctx, viewport }).promise;
        }
        return;
      }

      bodyEl.innerHTML = '<div class="muted small" style="padding:20px; text-align:center;">Định dạng này không xem trực tiếp được — hãy bấm nút <strong>⬇ Tải</strong> ở góc trên nhé!</div>';
    } catch (err) {
      bodyEl.innerHTML = `<div class="alert alert-error" style="margin:12px;">Không thể hiển thị tài liệu: ${escapeHtml(err.message || 'Lỗi đọc file')}</div>`;
    }
  }

  function renderActiveFiles() {
    const listEl = $('docs-files-list');
    if (!listEl) return;

    const q = ($('docs-file-search-input')?.value || '').trim().toLowerCase();
    const filtered = docState.activeFiles.filter((f) => {
      if (!q) return true;
      return (
        String(f.fileName || '').toLowerCase().includes(q) ||
        String(f.note || '').toLowerCase().includes(q) ||
        String(f.uploaded_by_name || '').toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="muted small">${
        q ? 'Không tìm thấy file nào khớp từ khóa.' : 'Mục này chưa có tài liệu nào.'
      }</div>`;
      return;
    }

    listEl.innerHTML = '';
    const u = docState.getCurrentUser();
    const isAdmin = Boolean(window.QuizDB?.isAdminLike(u));

    filtered.forEach((file) => {
      const isLink = Boolean(file.externalUrl && !file.dataUrl);
      const canPreview = isLink || /pdf|^image\/|^text\//i.test(file.mimeType || '') || /\.(pdf|png|jpg|jpeg|webp|gif|txt)$/i.test(file.fileName);
      const canDel = isAdmin || (u && u.username && u.username === file.uploaded_by);
      const icon = getFileIcon(file.fileName, file.mimeType, isLink);
      const sizeStr = formatBytes(file.size);
      const dateStr = file.created_at ? new Date(file.created_at).toLocaleString('vi-VN') : '';

      const row = document.createElement('div');
      row.className = 'shared-item docs-file-row';
      row.innerHTML = `
        <div style="display:flex; align-items:flex-start; gap:12px; min-width:0;">
          <span style="font-size:24px; line-height:1.2; flex-shrink:0;">${icon}</span>
          <div style="min-width:0;">
            <div class="shared-item-title" style="word-break:break-word;">${escapeHtml(file.fileName)}</div>
            ${file.note ? `<div class="muted small" style="margin:2px 0 4px;">${escapeHtml(file.note)}</div>` : ''}
            <div class="shared-item-meta">
              ${isLink ? '<span class="badge badge-info">Liên kết ngoài</span>' : sizeStr ? `<span>📦 ${sizeStr}</span>` : ''}
              <span>👤 ${escapeHtml(file.uploaded_by_name || 'Thành viên')}</span>
              ${dateStr ? `<span>📅 ${dateStr}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="shared-item-actions" style="flex-shrink:0;">
          ${canPreview ? `<button type="button" class="btn btn-outline btn-sm btn-view-doc">${isLink ? '🔗 Mở link' : '👁 Xem'}</button>` : ''}
          ${file.dataUrl ? '<button type="button" class="btn btn-primary btn-sm btn-dl-doc">⬇ Tải về</button>' : ''}
          ${canDel ? '<button type="button" class="btn btn-ghost btn-sm btn-del-doc" title="Xóa tài liệu">🗑</button>' : ''}
        </div>
      `;

      const viewBtn = row.querySelector('.btn-view-doc');
      if (viewBtn) {
        viewBtn.addEventListener('click', () => {
          if (isLink) {
            window.open(file.externalUrl, '_blank', 'noopener,noreferrer');
            return;
          }
          openDocViewerModal(file);
        });
      }

      const dlBtn = row.querySelector('.btn-dl-doc');
      if (dlBtn) {
        dlBtn.addEventListener('click', () => {
          downloadDocFile(file);
        });
      }

      const delBtn = row.querySelector('.btn-del-doc');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          if (!confirm(`Xóa tài liệu "${file.fileName}"?`)) return;
          try {
            await window.QuizDB.deleteDocFile(file.id);
            setStatus(`🗑 Đã xóa "${file.fileName}".`);
            await loadActiveFolderFiles();
            refreshSummary();
          } catch (err) {
            setStatus(err.message || 'Lỗi khi xóa tài liệu.', true);
          }
        });
      }

      listEl.appendChild(row);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không thể đọc file từ máy.'));
      reader.readAsDataURL(file);
    });
  }

  async function handleTogglePublicDocs(enabled) {
    const u = docState.getCurrentUser();
    if (!window.QuizDB?.isAdminLike(u)) return;
    try {
      await window.QuizDB.setAllowPublicDocs(Boolean(enabled));
      docState.allowPublicDocs = Boolean(enabled);
      syncPermissionUI();
      setStatus(
        enabled
          ? '🌐 Đã BẬT: Mọi thành viên đều có thể tự thêm mục & đẩy file vào tài liệu học tập.'
          : '🔒 Đã TẮT: Chỉ Admin, Co-Admin và người được cấp quyền mới được thêm mục & đẩy file.'
      );
    } catch (err) {
      setStatus(err.message || 'Không lưu được cài đặt.', true);
    }
  }

  function openDocsView() {
    docState.activeFolder = null;
    $('docs-files-panel')?.classList.add('hidden');
    $('docs-folders-panel')?.classList.remove('hidden');
    if ($('docs-search-input')) $('docs-search-input').value = '';
    docState.showView('view-docs');
    loadFoldersView();
  }

  function init({ getCurrentUser, showView }) {
    docState.getCurrentUser = getCurrentUser;
    docState.showView = showView;
    if (docState.initialized) return;
    docState.initialized = true;

    $('btn-open-docs')?.addEventListener('click', openDocsView);
    $('btn-back-from-docs')?.addEventListener('click', () => docState.showView('view-setup'));

    const closeViewer = () => {
      currentViewerFile = null;
      $('modal-doc-viewer')?.classList.add('hidden');
      if ($('doc-viewer-body')) $('doc-viewer-body').innerHTML = '';
    };
    $('btn-close-doc-viewer')?.addEventListener('click', closeViewer);
    $('modal-doc-viewer-backdrop')?.addEventListener('click', closeViewer);
    $('btn-doc-viewer-download')?.addEventListener('click', () => {
      if (currentViewerFile) downloadDocFile(currentViewerFile);
    });
    $('btn-refresh-docs')?.addEventListener('click', () => {
      if (docState.activeFolder) {
        loadActiveFolderFiles();
      } else {
        loadFoldersView();
      }
    });

    $('btn-docs-back-folders')?.addEventListener('click', backToFolders);
    $('docs-search-input')?.addEventListener('input', renderFoldersGrid);
    $('docs-file-search-input')?.addEventListener('input', renderActiveFiles);

    $('toggle-public-docs-inline')?.addEventListener('change', (e) => {
      handleTogglePublicDocs(e.target.checked);
    });

    $('btn-toggle-create-folder')?.addEventListener('click', () => {
      const box = $('docs-create-folder-box');
      if (box) box.classList.toggle('hidden');
    });

    $('btn-cancel-create-folder')?.addEventListener('click', () => {
      $('docs-create-folder-box')?.classList.add('hidden');
    });

    $('docs-create-folder-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!canManageDocs()) {
        setStatus('Bạn chưa được cấp quyền tạo mục tài liệu.', true);
        return;
      }
      const title = ($('docs-folder-title-input')?.value || '').trim();
      const desc = ($('docs-folder-desc-input')?.value || '').trim();
      const icon = $('docs-folder-icon-select')?.value || '📁';
      if (!title) {
        setStatus('Vui lòng nhập tên mục tài liệu.', true);
        return;
      }
      const btn = $('btn-submit-create-folder');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Đang tạo...';
      }
      try {
        const u = docState.getCurrentUser();
        await window.QuizDB.createDocFolder({
          title,
          description: desc,
          icon,
          created_by: u?.username || '',
          created_by_name: u?.display_name || u?.username || '',
        });
        $('docs-folder-title-input').value = '';
        $('docs-folder-desc-input').value = '';
        $('docs-create-folder-box')?.classList.add('hidden');
        setStatus(`✓ Đã tạo mục "${title}".`);
        await loadFoldersView();
      } catch (err) {
        setStatus(err.message || 'Lỗi khi tạo mục.', true);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = '✓ Tạo mục';
        }
      }
    });

    $('btn-delete-active-folder')?.addEventListener('click', async () => {
      const folder = docState.activeFolder;
      if (!folder || !window.QuizDB?.isAdminLike(docState.getCurrentUser())) return;
      if (!confirm(`Xóa mục "${folder.title}" cùng toàn bộ tài liệu bên trong?`)) return;
      try {
        await window.QuizDB.deleteDocFolder(folder.id);
        setStatus(`🗑 Đã xóa mục "${folder.title}".`);
        backToFolders();
      } catch (err) {
        setStatus(err.message || 'Lỗi khi xóa mục.', true);
      }
    });

    $('docs-upload-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!docState.activeFolder) return;
      if (!canManageDocs()) {
        setStatus('Bạn chưa được cấp quyền đẩy file tài liệu.', true);
        return;
      }
      const fileInput = $('docs-file-input');
      const linkInput = $('docs-link-input');
      const nameInput = $('docs-link-name-input');
      const noteInput = $('docs-file-note-input');
      const fileObj = fileInput?.files?.[0] || null;
      const extUrl = (linkInput?.value || '').trim();
      const note = (noteInput?.value || '').trim();

      if (!fileObj && !extUrl) {
        setStatus('Vui lòng chọn 1 file từ máy HOẶC dán link tài liệu (Google Drive, PDF...).', true);
        return;
      }
      if (fileObj && fileObj.size > MAX_FILE_BYTES) {
        setStatus('File lớn hơn 10 MB — vui lòng tải lên Google Drive rồi dán link vào ô bên dưới để lưu nhanh hơn nhé!', true);
        return;
      }
      if (extUrl && !/^https?:\/\//i.test(extUrl)) {
        setStatus('Đường link tài liệu phải bắt đầu bằng https:// hoặc http://', true);
        return;
      }

      const btn = $('btn-submit-upload-doc');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ Đang tải lên...';
      }
      try {
        const u = docState.getCurrentUser();
        let dataUrl = '';
        let fileName = (nameInput?.value || '').trim();
        let mimeType = '';
        let size = 0;

        if (fileObj) {
          dataUrl = await readFileAsDataUrl(fileObj);
          fileName = fileName || fileObj.name;
          mimeType = fileObj.type || '';
          size = fileObj.size || 0;
        } else {
          fileName = fileName || extUrl.replace(/^https?:\/\//i, '').slice(0, 60);
        }

        await window.QuizDB.uploadDocFile({
          folderId: docState.activeFolder.id,
          fileName,
          mimeType,
          size,
          note,
          uploaded_by: u?.username || '',
          uploaded_by_name: u?.display_name || u?.username || '',
          dataUrl,
          externalUrl: fileObj ? '' : extUrl,
        });

        if (fileInput) fileInput.value = '';
        if (linkInput) linkInput.value = '';
        if (nameInput) nameInput.value = '';
        if (noteInput) noteInput.value = '';

        setStatus(`✓ Đã thêm tài liệu "${fileName}" vào mục "${docState.activeFolder.title}".`);
        await loadActiveFolderFiles();
        refreshSummary();
      } catch (err) {
        setStatus(err.message || 'Lỗi khi tải tài liệu lên.', true);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = '📤 Đẩy tài liệu vào mục này';
        }
      }
    });
  }

  window.QuizDocs = {
    init,
    openDocsView,
    refreshSummary,
    syncPermissionUI,
    setAllowPublicDocsState(val) {
      docState.allowPublicDocs = Boolean(val);
      syncPermissionUI();
    },
  };
})();
