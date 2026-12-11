/**
 * Lightweight Supabase REST client (no external SDK required, works on file:// and HTTPS)
 */
(() => {
  const SUPABASE_URL = 'https://lhndkkpcrwceiqxvmqtz.supabase.co';
  const SUPABASE_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxobmRra3BjcndjZWlxeHZtcXR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MDcwMzIsImV4cCI6MjExMjM4MzAzMn0.V4XLYm3Ips0ydALy-m_jAETXd2r2THEzKZRCsBaji5c';

  async function request(path, options = {}) {
    const headers = {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers,
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    if (!res.ok) {
      const msg = (data && (data.message || data.error_description || data.hint)) || `Lỗi kết nối (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  async function sha256(str) {
    const buf = new TextEncoder().encode(str);
    const hashBuf = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  window.QuizDB = {
    sha256,

    isAdminLike(user) {
      return Boolean(user && (user.role === 'admin' || user.role === 'coadmin'));
    },

    isUserAllowedToLogin(user) {
      if (!user || user.role === 'system') return false;
      return user.role === 'admin' || user.role === 'coadmin' || String(user.status || '').startsWith('approved');
    },

    canUserPublish(user) {
      return this.isUserAllowedToLogin(user);
    },

    canUserDirectPublish(user) {
      if (!user || user.role === 'system') return false;
      const st = String(user.status || '');
      return user.role === 'admin' || user.role === 'coadmin' || st === 'approved' || st === 'approved+docs';
    },

    hasUserDocPermission(user) {
      if (!user || user.role === 'system') return false;
      if (user.role === 'admin' || user.role === 'coadmin') return true;
      return String(user.status || '').includes('+docs');
    },

    buildUserStatus(canDirectPub, canDocs) {
      const base = canDirectPub ? 'approved' : 'approved_nopub';
      return canDocs ? `${base}+docs` : base;
    },

    async getAllowPublicDocs() {
      try {
        const rows = await request('app_users?username=eq.__sys_docs_public__&select=id,status');
        if (rows && rows[0]) {
          return rows[0].status === 'allow_public_docs:1';
        }
      } catch {
        // default false
      }
      return false;
    },

    async setAllowPublicDocs(enabled) {
      const val = enabled ? 'allow_public_docs:1' : 'allow_public_docs:0';
      const rows = await request('app_users?username=eq.__sys_docs_public__&select=id');
      if (rows && rows[0]) {
        return request(`app_users?id=eq.${encodeURIComponent(rows[0].id)}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ status: val }),
        });
      }
      return request('app_users', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username: '__sys_docs_public__',
          display_name: 'Public Docs Setting',
          password_hash: 'locked_system_row',
          role: 'system',
          status: val,
        }),
      });
    },

    async getRequireAccountApproval() {
      try {
        const rows = await request('app_users?username=eq.__sys_settings__&select=id,status');
        if (rows && rows[0]) {
          return rows[0].status !== 'require_approval:0';
        }
      } catch {
        // default to true
      }
      return true;
    },

    async setRequireAccountApproval(enabled) {
      const val = enabled ? 'require_approval:1' : 'require_approval:0';
      const rows = await request('app_users?username=eq.__sys_settings__&select=id');
      if (rows && rows[0]) {
        return request(`app_users?id=eq.${encodeURIComponent(rows[0].id)}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ status: val }),
        });
      }
      return request('app_users', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username: '__sys_settings__',
          display_name: 'System Settings',
          password_hash: 'locked_system_row',
          role: 'system',
          status: val,
        }),
      });
    },

    async registerUser(username, password, displayName) {
      const cleanUser = username.trim().toLowerCase();
      if (cleanUser.startsWith('__sys_') || cleanUser.startsWith('__doc_') || !/^[a-z0-9_.-]{3,30}$/.test(cleanUser)) {
        throw new Error('Tên tài khoản đăng nhập phải viết liền không dấu, không khoảng trắng (3–30 ký tự: a-z, 0-9, _, -, .).');
      }
      const cleanDisplay = (displayName || '').normalize('NFC').replace(/\s+/g, ' ').trim();
      if (!cleanDisplay || cleanDisplay.length < 2) {
        throw new Error('Vui lòng nhập tên hiển thị (ít nhất 2 ký tự).');
      }
      if (!password || password.length < 4) {
        throw new Error('Mật khẩu phải có ít nhất 4 ký tự.');
      }
      const existing = await request(`app_users?username=eq.${encodeURIComponent(cleanUser)}&select=id`);
      if (existing && existing.length > 0) {
        throw new Error('Tên tài khoản này đã tồn tại.');
      }
      const requireApproval = await this.getRequireAccountApproval();
      const password_hash = await sha256(password);
      const rows = await request('app_users', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username: cleanUser,
          display_name: cleanDisplay,
          password_hash,
          role: 'user',
          status: requireApproval ? 'pending' : 'approved_nopub',
        }),
      });
      return { ...rows[0], autoApproved: !requireApproval };
    },

    async loginUser(username, password) {
      const cleanUser = username.trim().toLowerCase();
      if (cleanUser.startsWith('__sys_') || cleanUser.startsWith('__doc_') || !/^[a-z0-9_.-]{3,30}$/.test(cleanUser)) {
        throw new Error('Tên tài khoản đăng nhập không hợp lệ (chỉ gồm chữ thường không dấu, số, _, -, .).');
      }
      const password_hash = await sha256(password);
      const rows = await request(
        `app_users?username=eq.${encodeURIComponent(cleanUser)}&select=id,username,display_name,password_hash,role,status,created_at`
      );
      if (!rows || rows.length === 0 || rows[0].role === 'system') {
        throw new Error('Tài khoản không tồn tại.');
      }
      const user = rows[0];
      if (user.password_hash !== password_hash) {
        throw new Error('Mật khẩu không chính xác.');
      }
      if (!this.isUserAllowedToLogin(user)) {
        throw new Error('Tài khoản của bạn đang chờ Admin duyệt mới được vào sử dụng web.');
      }
      delete user.password_hash;
      return user;
    },

    async getUserByUsername(username) {
      const rows = await request(
        `app_users?username=eq.${encodeURIComponent(username)}&select=id,username,display_name,role,status,created_at`
      );
      return rows && rows[0] ? rows[0] : null;
    },

    async listUsers() {
      return request('app_users?select=id,username,display_name,role,status,created_at&order=created_at.desc');
    },

    async updateUserStatus(userId, status) {
      return request(`app_users?id=eq.${encodeURIComponent(userId)}&role=neq.admin`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ status }),
      });
    },

    async updateUserRole(userId, role) {
      if (role !== 'user' && role !== 'coadmin') {
        throw new Error('Chỉ có thể chuyển giữa quyền thành viên và Co-Admin.');
      }
      return request(`app_users?id=eq.${encodeURIComponent(userId)}&role=neq.admin`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ role }),
      });
    },

    async deleteUser(userId) {
      return request(`app_users?id=eq.${encodeURIComponent(userId)}&role=neq.admin`, {
        method: 'DELETE',
      });
    },

    PENDING_QUIZ_PREFIX: '[PENDING_APPROVAL]',

    isQuizPending(quiz) {
      return typeof quiz?.description === 'string' && quiz.description.startsWith('[PENDING_APPROVAL]');
    },

    cleanQuizDescription(desc) {
      if (typeof desc !== 'string') return '';
      return desc.replace(/^\[PENDING_APPROVAL\]\s*/i, '').trim();
    },

    async listQuizzes() {
      return request('quizzes?select=id,title,description,author_username,question_count,questions,created_at&order=created_at.desc');
    },

    async publishQuiz({ title, description, author_username, questions, pending = false }) {
      const cleanDesc = (description || '').trim();
      const finalDesc = pending ? `[PENDING_APPROVAL] ${cleanDesc}`.trim() : cleanDesc;
      const rows = await request('quizzes', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          title: title.trim(),
          description: finalDesc,
          author_username,
          question_count: questions.length,
          questions,
        }),
      });
      return rows[0];
    },

    async approveQuiz(quizId, cleanDescription = '') {
      return request(`quizzes?id=eq.${encodeURIComponent(quizId)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ description: cleanDescription }),
      });
    },

    async deleteQuiz(quizId) {
      return request(`quizzes?id=eq.${encodeURIComponent(quizId)}`, {
        method: 'DELETE',
      });
    },

    async listAttempts(username) {
      return request(
        `quiz_attempts?username=eq.${encodeURIComponent(username)}&select=*&order=updated_at.desc&limit=30`
      );
    },

    async upsertAttempt(attempt) {
      const payload = {
        ...attempt,
        updated_at: new Date().toISOString(),
      };
      const rows = await request('quiz_attempts?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify(payload),
      });
      return rows && rows[0] ? rows[0] : payload;
    },

    async deleteAttempt(attemptId) {
      return request(`quiz_attempts?id=eq.${encodeURIComponent(attemptId)}`, {
        method: 'DELETE',
      });
    },

    async listUserUploads(username) {
      return request(
        `user_uploads?username=eq.${encodeURIComponent(username)}&select=id,username,file_name,source_type,question_count,questions,created_at&order=created_at.desc&limit=30`
      );
    },

    async saveUserUpload({ username, file_name, source_type, questions }) {
      const rows = await request('user_uploads', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username,
          file_name,
          source_type: source_type || 'file',
          question_count: questions.length,
          questions,
        }),
      });
      return rows && rows[0] ? rows[0] : null;
    },

    async deleteUserUpload(uploadId) {
      return request(`user_uploads?id=eq.${encodeURIComponent(uploadId)}`, {
        method: 'DELETE',
      });
    },

    // ===== STUDY MATERIALS (TÀI LIỆU HỌC TẬP) =====
    async listDocFolders() {
      const rows = await request(
        'user_uploads?username=eq.__doc_folder__&select=id,file_name,questions,created_at&order=created_at.desc'
      );
      return (rows || []).map((r) => {
        const meta = Array.isArray(r.questions) ? r.questions[0] || {} : r.questions || {};
        return {
          id: String(r.id),
          title: r.file_name || 'Mục tài liệu',
          description: meta.description || '',
          icon: meta.icon || '📁',
          created_by: meta.created_by || '',
          created_by_name: meta.created_by_name || meta.created_by || '',
          created_at: r.created_at,
        };
      });
    },

    async createDocFolder({ title, description, icon, created_by, created_by_name }) {
      const rows = await request('user_uploads', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username: '__doc_folder__',
          file_name: title.trim(),
          source_type: 'doc_folder',
          question_count: 0,
          questions: [
            {
              description: (description || '').trim(),
              icon: icon || '📁',
              created_by: created_by || '',
              created_by_name: created_by_name || created_by || '',
            },
          ],
        }),
      });
      return rows && rows[0] ? rows[0] : null;
    },

    async deleteDocFolder(folderId) {
      // Delete all files inside this folder first, then delete the folder
      await request(
        `user_uploads?username=eq.__doc_file__&source_type=eq.${encodeURIComponent(String(folderId))}`,
        { method: 'DELETE' }
      );
      return request(`user_uploads?id=eq.${encodeURIComponent(String(folderId))}`, {
        method: 'DELETE',
      });
    },

    async listDocFileCounts() {
      const rows = await request('user_uploads?username=eq.__doc_file__&select=id,source_type');
      const counts = new Map();
      let total = 0;
      (rows || []).forEach((r) => {
        const fid = String(r.source_type || '');
        counts.set(fid, (counts.get(fid) || 0) + 1);
        total++;
      });
      return { counts, total };
    },

    async listDocFilesInFolder(folderId) {
      const rows = await request(
        `user_uploads?username=eq.__doc_file__&source_type=eq.${encodeURIComponent(String(folderId))}&select=id,file_name,question_count,questions,created_at&order=created_at.desc`
      );
      return (rows || []).map((r) => {
        const payload = Array.isArray(r.questions) ? r.questions[0] || {} : r.questions || {};
        return {
          id: String(r.id),
          folderId: String(folderId),
          fileName: r.file_name || 'tai-lieu',
          size: Number(payload.size || r.question_count || 0),
          mimeType: payload.mimeType || '',
          note: payload.note || '',
          uploaded_by: payload.uploaded_by || '',
          uploaded_by_name: payload.uploaded_by_name || payload.uploaded_by || '',
          dataUrl: payload.dataUrl || '',
          externalUrl: payload.externalUrl || '',
          created_at: r.created_at,
        };
      });
    },

    async uploadDocFile({ folderId, fileName, mimeType, size, note, uploaded_by, uploaded_by_name, dataUrl, externalUrl }) {
      const rows = await request('user_uploads', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username: '__doc_file__',
          file_name: fileName.trim(),
          source_type: String(folderId),
          question_count: Math.max(0, Math.round(Number(size) || 0)),
          questions: [
            {
              mimeType: mimeType || '',
              size: Math.max(0, Math.round(Number(size) || 0)),
              note: (note || '').trim(),
              uploaded_by: uploaded_by || '',
              uploaded_by_name: uploaded_by_name || uploaded_by || '',
              dataUrl: dataUrl || '',
              externalUrl: externalUrl || '',
            },
          ],
        }),
      });
      return rows && rows[0] ? rows[0] : null;
    },

    async deleteDocFile(fileId) {
      return request(`user_uploads?id=eq.${encodeURIComponent(String(fileId))}`, {
        method: 'DELETE',
      });
    },
  };
})();
