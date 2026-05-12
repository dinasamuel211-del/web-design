// ─── API BASE URL ─────────────────────────────────────────────────────────────
const API = 'api.php';

// ─── STATE ────────────────────────────────────────────────────────────────────
let editingId = null;

// ─── FETCH HELPERS ────────────────────────────────────────────────────────────
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ─── READ — load all projects ─────────────────────────────────────────────────
async function loadProjects() {
  try {
    const projects = await apiFetch(API);
    render(projects);
  } catch (err) {
    showGridError(err.message);
  }
}

// ─── RENDER ───────────────────────────────────────────────────────────────────
function render(projects) {
  const grid = document.getElementById('grid');
  updateStats(projects);

  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="big">🗂️</div>
        <p>No projects yet.<br>Click <strong>"+ Add Project"</strong> to get started.</p>
      </div>`;
    return;
  }

  grid.innerHTML = projects.map((p, i) => `
    <div class="project-card" style="animation-delay:${i * 0.06}s">
      <div class="card-top">
        <div class="card-emoji">${p.emoji || '📁'}</div>
        <div class="card-actions">
          <button class="btn-edit" onclick="editProject(${p.id})" title="Edit">✏️</button>
          <button class="btn-delete" onclick="deleteProject(${p.id})" title="Delete">🗑️</button>
        </div>
      </div>
      <div class="card-title">${escHtml(p.title)}</div>
      <div class="card-desc">${escHtml(p.description)}</div>
      <div class="card-tags">
        <span class="tag accent">${escHtml(p.category)}</span>
        ${(p.tags || []).map(t => `<span class="tag">${escHtml(t)}</span>`).join('')}
      </div>
      <div class="card-footer">
        <span class="card-date">${formatDate(p.created_at)}</span>
        ${p.url ? `<a class="card-link" href="${escHtml(p.url)}" target="_blank">View ↗</a>` : ''}
      </div>
    </div>
  `).join('');
}

function updateStats(projects) {
  document.getElementById('stat-total').textContent  = projects.length;
  document.getElementById('stat-web').textContent    = projects.filter(p => p.category === 'Web App' || p.category === 'API').length;
  document.getElementById('stat-design').textContent = projects.filter(p => p.category === 'Design').length;
  document.getElementById('stat-other').textContent  = projects.filter(p => p.category === 'Mobile' || p.category === 'Other').length;
  document.getElementById('count-label').textContent = `${projects.length} project${projects.length !== 1 ? 's' : ''}`;
}

function showGridError(msg) {
  document.getElementById('grid').innerHTML = `
    <div class="empty-state" style="grid-column:1/-1">
      <div class="big">⚠️</div>
      <p style="color:#ff4f4f">${escHtml(msg)}</p>
    </div>`;
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function openModal(project = null) {
  editingId = project ? project.id : null;
  document.getElementById('modal-heading').textContent = project ? 'Edit Project' : 'New Project';
  document.getElementById('f-title').value    = project?.title || '';
  document.getElementById('f-desc').value     = project?.description || '';
  document.getElementById('f-category').value = project?.category || 'Web App';
  document.getElementById('f-tags').value     = (project?.tags || []).join(', ');
  document.getElementById('f-url').value      = project?.url || '';
  document.getElementById('f-emoji').value    = project?.emoji || '';
  document.getElementById('overlay').classList.add('open');
  document.getElementById('f-title').focus();
}

function closeModal() {
  document.getElementById('overlay').classList.remove('open');
  editingId = null;
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('overlay')) closeModal();
}

// ─── CREATE & UPDATE ──────────────────────────────────────────────────────────
async function saveProject() {
  const title = document.getElementById('f-title').value.trim();
  const desc  = document.getElementById('f-desc').value.trim();
  if (!title || !desc) { toast('⚠️ Title and description are required.'); return; }

  const payload = {
    title,
    description: desc,
    category:    document.getElementById('f-category').value,
    tags:        document.getElementById('f-tags').value.split(',').map(t => t.trim()).filter(Boolean),
    url:         document.getElementById('f-url').value.trim(),
    emoji:       document.getElementById('f-emoji').value.trim() || '📁',
  };

  setSaveLoading(true);

  try {
    if (editingId) {
      await apiFetch(`${API}?id=${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      toast('✅ Project updated!');
    } else {
      await apiFetch(API, { method: 'POST', body: JSON.stringify(payload) });
      toast('✅ Project added!');
    }
    closeModal();
    loadProjects();
  } catch (err) {
    toast(`❌ ${err.message}`);
  } finally {
    setSaveLoading(false);
  }
}

// ─── READ (single — for edit modal) ──────────────────────────────────────────
async function editProject(id) {
  try {
    const project = await apiFetch(`${API}?id=${id}`);
    openModal(project);
  } catch (err) {
    toast(`❌ ${err.message}`);
  }
}

// ─── DELETE ───────────────────────────────────────────────────────────────────
async function deleteProject(id) {
  if (!confirm('Delete this project?')) return;
  try {
    await apiFetch(`${API}?id=${id}`, { method: 'DELETE' });
    toast('🗑️ Project deleted.');
    loadProjects();
  } catch (err) {
    toast(`❌ ${err.message}`);
  }
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

// ─── UTILS ────────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function setSaveLoading(state) {
  const btn = document.querySelector('.btn-save');
  btn.disabled = state;
  btn.textContent = state ? 'Saving...' : 'Save Project';
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
loadProjects();

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });