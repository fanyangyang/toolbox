/**
 * common.js - Shared utility functions for Toolbox components
 */
window.Toolbox = {
  /** Copy text to clipboard */
  copy(text) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      this.toast('已复制到剪贴板');
    }).catch(() => {
      this.toast('复制失败', 'error');
    });
  },

  /** Debounce helper */
  debounce(fn, ms = 400) {
    let timer = null;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  },

  /** Simple toast notification */
  toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = `position:fixed;top:20px;left:50%;transform:translateX(-50%);
      background:${type === 'error' ? '#e74c3c' : '#27ae60'};color:#fff;
      padding:8px 20px;border-radius:8px;font-size:0.9rem;z-index:9999;
      opacity:0;transition:opacity 0.3s;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 1500);
  },

  /** Download text as file */
  download(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  /** Format XML/HTML with indentation */
  formatXml(xml) {
    let formatted = '';
    let indent = '';
    xml = xml.replace(/>\s*</g, '><').trim();
    xml.split('><').forEach(function(node) {
      if (node.match(/^\/\w/)) indent = indent.substring(2);
      formatted += indent + '<' + node + '>\n';
      if (node.match(/^<?\w[^>]*[^/]$/) && !node.startsWith('?') && !node.startsWith('!')) indent += '  ';
    });
    return formatted.substring(1, formatted.length - 2);
  },

  /** Simple SQL formatter */
  formatSql(sql) {
    if (!sql || !sql.trim()) return '';
    const keywords = /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|ADD|DROP|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|HAVING|ORDER|LIMIT|OFFSET|UNION|AND|OR|NOT|NULL|IS|IN|LIKE|BETWEEN|EXISTS|CASE|WHEN|THEN|ELSE|END|AS|DISTINCT|COUNT|SUM|AVG|MAX|MIN)\b/gi;
    let formatted = sql.replace(/\s+/g, ' ').trim();
    formatted = formatted.replace(keywords, '\n$1').trim();
    return formatted.replace(/\n\s+/g, '\n  ');
  },

  /** Simple CSS formatter */
  formatCss(css) {
    if (!css || !css.trim()) return '';
    css = css.replace(/\s*\{\s*/g, ' {\n  ').replace(/\s*\}\s*/g, '\n}\n\n');
    css = css.replace(/\s*;\s*/g, ';\n  ').replace(/\s*:\s*/g, ': ');
    css = css.replace(/\n  \n/g, '\n').replace(/\n\n+/g, '\n\n').trim();
    return css;
  },

  /** Simple HTML formatter */
  formatHtml(html) {
    if (!html || !html.trim()) return '';
    let formatted = '';
    let indent = 0;
    const tokens = html.replace(/></g, '>\n<').split('\n');
    tokens.forEach(line => {
      line = line.trim();
      if (!line) return;
      if (line.match(/^<\/\w/)) indent = Math.max(0, indent - 2);
      formatted += ' '.repeat(indent) + line + '\n';
      if (line.match(/^<\w[^>]*>$/) && !line.match(/<\/\w/) && !line.match(/<img|<br|<hr|<input|<meta|<link/i)) indent += 2;
    });
    return formatted.trim();
  },
};
