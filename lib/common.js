/**
 * common.js - Shared utility functions for Toolbox components
 * Includes tree parsers for JSON / XML / HTML / CSS / SQL / YAML
 */
window.Toolbox = {
  copy(text) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => this.toast('已复制')).catch(() => this.toast('复制失败', 'error'));
  },
  debounce(fn, ms = 400) { let t = null; return function(...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); }; },
  toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = `position:fixed;top:20px;left:50%;transform:translateX(-50%);background:${type==='error'?'#e74c3c':'#27ae60'};color:#fff;padding:8px 20px;border-radius:8px;font-size:0.9rem;z-index:99999;opacity:0;transition:opacity .3s;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.style.opacity = '1');
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 1500);
  },

  // ===================== Tree Node Helper =====================
  makeNode(name, value, type, meta, children) {
    return { name, value: value !== undefined ? value : null, type: type || 'text', meta: meta || '', children: children || null };
  },

  // ===================== JSON Tree Parser =====================
  jsonToTree(obj, key) {
    if (obj === null) return this.makeNode(key, 'null', 'null');
    if (typeof obj !== 'object') return this.makeNode(key, String(obj), typeof obj);
    const isArr = Array.isArray(obj);
    const keys = Object.keys(obj);
    const children = keys.map(k => this.jsonToTree(obj[k], isArr ? null : k));
    return this.makeNode(key, null, isArr ? 'array' : 'object', isArr ? `[${keys.length}]` : `{${keys.length}}`, children);
  },

  // ===================== XML Tree Parser =====================
  xmlToTree(xmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlStr, 'text/xml');
    if (doc.querySelector('parsererror')) throw new Error('XML 解析失败');
    const build = (el) => {
      const attrs = {};
      for (let i = 0; i < el.attributes.length; i++) {
        attrs[el.attributes[i].name] = el.attributes[i].value;
      }
      const childElements = Array.from(el.children);
      const text = el.textContent.trim();
      const attrStr = Object.keys(attrs).map(k => ` ${k}="${attrs[k]}"`).join('');
      const meta = attrStr ? attrStr : '';

      if (childElements.length === 0) {
        return this.makeNode('<' + el.nodeName + attrStr + '>', text || '', 'tag', '', null);
      }
      const children = childElements.map(c => build(c));
      return this.makeNode('<' + el.nodeName + attrStr + '>', null, 'tag', meta, children);
    };
    const root = doc.documentElement;
    return build(root);
  },

  // ===================== HTML Tree Parser =====================
  htmlToTree(htmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlStr, 'text/html');
    const VOID_TAGS = new Set(['img','br','hr','input','meta','link','area','base','col','embed','source','track','wbr']);
    const build = (el) => {
      if (el.nodeType === 3) { // text node
        const t = el.textContent.trim();
        if (!t) return null;
        return this.makeNode(null, t, 'text');
      }
      if (el.nodeType !== 1) return null;
      const tag = el.tagName.toLowerCase();
      const attrs = {};
      for (let i = 0; i < el.attributes.length; i++) attrs[el.attributes[i].name] = el.attributes[i].value;
      const attrStr = Object.keys(attrs).map(k => ` ${k}="${attrs[k]}"`).join('');
      const childNodes = Array.from(el.childNodes);
      const children = childNodes.map(c => build(c)).filter(c => c);
      if (VOID_TAGS.has(tag) || children.length === 0) {
        return this.makeNode('<' + tag + attrStr + '>', el.textContent.trim() || '', 'tag', '', null);
      }
      return this.makeNode('<' + tag + attrStr + '>', null, 'tag', '', children);
    };
    const body = doc.body;
    const children = Array.from(body.childNodes).map(c => build(c)).filter(c => c);
    return this.makeNode('<body>', null, 'tag', '', children.length ? children : null);
  },

  // ===================== CSS Tree Parser =====================
  cssToTree(cssStr) {
    // Remove comments
    const css = cssStr.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (!css) return this.makeNode(null, '', 'text');
    const children = [];
    // Split by top-level }
    const rules = [];
    let depth = 0, start = 0;
    for (let i = 0; i < css.length; i++) {
      if (css[i] === '{') { if (depth === 0) start = i; depth++; }
      else if (css[i] === '}') {
        depth--;
        if (depth === 0) { rules.push(css.slice(0, i + 1)); }
      }
    }
    // Re-parse properly
    const blocks = [];
    let remaining = css;
    while (remaining.trim()) {
      const openIdx = remaining.indexOf('{');
      if (openIdx === -1) break;
      const closeIdx = remaining.indexOf('}', openIdx);
      if (closeIdx === -1) break;
      const selector = remaining.slice(0, openIdx).trim();
      const body = remaining.slice(openIdx + 1, closeIdx).trim();
      blocks.push({ selector, body });
      remaining = remaining.slice(closeIdx + 1);
    }
    for (const block of blocks) {
      const decls = block.body.split(';').map(d => d.trim()).filter(d => d);
      const declChildren = decls.map(d => {
        const colonIdx = d.indexOf(':');
        const prop = colonIdx > 0 ? d.slice(0, colonIdx).trim() : d;
        const val = colonIdx > 0 ? d.slice(colonIdx + 1).trim() : '';
        return this.makeNode(prop, val, 'prop');
      });
      children.push(this.makeNode(block.selector, null, 'selector', '', declChildren));
    }
    return this.makeNode('CSS', null, 'root', '', children);
  },

  // ===================== SQL Tree Parser =====================
  sqlToTree(sqlStr) {
    const sql = sqlStr.replace(/\s+/g, ' ').trim();
    if (!sql) return this.makeNode(null, '', 'text');
    // Split by major clauses
    const clauses = /(SELECT|FROM|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|OFFSET|INSERT\s+INTO|VALUES|UPDATE|SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE|ADD|DROP|JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|INNER\s+JOIN|OUTER\s+JOIN|ON|UNION|AND|OR)/gi;
    const parts = sql.split(clauses);
    const children = [];
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i].trim();
      if (!part) continue;
      const isKeyword = clauses.test(part) && part.match(/^(SELECT|FROM|WHERE|GROUP|HAVING|ORDER|LIMIT|OFFSET|INSERT|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|ADD|DROP|JOIN|LEFT|RIGHT|INNER|OUTER|ON|UNION|AND|OR)/i);
      if (isKeyword) {
        const content = (parts[i + 1] || '').trim();
        children.push(this.makeNode(part.toUpperCase(), content, 'keyword'));
        i++; // skip content (consumed)
      } else {
        children.push(this.makeNode(null, part, 'text'));
      }
    }
    return this.makeNode('SQL', null, 'root', '', children);
  },

  // ===================== YAML Tree Parser =====================
  yamlToTree(yamlStr) {
    const lines = yamlStr.split('\n');
    const parseBlock = (lines, startIdx, indent) => {
      const children = [];
      let i = startIdx;
      while (i < lines.length) {
        const line = lines[i];
        if (!line.trim() || line.trim().startsWith('#')) { i++; continue; }
        const lineIndent = line.search(/\S/);
        if (lineIndent < indent) break;
        if (lineIndent > indent) { i++; continue; }
        const trimmed = line.trim();
        // list item
        if (trimmed.startsWith('- ')) {
          const val = trimmed.slice(2).trim();
          const colonIdx = val.indexOf(':');
          if (colonIdx > 0 && !val.startsWith('"')) {
            const key = val.slice(0, colonIdx).trim();
            const valRest = val.slice(colonIdx + 1).trim();
            if (!valRest) {
              // nested block
              const sub = parseBlock(lines, i + 1, indent + 2);
              children.push(this.makeNode('- ' + key, null, 'list-key', '', sub.children));
              i = sub.endIdx;
            } else {
              children.push(this.makeNode('- ' + key, valRest, 'list-key'));
              i++;
            }
          } else {
            children.push(this.makeNode('-', val, 'list-item'));
            i++;
          }
        } else {
          const colonIdx = trimmed.indexOf(':');
          if (colonIdx > 0) {
            const key = trimmed.slice(0, colonIdx).trim();
            const val = trimmed.slice(colonIdx + 1).trim();
            if (!val) {
              const sub = parseBlock(lines, i + 1, indent + 2);
              children.push(this.makeNode(key, null, 'key', '', sub.children));
              i = sub.endIdx;
            } else {
              children.push(this.makeNode(key, val, 'key'));
              i++;
            }
          } else {
            children.push(this.makeNode(null, trimmed, 'text'));
            i++;
          }
        }
      }
      return { children, endIdx: i };
    };
    const result = parseBlock(lines, 0, 0);
    return this.makeNode('YAML', null, 'root', '', result.children);
  },

  // ===================== Plain text fallback =====================
  textToTree(text) {
    return this.makeNode(null, text, 'text');
  },
};
