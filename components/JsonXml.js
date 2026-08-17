/**
 * JsonXml.js - JSON ↔ XML 互转
 */
(function () {
  window.JsonXml = {
    name: 'JsonXml',
    data() { return { input: '', output: '', mode: 'json2xml', error: '' }; },
    methods: {
      jsonToXml(obj, root) {
        root = root || 'root';
        const build = (key, val) => {
          if (val === null || val === undefined) return `<${key}/>`;
          if (Array.isArray(val)) return val.map(v => build(key, v)).join('');
          if (typeof val === 'object') {
            const children = Object.keys(val).map(k => build(k, val[k])).join('');
            return `<${key}>${children}</${key}>`;
          }
          return `<${key}>${String(val).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</${key}>`;
        };
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + build(root, obj);
      },
      xmlToJson(xmlStr) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(xmlStr, 'text/xml');
        if (doc.querySelector('parsererror')) throw new Error('XML 解析失败');
        const build = (node) => {
          const obj = {};
          node.childNodes.forEach(child => {
            if (child.nodeType === 1) {
              const val = build(child);
              const text = child.textContent.trim();
              if (obj[child.nodeName]) {
                if (!Array.isArray(obj[child.nodeName])) obj[child.nodeName] = [obj[child.nodeName]];
                obj[child.nodeName].push(text && !Object.keys(val).length ? text : val);
              } else {
                obj[child.nodeName] = text && !Object.keys(val).length ? text : val;
              }
            }
          });
          return obj;
        };
        const root = doc.documentElement;
        const result = {}; result[root.nodeName] = build(root);
        return JSON.stringify(result, null, 2);
      },
      run() {
        this.error = '';
        try {
          if (this.mode === 'json2xml') {
            const obj = JSON.parse(this.input);
            this.output = this.jsonToXml(obj);
          } else {
            this.output = this.xmlToJson(this.input);
          }
        } catch (e) { this.error = e.message; this.output = ''; }
      },
      swap() { this.input = this.output; this.mode = this.mode === 'json2xml' ? 'xml2json' : 'json2xml'; this.run(); },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.run(); }, 400); this.$watch('input', () => d.call(this)); this.$watch('mode', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>输入</label>
          <div class="info-row">
            <label style="margin:0;cursor:pointer"><input type="radio" value="json2xml" v-model="mode"> JSON → XML</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="xml2json" v-model="mode"> XML → JSON</label>
          </div>
          <textarea v-model="input" :placeholder="mode === 'json2xml' ? '输入 JSON...' : '输入 XML...'"></textarea>
          <div class="btns"><button @click="run">转换</button><button @click="swap" class="secondary">⇄ 互换</button><button @click="clear" class="secondary">清空</button></div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block">
          <label>输出</label>
          <div class="output"><pre style="margin:0;white-space:pre-wrap;">{{ output }}</pre></div>
          <div class="btns"><button @click="copy" :disabled="!output">复制</button></div>
        </div>
      </div>
    `
  };
})();
