const siteplanLanguages = ['vi', 'en', 'zh-CN', 'ja', 'ko'];
const siteplanLanguageKey = 'siteplan_ui_language';
let siteplanLocale = 'vi';
try {
  const selected = localStorage.getItem(siteplanLanguageKey);
  if (siteplanLanguages.includes(selected)) siteplanLocale = selected;
} catch {}
document.documentElement.lang = siteplanLocale;

function ui(text) {
  if (typeof text !== 'string' || siteplanLocale === 'vi') return text;
  const label = text.trim().replace(/\s+/g, ' ');
  const translated = Object.hasOwn(siteplanTranslations, label)
    ? siteplanTranslations[label][siteplanLanguages.indexOf(siteplanLocale) - 1] : '';
  if (!translated) return text;
  return text.slice(0, text.indexOf(text.trim())) + translated + text.slice(text.trimEnd().length);
}

function uiMarkup(markup) {
  if (siteplanLocale === 'vi') return markup;
  const safe = (text) => ui(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return markup
    .replace(/\b(title|placeholder|aria-label)="([^"]*)"/g, (attribute, name, value) =>
      ui(value) === value ? attribute : name + '="' + safe(value) + '"')
    .replace(/(^|>)([^<>]+)(?=<|$)/g, (fragment, edge, text) =>
      ui(text) === text ? fragment : edge + safe(text));
}

function uiTemplate(parts, ...values) {
  return parts.map((part, index) => uiMarkup(part) + (index < values.length ? String(values[index]) : '')).join('');
}

if (siteplanLocale !== 'vi') {
  const textNodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => node.parentElement?.closest('script, style, [data-language-picker]')
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  while (textNodes.nextNode()) {
    const node = textNodes.currentNode;
    node.nodeValue = ui(node.nodeValue);
  }
  for (const node of document.querySelectorAll('[title], [aria-label], [placeholder], meta[content]')) {
    for (const attribute of ['title', 'aria-label', 'placeholder', 'content']) {
      if (node.hasAttribute(attribute)) node.setAttribute(attribute, ui(node.getAttribute(attribute)));
    }
  }
}

const languagePicker = document.getElementById('siteplanLanguage');
if (languagePicker) {
  languagePicker.value = siteplanLocale;
  languagePicker.addEventListener('change', () => {
    const selected = languagePicker.value;
    if (selected === siteplanLocale || !siteplanLanguages.includes(selected)) return;
    try {
      localStorage.setItem(siteplanLanguageKey, selected);
      location.reload();
    } catch {
      languagePicker.value = siteplanLocale;
    }
  });
}
