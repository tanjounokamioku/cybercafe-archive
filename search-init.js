(async () => {
  const form = document.getElementById('searchform');
  if (!form) return;
  const input = form.querySelector('input[type="search"]');
  if (!input) return;

  // Disable the original submit (it pointed to wp search)
  form.addEventListener('submit', (e) => e.preventDefault());
  const submit = form.querySelector('input[type="submit"]');
  if (submit) submit.style.display = 'none';

  // Results container
  const results = document.createElement('div');
  results.id = 'cc-search-results';
  results.style.cssText = 'position:absolute;top:100%;left:0;right:0;background:#fff;border:1px solid #ddd;max-height:420px;overflow-y:auto;display:none;z-index:9999;box-shadow:0 4px 14px rgba(0,0,0,.15);font-family:system-ui,-apple-system,sans-serif;text-align:left';
  if (getComputedStyle(form).position === 'static') form.style.position = 'relative';
  form.appendChild(results);

  // Highlight style
  const style = document.createElement('style');
  style.textContent = '#cc-search-results mark{background:#fff3a8;padding:0 2px;color:inherit}#cc-search-results a:hover{background:#f6f6f6}';
  document.head.appendChild(style);

  let pagefind = null;
  const init = async () => {
    if (pagefind) return pagefind;
    pagefind = await import('/cybercafe-archive/pagefind/pagefind.js');
    await pagefind.init();
    return pagefind;
  };

  const escapeHtml = (s) => String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  let timer = null;
  const doSearch = async (q) => {
    if (!q) { results.style.display = 'none'; results.innerHTML = ''; return; }
    const pf = await init();
    const search = await pf.search(q);
    if (!search.results.length) {
      results.innerHTML = '<div style="padding:1em;color:#888">Nenhum resultado para "' + escapeHtml(q) + '"</div>';
      results.style.display = 'block';
      return;
    }
    const data = await Promise.all(search.results.slice(0, 15).map(r => r.data()));
    results.innerHTML = data.map(d => {
      const title = d.meta && d.meta.title ? escapeHtml(d.meta.title) : escapeHtml(d.url || 'Sem título');
      const excerpt = d.excerpt || '';
      return '<a href="' + escapeHtml(d.url) + '" style="display:block;padding:.75em 1em;border-bottom:1px solid #eee;color:#222;text-decoration:none;line-height:1.45"><div style="font-weight:600;margin-bottom:.25em;color:#1a1a1a">' + title + '</div><div style="font-size:.85em;color:#555">' + excerpt + '</div></a>';
    }).join('');
    results.style.display = 'block';
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    timer = setTimeout(() => doSearch(q), 200);
  });

  input.addEventListener('focus', () => {
    const q = input.value.trim();
    if (q) doSearch(q);
  });

  document.addEventListener('click', (e) => {
    if (!form.contains(e.target)) results.style.display = 'none';
  });
})();
