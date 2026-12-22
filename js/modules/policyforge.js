/* PolicyForge business module: AI-generated privacy policy, ToS and cookie notice (local-first, BYOK).
   Flow: site info form (data collected / third parties / storage / regions) -> generate a policy or
   terms template -> missing-item checklist -> multilingual output -> export (.md/.txt, Pro).
   Free: 1 basic privacy policy for one site (local template, unlimited, no key needed) plus 1 AI
   generation (soft limit). Pro: all three document types, multiple sites, any language, export.
   PolicyForge is a template generator, not a law firm; it does not provide legal advice and does not
   guarantee compliance with GDPR, CCPA or any other law. v1 excludes cloud storage, collaboration,
   subscriptions and external legal/regulatory APIs. */

export const MODULE = {
  id: 'policyforge',
  title: 'Generate',
  order: 70,
  async init(ctx) {
    const api = makePolicyForge(ctx.config, ctx);
    ctx.policyforge = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

export function makePolicyForge(config, ctx) {
  const aiLimit = (ctx && ctx.limit) || null;
  const maxAI = (aiLimit && aiLimit.max) || 1;
  const isPro = () => Boolean(ctx && ctx.pro && ctx.pro.isPro && ctx.pro.isPro());
  const CAPTION = 'Templates are informational only and may not cover your jurisdiction. Not legal advice. Review before publishing.';
  const SCOPE = 'PolicyForge is a template generator. It does not provide legal advice and does not guarantee compliance with GDPR, CCPA or any other law. Generated documents are templates and may not suit your specific business, jurisdiction, or data practices.';
  const DOC_TYPES = [
    { id: 'privacy', label: 'Privacy Policy' },
    { id: 'tos', label: 'Terms of Service' },
    { id: 'cookie', label: 'Cookie Notice' }
  ];
  const DATA_ITEMS = ['Email address', 'Name', 'Usage analytics', 'Cookies', 'Payment details', 'IP address', 'None of the above'];
  const THIRD_PARTIES = ['Google Analytics', 'Cloud hosting', 'Payment processor', 'Email service', 'Advertising network', 'None'];
  const REGIONS = ['United States (CCPA)', 'European Union (GDPR)', 'United Kingdom', 'Australia', 'Canada', 'Global'];
  const LANGS = [{ id: 'en', label: 'English' }, { id: 'de', label: 'Deutsch' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- local template builder (no AI, always available) ---------- */
  function buildLocalTemplate(site, type, lang) {
    const s = site || {};
    const fields = s.fields || {};
    const name = s.name || 'your website';
    const url = s.url || 'your-domain.com';
    const email = fields.email || 'you@your-domain.com';
    const data = (fields.data || []).filter(Boolean);
    const third = (fields.thirdParties || []).filter(Boolean);
    const region = fields.region || 'your jurisdiction';
    const date = new Date().toISOString().slice(0, 10);
    const header = (title) => '#' + (title === 'Privacy Policy' ? ' Privacy Policy' : title === 'Terms of Service' ? ' Terms of Service' : ' Cookie Notice') + ' for ' + name + '\n\n_Last updated: ' + date + '._\n\n';
    const privacy = header('Privacy Policy') +
      '## 1. Who we are\n\n' + name + ' ("we", "us") operates ' + url + '. This policy explains what personal data we collect and how we use it.\n\n' +
      '## 2. Data we collect\n\n' + (data.length ? 'We may collect the following categories of data: ' + data.join(', ') + '.' : 'We do not collect personal data beyond what is necessary to operate the service.') + '\n\n' +
      '## 3. Third parties\n\n' + (third.length ? 'We share data with the following service providers: ' + third.join(', ') + '. They process data on our behalf under their own terms.' : 'We do not share personal data with third parties except as required by law.') + '\n\n' +
      '## 4. Storage location\n\n' + (fields.storage || 'Data is stored in the region you operate in.') + '\n\n' +
      '## 5. Your rights\n\nDepending on your jurisdiction (' + region + '), you may have the right to access, correct, delete, or export your data. Contact us at ' + email + ' to exercise these rights.\n\n' +
      '## 6. Contact\n\nQuestions about this policy: ' + email + '\n\n' +
      '_This is a local template for your information only. It is not legal advice and does not guarantee compliance. Have it reviewed by a qualified professional before publishing._';
    if (type === 'tos') {
      return header('Terms of Service') +
        '## 1. Agreement\n\nBy using ' + url + ' you agree to these terms.\n\n' +
        '## 2. Use of the service\n\nYou may use the service for lawful purposes only. You are responsible for content you submit.\n\n' +
        '## 3. Payments\n\nPaid features are handled by our payment provider under its own terms.\n\n' +
        '## 4. Disclaimer\n\nThe service is provided "as is", without warranty. We are not liable for indirect or consequential damages.\n\n' +
        '## 5. Contact\n\nQuestions: ' + email + '\n\n' +
        '_This is a local template for your information only. It is not legal advice and does not guarantee compliance. Have it reviewed by a qualified professional before publishing._';
    }
    if (type === 'cookie') {
      return header('Cookie Notice') +
        '## 1. What are cookies\n\nCookies are small files stored on your device. We use them to keep the service working and, with your consent, to measure usage.\n\n' +
        '## 2. Cookies we use\n\n' + (data.includes('Cookies') ? 'We use analytics cookies. You can block them in your browser settings.' : 'We use essential cookies to keep the service working.') + '\n\n' +
        '## 3. Managing cookies\n\nYou can delete or block cookies in your browser settings at any time.\n\n' +
        '_This is a local template for your information only. It is not legal advice and does not guarantee compliance. Have it reviewed by a qualified professional before publishing._';
    }
    return privacy;
  }

  function checklistFor(site, type) {
    const s = site || {};
    const fields = s.fields || {};
    const items = [
      { item: 'Controller identity and contact', present: Boolean(fields.email) },
      { item: 'Purpose of processing', present: true },
      { item: 'Data categories collected', present: Boolean((fields.data || []).length) },
      { item: 'Third-party recipients', present: Boolean((fields.thirdParties || []).length) },
      { item: 'Storage location / transfer', present: Boolean(fields.storage) },
      { item: 'Retention period', present: Boolean(fields.retention) },
      { item: 'User rights', present: true },
      { item: 'Contact and complaints', present: Boolean(fields.email) }
    ];
    return items;
  }

  /* ---------- AI generation (BYOK, no proxy) ---------- */
  function sitePrompt(site, type, lang) {
    const s = site || {};
    const fields = s.fields || {};
    return 'Generate a ' + type + ' template for a site called "' + (s.name || 'your site') + '" at ' + (s.url || 'your-domain.com') +
      '. Data collected: ' + (fields.data || []).join(', ') + '. Third parties: ' + (fields.thirdParties || []).join(', ') +
      '. Storage: ' + (fields.storage || 'not specified') + '. Region: ' + (fields.region || 'not specified') + '. Language: ' + (lang || 'en') + '.';
  }
  async function generate(opts) {
    opts = opts || {};
    const site = opts.site;
    if (!site || !site.name) return { ok: false, error: 'Fill in the site name first.' };
    const type = opts.type || 'privacy';
    const lang = opts.lang || 'en';
    if (!isPro() && type !== 'privacy') {
      return { ok: false, error: 'Terms of Service and Cookie Notice are Pro features. Upgrade to Pro to generate all three document types.' };
    }
    if (opts.mock) {
      return { ok: true, local: false, mock: true, data: MOCK_AI, type, lang, content: MOCK_AI.content };
    }
    const apiKey = (ctx.settings && ctx.settings.getKey()) || '';
    if (!apiKey) {
      // No key -> honest local template fallback (clearly labeled, not fake AI).
      const content = buildLocalTemplate(site, type, lang);
      return { ok: true, local: true, data: null, type, lang, content, checklist: checklistFor(site, type) };
    }
    if (!isPro() && aiLimit && aiLimit.remaining() === 0) {
      return { ok: false, error: 'Free plan AI generation is used up. Pro removes the limit.' };
    }
    const r = await ctx.gemini.extract(sitePrompt(site, type, lang), { apiKey, provider: 'gemini' });
    if (!r.ok) return { ok: false, error: r.error || 'AI generation failed.' };
    if (!isPro() && aiLimit) aiLimit.recordUsage();
    const content = (r.data && (r.data.content || r.data.summary)) || '';
    return { ok: true, local: false, data: r.data, type, lang, content, checklist: (r.data && r.data.checklist) || checklistFor(site, type) };
  }

  /* ---------- DB ---------- */
  async function listSites() {
    return (await ctx.db.getAll('sites')).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  async function listDocs(siteId) {
    return (await ctx.db.getAll('docs')).filter((d) => d.siteId === siteId)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  async function saveSite(site) {
    const rec = { id: site.id || ('site-' + Date.now()), name: site.name, url: site.url, fields: site.fields, createdAt: new Date().toISOString() };
    if (site.id) await ctx.db.update('sites', site.id, rec);
    else await ctx.db.add('sites', rec);
    return { ok: true, id: rec.id };
  }
  async function saveDoc(siteId, type, content, lang) {
    const id = await ctx.db.add('docs', { siteId, type, content, lang, createdAt: new Date().toISOString() });
    return { ok: true, id };
  }
  async function removeSite(id) { await ctx.db.remove('sites', id); return { ok: true }; }

  /* ---------- export (Pro) ---------- */
  function download(filename, text) {
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function exportDoc(doc, format) {
    if (!isPro()) return { ok: false, error: 'Export is a Pro feature. Upgrade to Pro to export your documents.' };
    const ext = format === 'txt' ? 'txt' : 'md';
    download('policyforge-' + (doc.type || 'doc') + '.' + ext, doc.content || '');
    return { ok: true, file: 'policyforge-' + (doc.type || 'doc') + '.' + ext };
  }

  /* ---------- UI ---------- */
  async function render(el) {
    const api = el.__api;
    const sites = await listSites();
    const current = sites[0];
    const aiLeft = aiLimit ? aiLimit.remaining() : maxAI;

    const siteOptions = sites.map((s) => '<option value="' + esc(s.id) + '"' + (current && s.id === current.id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('');
    const docRows = current ? (await listDocs(current.id)).map((d) =>
      '<div class="item"><b>' + esc(d.type) + '</b> <span class="muted small">' + esc(d.lang) + ' · ' + esc(String(d.createdAt).slice(0, 10)) + '</span>' +
      '<span class="grow"></span><button class="ghost" data-export="' + esc(d.id) + '" data-fmt="md">.md</button><button class="ghost" data-export="' + esc(d.id) + '" data-fmt="txt">.txt</button></div>').join('') : '';
    const docs = current ? await listDocs(current.id) : [];
    const currentDoc = docs[0];

    el.innerHTML =
      '<div class="panel"><h2>Site information</h2>' +
      '<div class="row"><input data-x="name" placeholder="Site name" value="' + esc(current ? current.name : '') + '" style="flex:1" /><input data-x="url" placeholder="Site URL (your-domain.com)" value="' + esc(current ? current.url : '') + '" style="flex:1" /></div>' +
      '<label><span>Owner / contact email</span><input data-x="email" placeholder="you@your-domain.com" value="' + esc(current && current.fields ? current.fields.email : '') + '" /></label>' +
      '<label><span>Data collected</span><div class="chips" data-x="data"></div></label>' +
      '<label><span>Third-party services</span><div class="chips" data-x="third"></div></label>' +
      '<label><span>Storage location</span><input data-x="storage" placeholder="e.g. EU data centre" value="' + esc(current && current.fields ? current.fields.storage : '') + '" /></label>' +
      '<label><span>Retention period</span><input data-x="retention" placeholder="e.g. 24 months" value="' + esc(current && current.fields ? current.fields.retention : '') + '" /></label>' +
      '<label><span>Region / jurisdiction</span><select data-x="region">' + REGIONS.map((r) => '<option value="' + esc(r) + '"' + (current && current.fields && current.fields.region === r ? ' selected' : '') + '>' + esc(r) + '</option>').join('') + '</select></label>' +
      '<div class="row"><button class="primary" data-x="save">Save site</button></div>' +
      '<p class="muted small" data-x="notice"></p></div>' +
      '<div class="panel"><h2>Generate</h2>' +
      '<div class="row"><select data-x="type">' + DOC_TYPES.map((t) => '<option value="' + t.id + '">' + t.label + '</option>').join('') + '</select>' +
      '<select data-x="lang">' + LANGS.map((l) => '<option value="' + l.id + '">' + l.label + '</option>').join('') + '</select></div>' +
      '<div class="row"><button class="ghost" data-x="gen">Generate</button><button class="ghost" data-x="genmock">Preview (offline demo)</button></div>' +
      '<p class="muted small">' + (isPro() ? 'Pro: all three document types, any language, unlimited.' : 'Free: privacy policy only, ' + aiLeft + ' AI generation left (soft limit). Pro unlocks all types and languages.') + '</p>' +
      '<div data-x="genout" class="small"></div>' +
      '<p class="muted small">' + CAPTION + ' ' + SCOPE + '</p></div>' +
      '<div class="panel"><h2>Your documents</h2><div class="list" data-x="docs">' + (docRows || '<p class="muted">No documents yet. Save a site, then generate.</p>') + '</div></div>';

    const q = (x) => el.querySelector('[data-x="' + x + '"]');
    const sel = (id) => el.querySelector('[data-x="' + id + '"]');
    const collectData = () => Array.from(el.querySelectorAll('[data-data]:checked')).map((c) => c.value);
    const collectThird = () => Array.from(el.querySelectorAll('[data-third]:checked')).map((c) => c.value);

    function renderChips() {
      const cur = current && current.fields ? current.fields : {};
      q('data').innerHTML = DATA_ITEMS.map((d) => '<label class="chip"><input type="checkbox" data-data value="' + esc(d) + '"' + ((cur.data || []).includes(d) ? ' checked' : '') + ' />' + esc(d) + '</label>').join('');
      q('third').innerHTML = THIRD_PARTIES.map((t) => '<label class="chip"><input type="checkbox" data-third value="' + esc(t) + '"' + ((cur.thirdParties || []).includes(t) ? ' checked' : '') + ' />' + esc(t) + '</label>').join('');
    }
    renderChips();

    function currentSite() {
      return { id: current ? current.id : null, name: q('name').value.trim(), url: q('url').value.trim(), fields: { email: q('email').value.trim(), data: collectData(), thirdParties: collectThird(), storage: q('storage').value.trim(), retention: q('retention').value.trim(), region: q('region').value } };
    }
    function renderGen(res) {
      const box = q('genout');
      const note = res.local ? '<p class="muted small">Local template (no AI key needed). Not legal advice; review before publishing.</p>' : (res.mock ? '<p class="muted small">Demo output - runs offline and does not use an AI model. Add your own Gemini key in Settings for real generation.</p>' : '');
      const cl = (res.checklist || []).map((c) => '<li>' + (c.present ? '✅' : '⚠️') + ' ' + esc(c.item) + '</li>').join('');
      box.innerHTML = note + '<pre class="small">' + esc(res.content || '') + '</pre>' + (cl ? '<p><b>Missing-item checklist:</b></p><ul>' + cl + '</ul>' : '') +
        '<div class="row"><button class="ghost" data-save="1">Save document</button></div>' + '<p class="muted small">' + CAPTION + '</p>';
      // The save button is injected above, so bind it here: binding during the initial
      // render would attach to a node that does not exist yet, leaving it a dead button.
      const saveBtn = box.querySelector('[data-save]');
      if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
          const type = q('type').value, lang = q('lang').value;
          const pre = box.querySelector('pre');
          // Persist the site first so the document is always attached to a real site record.
          const s = await api.saveSite(currentSite());
          const siteId = (s && s.ok && s.id) ? s.id : (current ? current.id : ('site-' + Date.now()));
          await api.saveDoc(siteId, type, pre ? pre.textContent : '', lang);
          await render(el);
        });
      }
    }

    q('save').addEventListener('click', async () => {
      const r = await api.saveSite(currentSite());
      q('notice').textContent = r.ok ? 'Site saved locally.' : r.error;
      await render(el);
    });
    sel('gen').addEventListener('click', async () => {
      const r = await api.generate({ site: currentSite(), type: q('type').value, lang: q('lang').value });
      if (r.ok) { await api.saveSite(currentSite()); renderGen(r); }
      else q('genout').innerHTML = '<p class="muted small">' + esc(r.error || 'Generation failed.') + '</p>';
    });
    sel('genmock').addEventListener('click', async () => {
      const r = await api.generate({ site: currentSite(), type: q('type').value, lang: q('lang').value, mock: true });
      if (r.ok) renderGen(r);
      else q('genout').innerHTML = '<p class="muted small">' + esc(r.error || 'Generation failed.') + '</p>';
    });
    el.querySelectorAll('[data-export]').forEach((b) => {
      b.addEventListener('click', async () => {
        const d = docs.find((x) => String(x.id) === b.dataset.export);
        const r = await api.exportDoc(d, b.dataset.fmt);
        q('notice').textContent = r.ok ? 'Exported ' + r.file + '.' : r.error;
      });
    });
  }

  const MOCK_AI = {
    summary: 'Demo privacy policy template - runs offline and does not use an AI model. Add your own Gemini key in Settings for real generation.',
    content: '# Privacy Policy (demo)\n\n_This is demo content. Add your own Gemini key for real templates._\n\n## Who we are\n\nWe operate this site. This policy explains what data we collect.\n\n## Data we collect\n\nWe collect the data you specify in the form.\n\n_For your information only. Not legal advice; review before publishing._',
    checklist: [
      { item: 'Controller identity and contact', present: true },
      { item: 'Data categories collected', present: true },
      { item: 'Third-party recipients', present: true },
      { item: 'Retention period', present: false }
    ]
  };

  return { buildLocalTemplate, checklistFor, generate, listSites, listDocs, saveSite, saveDoc, removeSite, exportDoc, render };
}
