/**
 * JsonCsv.js - JSON ↔ CSV 互转
 */
(function () {
  window.JsonCsv = {
    name: 'JsonCsv',
    data() { return { input: '', output: '', mode: 'json2csv', error: '' }; },
    methods: {
      jsonToCsv(jsonStr) {
        const arr = JSON.parse(jsonStr);
        if (!Array.isArray(arr) || arr.length === 0) throw new Error('需要非空 JSON 数组');
        const keys = Object.keys(arr[0]);
        const lines = [keys.join(',')];
        arr.forEach(row => {
          lines.push(keys.map(k => {
            const v = row[k];
            if (v === null || v === undefined) return '';
            const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
            return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
          }).join(','));
        });
        return lines.join('\n');
      },
      csvToJson(csvStr) {
        const lines = csvStr.trim().split('\n').filter(l => l.trim());
        if (lines.length < 2) throw new Error('CSV 至少需要表头 + 1 行数据');
        const parseLine = (line) => {
          const result = []; let current = ''; let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            if (line[i] === '"') { if (inQuotes && line[i+1] === '"') { current += '"'; i++; } else inQuotes = !inQuotes; }
            else if (line[i] === ',' && !inQuotes) { result.push(current); current = ''; }
            else current += line[i];
          }
          result.push(current);
          return result;
        };
        const headers = parseLine(lines[0]);
        return JSON.stringify(lines.slice(1).map(line => {
          const values = parseLine(line);
          const obj = {};
          headers.forEach((h, i) => { obj[h] = values[i] || ''; });
          return obj;
        }), null, 2);
      },
      run() {
        this.error = '';
        try { this.output = this.mode === 'json2csv' ? this.jsonToCsv(this.input) : this.csvToJson(this.input); }
        catch (e) { this.error = e.message; this.output = ''; }
      },
      swap() { this.input = this.output; this.mode = this.mode === 'json2csv' ? 'csv2json' : 'json2csv'; this.run(); },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.run(); }, 400); this.$watch('input', () => d.call(this)); this.$watch('mode', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>输入</label>
          <div class="info-row">
            <label style="margin:0;cursor:pointer"><input type="radio" value="json2csv" v-model="mode"> JSON → CSV</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="csv2json" v-model="mode"> CSV → JSON</label>
          </div>
          <textarea v-model="input" :placeholder="mode === 'json2csv' ? '输入 JSON 数组...' : '输入 CSV...'"></textarea>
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
