/* EQUIPMALL V6.0 R4 — authenticated editorial publishing workspace.
   Stores public-site articles in the existing RLS-protected site_content row.
   Local mode is browser-only and never claims a remote publication. */
(function () {
  'use strict';
  if (window.__eqmAdminPublicationsR4) return;
  window.__eqmAdminPublicationsR4 = true;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const authorized = () => !eqmSupabase || (!!eqmAdminSession && ['super_admin', 'admin', 'editor'].includes(eqmAdminRole));
  const posts = () => {
    if (!Array.isArray(eqmSite.editorialPosts)) eqmSite.editorialPosts = [];
    return eqmSite.editorialPosts;
  };
  const marketCode = () => {
    try { return EQM_COUNTRY_CODES[state.market] || 'TG'; } catch (_) { return 'TG'; }
  };
  const safeMediaUrl = value => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    try {
      const url = new URL(raw, location.origin);
      const localAllowed = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && url.origin === location.origin;
      return url.protocol === 'https:' || localAllowed ? url.href : '';
    } catch (_) { return ''; }
  };
  const formatDate = value => {
    if (!value) return 'Non daté';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Non daté' : date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' });
  };
  const statusLabel = status => status === 'published' ? 'Publié' : 'Brouillon';

  function adminPanel() {
    const rows = posts().slice().sort((a, b) => String(b.updated_at || b.created_at || '').localeCompare(String(a.updated_at || a.created_at || '')));
    return `<section class="section eqm-r4-publication-admin" id="eqm-admin-publications">
      <div class="section-head"><div><h2>Publications du site</h2><p>Créez et gérez les actualités, annonces, articles et communications EQUIPMALL. Les publications enregistrées sur Supabase sont visibles sur la page publique.</p></div><span class="eqm-r4-pub-count">${rows.length} contenu(s)</span></div>
      <div class="eqm-r4-pub-layout">
        <div class="module-panel">
          <h3 id="eqm-r4-pub-form-title">Rédiger une publication</h3>
          <form data-eqm-publication-form>
            <input type="hidden" name="id" value="">
            <div class="form-grid">
              <div class="field full"><label>Titre *</label><input name="title" maxlength="180" required placeholder="Titre clair de la publication"></div>
              <div class="field full"><label>Résumé *</label><textarea name="excerpt" rows="2" maxlength="360" required placeholder="Résumé affiché dans la liste des actualités"></textarea></div>
              <div class="field full"><label>Contenu *</label><textarea name="body" rows="8" maxlength="12000" required placeholder="Rédigez le contenu de votre publication…"></textarea></div>
              <div class="field full"><label>URL de l’image (HTTPS)</label><input name="image_url" type="url" placeholder="https://…"><small class="form-help">Une image doit être hébergée sur une URL accessible. Les fichiers locaux non transférés ne seront pas visibles du public.</small></div>
              <div class="field"><label>Langue</label><select name="locale_code"><option value="fr">Français</option><option value="en">English</option><option value="pt">Português</option><option value="es">Español</option></select></div>
              <div class="field"><label>Marché</label><select name="market_code"><option value="ALL">Tous les marchés</option><option value="TG">Togo</option><option value="ML">Mali</option><option value="BF">Burkina Faso</option><option value="BJ">Bénin</option><option value="SN">Sénégal</option><option value="CI">Côte d’Ivoire</option><option value="GH">Ghana</option><option value="NG">Nigeria</option><option value="GM">Gambie</option><option value="NE">Niger</option></select></div>
              <div class="field"><label>Rubrique</label><select name="category"><option value="actualite">Actualité</option><option value="annonce">Annonce</option><option value="conseil">Conseil / Guide</option><option value="communique">Communiqué</option><option value="evenement">Événement</option></select></div>
              <div class="field"><label>Publication</label><select name="status"><option value="draft">Enregistrer comme brouillon</option><option value="published">Publier sur le site</option></select></div>
              <div class="field full eqm-r4-pub-actions"><button class="btn btn-orange" type="submit">Enregistrer la publication</button><button class="btn btn-outline" type="button" data-eqm-pub-reset>Nouvelle publication</button></div>
            </div>
          </form>
        </div>
        <div class="module-panel">
          <h3>Contenus enregistrés</h3>
          <div class="eqm-r4-pub-list">${rows.length ? rows.map(post => `<article class="eqm-r4-pub-row">
            <div class="eqm-r4-pub-row-top"><span class="eqm-r4-pub-category">${esc(post.category || 'actualite')}</span><span class="eqm-r4-pub-status ${post.status === 'published' ? 'is-published' : ''}">${statusLabel(post.status)}</span></div>
            <b>${esc(post.title || 'Sans titre')}</b><p>${esc(post.excerpt || '')}</p>
            <small>${esc(post.market_code || 'ALL')} · ${esc(String(post.locale_code || 'fr').toUpperCase())} · ${formatDate(post.published_at || post.updated_at || post.created_at)}</small>
            <div class="eqm-r4-pub-row-actions"><button type="button" class="btn btn-outline btn-small" data-eqm-pub-edit="${esc(post.id)}">Modifier</button><button type="button" class="btn btn-outline btn-small" data-eqm-pub-toggle="${esc(post.id)}" data-next-status="${post.status === 'published' ? 'draft' : 'published'}">${post.status === 'published' ? 'Dépublier' : 'Publier'}</button><button type="button" class="btn btn-outline btn-small" data-eqm-pub-delete="${esc(post.id)}">Supprimer</button></div>
          </article>`).join('') : '<p class="small muted">Aucune publication. Utilisez le formulaire pour créer votre premier contenu.</p>'}</div>
        </div>
      </div>
      <div class="notice mt-16">La publication distante est enregistrée dans Supabase, table <code>site_content</code>, clé <code>public</code>, sous les politiques RLS existantes. En mode local sans session Supabase, les modifications restent dans ce navigateur et ne sont pas visibles des visiteurs.</div>
    </section>`;
  }

  function publicPage() {
    const currentMarket = marketCode();
    const currentLocale = String(state.language || 'fr');
    const visible = posts().filter(post => post.status === 'published' &&
      (post.market_code === 'ALL' || !post.market_code || post.market_code === currentMarket) &&
      (!post.locale_code || post.locale_code === currentLocale || post.locale_code === 'all'))
      .sort((a, b) => String(b.published_at || b.created_at || '').localeCompare(String(a.published_at || a.created_at || '')));
    const cards = visible.map(post => {
      const image = safeMediaUrl(post.image_url);
      return `<article class="eqm-r4-publication-card">${image ? `<img src="${esc(image)}" alt="${esc(post.title)}" loading="lazy">` : ''}<div class="eqm-r4-publication-card-body"><span class="eqm-r4-pub-category">${esc(post.category || 'actualite')}</span><small>${formatDate(post.published_at || post.created_at)}</small><h2>${esc(post.title)}</h2><p class="eqm-r4-publication-excerpt">${esc(post.excerpt)}</p><details><summary>Lire la publication</summary><div class="eqm-r4-publication-body">${esc(post.body)}</div></details></div></article>`;
    }).join('');
    return `<main class="page eqm-r4-publications-page"><div class="wrap"><div class="page-title"><div class="crumb">EQUIPMALL / Actualités</div><h1>Actualités & publications</h1><p>Informations, annonces, conseils et actualités de l’écosystème EQUIPMALL et de ses partenaires.</p></div>${visible.length ? `<div class="eqm-r4-publication-grid">${cards}</div>` : `<div class="module-panel eqm-r4-publication-empty"><h2>Les publications arrivent bientôt.</h2><p>Les nouvelles actualités et communications publiées par l’équipe EQUIPMALL apparaîtront ici.</p></div>`}</div></main>`;
  }

  async function persistPosts(nextPosts) {
    eqmSite.editorialPosts = nextPosts;
    if (typeof eqmPersist === 'function') eqmPersist();
    else localStorage.setItem('eqm_site_config', JSON.stringify(eqmSite));
    if (eqmSupabase && eqmAdminSession) {
      const { error } = await eqmSupabase.from('site_content').upsert({ key: 'public', value: eqmSite, updated_by: eqmAdminSession.user.id });
      if (error) throw error;
      return 'remote';
    }
    return 'local';
  }

  function resetForm() {
    const form = document.querySelector('[data-eqm-publication-form]');
    if (!form) return;
    form.reset();
    form.elements.namedItem('id').value = '';
    const title = document.getElementById('eqm-r4-pub-form-title');
    if (title) title.textContent = 'Rédiger une publication';
  }

  function syncAdminNav() {
    const nav = document.querySelector('.eqm-admin-nav');
    if (!nav || !document.getElementById('eqm-admin-publications') || nav.querySelector('[data-eqm-admin-nav="eqm-admin-publications"]')) return;
    let group = nav.querySelector('[data-eqm-admin-group="Site public"]');
    if (!group) {
      group = document.createElement('details');
      group.className = 'eqm-admin-nav-group';
      group.dataset.eqmAdminGroup = 'Site public';
      group.innerHTML = '<summary><span class="eqm-admin-group-icon">▤</span><span class="eqm-admin-group-label">Site public</span><span class="eqm-admin-chevron">⌄</span></summary><div class="eqm-admin-nav-items"></div>';
      nav.prepend(group);
    }
    const items = group.querySelector('.eqm-admin-nav-items');
    if (!items) return;
    const link = document.createElement('a');
    link.href = '#/admin?tab=eqm-admin-publications';
    link.dataset.eqmAdminNav = 'eqm-admin-publications';
    link.innerHTML = '<span class="eqm-admin-link-icon">✎</span><span>Publications du site</span>';
    items.appendChild(link);
  }

  const previousRenderPage = window.renderPage;
  if (typeof previousRenderPage === 'function') {
    window.renderPage = function () {
      if (state.route === 'publications') return publicPage();
      let html = previousRenderPage();
      if (state.route === 'admin' && authorized() && html.includes('</main>') && !html.includes('id="eqm-admin-publications"')) {
        html = html.replace('</main>', adminPanel() + '</main>');
      }
      return html;
    };
  }
  const previousRender = window.render;
  if (typeof previousRender === 'function') {
    window.render = function () {
      previousRender();
      if (state.route === 'admin') requestAnimationFrame(syncAdminNav);
    };
  }

  document.addEventListener('submit', async event => {
    const form = event.target.closest('[data-eqm-publication-form]');
    if (!form) return;
    event.preventDefault();
    if (eqmSupabase && (!eqmAdminSession || !['super_admin', 'admin', 'editor'].includes(eqmAdminRole))) {
      toast('Connectez-vous avec un compte autorisé avant de publier.'); return;
    }
    const values = Object.fromEntries(new FormData(form).entries());
    const title = String(values.title || '').trim();
    const excerpt = String(values.excerpt || '').trim();
    const body = String(values.body || '').trim();
    const image = safeMediaUrl(values.image_url);
    if (title.length < 4 || excerpt.length < 12 || body.length < 30) {
      toast('Complétez le titre, le résumé et le contenu (minimum 30 caractères).'); return;
    }
    if (values.image_url && !image) { toast('L’image doit utiliser une URL HTTPS valide (ou une URL locale en aperçu local).'); return; }
    const previous = posts().slice();
    const now = new Date().toISOString();
    const id = String(values.id || (crypto.randomUUID ? crypto.randomUUID() : 'PUB-' + Date.now()));
    const existing = previous.find(item => String(item.id) === id);
    const next = {
      ...(existing || {}), id, title, excerpt, body, image_url: image,
      locale_code: ['fr', 'en', 'pt', 'es'].includes(values.locale_code) ? values.locale_code : 'fr',
      market_code: String(values.market_code || 'ALL').toUpperCase(),
      category: ['actualite', 'annonce', 'conseil', 'communique', 'evenement'].includes(values.category) ? values.category : 'actualite',
      status: values.status === 'published' ? 'published' : 'draft',
      created_at: existing?.created_at || now,
      updated_at: now,
      published_at: values.status === 'published' ? (existing?.published_at || now) : null,
      created_by: eqmAdminSession?.user?.id || null
    };
    const updated = [next, ...previous.filter(item => String(item.id) !== id)];
    try {
      const mode = await persistPosts(updated);
      toast(mode === 'remote' ? (next.status === 'published' ? 'Publication enregistrée et publiée sur le site.' : 'Brouillon synchronisé avec Supabase.') : 'Contenu enregistré dans ce navigateur uniquement. Exportez-le ou connectez Supabase pour le partager.');
      render();
    } catch (error) {
      const safeDraft = { ...next, status: 'draft', published_at: null };
      await persistPosts([safeDraft, ...previous.filter(item => String(item.id) !== id)]).catch(() => {});
      toast('Synchronisation Supabase impossible : le contenu a été conservé en brouillon local. ' + (error?.message || 'Vérifiez les droits RLS.'));
      render();
    }
  }, true);

  document.addEventListener('click', async event => {
    const reset = event.target.closest('[data-eqm-pub-reset]');
    if (reset) { resetForm(); return; }
    const edit = event.target.closest('[data-eqm-pub-edit]');
    if (edit) {
      const item = posts().find(post => String(post.id) === String(edit.dataset.eqmPubEdit));
      const form = document.querySelector('[data-eqm-publication-form]');
      if (!item || !form) return;
      for (const key of ['id', 'title', 'excerpt', 'body', 'image_url', 'locale_code', 'market_code', 'category', 'status']) {
        const control = form.elements.namedItem(key);
        if (control) control.value = item[key] ?? (key === 'market_code' ? 'ALL' : key === 'locale_code' ? 'fr' : key === 'status' ? 'draft' : '');
      }
      const title = document.getElementById('eqm-r4-pub-form-title');
      if (title) title.textContent = 'Modifier la publication';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const toggle = event.target.closest('[data-eqm-pub-toggle]');
    const remove = event.target.closest('[data-eqm-pub-delete]');
    if (!toggle && !remove) return;
    if (eqmSupabase && (!eqmAdminSession || !['super_admin', 'admin', 'editor'].includes(eqmAdminRole))) { toast('Connexion administrateur requise.'); return; }
    const id = (toggle || remove).dataset.eqmPubToggle || (toggle || remove).dataset.eqmPubDelete;
    const current = posts().find(item => String(item.id) === String(id));
    if (!current) return;
    if (remove && !window.confirm('Supprimer définitivement cette publication ?')) return;
    const previous = posts().slice();
    const now = new Date().toISOString();
    const updated = remove ? previous.filter(item => String(item.id) !== String(id)) : previous.map(item => String(item.id) === String(id) ? {
      ...item, status: toggle.dataset.nextStatus === 'published' ? 'published' : 'draft',
      published_at: toggle.dataset.nextStatus === 'published' ? (item.published_at || now) : null, updated_at: now
    } : item);
    try {
      const mode = await persistPosts(updated);
      toast(mode === 'remote' ? (remove ? 'Publication supprimée.' : 'Statut de publication mis à jour.') : 'Modification locale uniquement : non synchronisée avec le site public.');
    } catch (error) {
      eqmSite.editorialPosts = previous;
      if (typeof eqmPersist === 'function') eqmPersist();
      toast('Mise à jour distante impossible : les données locales ont été rétablies. ' + (error?.message || 'droits RLS'));
    }
    render();
  }, true);

  // The public route is part of the same site-content record; load it again after
  // the existing startup fetch has completed so remote editorial posts are shown.
  if (!Array.isArray(eqmSite.editorialPosts)) eqmSite.editorialPosts = [];
  if (state.route === 'admin' || state.route === 'publications') render();
  const previousFooter = window.footer;
  if (typeof previousFooter === 'function') {
    window.footer = function () {
      let html = previousFooter();
      if (!html.includes('data-eqm-publications-link')) {
        html = html.replace(/(<div class="footer-col"><h4>Aide &(?:amp;)? informations<\/h4>)/, '$1<a href="/publications/" data-eqm-publications-link>Actualités & publications</a>');
      }
      return html;
    };
  }
})();
