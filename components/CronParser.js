/**
 * CronParser.js - Cron 表达式解析
 */
(function () {
  window.CronParser = {
    name: 'CronParser',
    data() { return { input: '0 9 * * 1-5', desc: '', error: '' }; },
    methods: {
      parse() {
        this.error = '';
        const expr = this.input.trim();
        if (!expr) { this.desc = ''; return; }
        const parts = expr.split(/\s+/);
        if (parts.length < 5 || parts.length > 6) { this.error = 'Cron 表达式需要 5 或 6 段'; this.desc = ''; return; }
        const [sec, min, hour, dom, mon, dow] = parts.length === 6 ? parts : ['0', ...parts];
        const descParts = [];
        descParts.push(this.descField('秒', sec, 0, 59));
        descParts.push(this.descField('分钟', min, 0, 59));
        descParts.push(this.descField('小时', hour, 0, 23));
        descParts.push(this.descField('日', dom, 1, 31));
        descParts.push(this.descField('月', mon, 1, 12));
        descParts.push(this.descField('星期', dow, 0, 7));
        this.desc = descParts.join('\n');
      },
      descField(name, val, min, max) {
        if (val === '*') return `${name}: 每个值`;
        if (val.startsWith('*/')) return `${name}: 每隔 ${val.slice(2)} 个`;
        if (val.includes(',')) return `${name}: 在 ${val} 时`;
        if (val.includes('-')) return `${name}: 从 ${val}`;
        return `${name}: ${val}`;
      },
      copy() { Toolbox.copy(this.desc); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.parse(); }, 400); this.$watch('input', () => d.call(this)); this.parse(); },
    template: `
      <div class="main">
        <div class="block">
          <label>Cron 表达式</label>
          <input type="text" v-model="input" placeholder="*/5 * * * *" style="width:100%;padding:12px;font-size:1rem;border:1px solid #e0e0e0;border-radius:8px;">
          <div style="margin-top:8px;color:#888;font-size:0.85rem;">格式: [秒] 分 时 日 月 星期 (5 或 6 段)</div>
          <div v-if="error" class="error" style="margin-top:8px;">⚠ {{ error }}</div>
        </div>
        <div class="block">
          <label>解析结果</label>
          <div class="output"><pre style="margin:0;white-space:pre-wrap;">{{ desc }}</pre></div>
          <div class="btns"><button @click="copy" :disabled="!desc">复制</button></div>
        </div>
      </div>
    `
  };
})();
