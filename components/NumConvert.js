/**
 * NumConvert.js - 进制转换 (bin / oct / dec / hex)
 */
(function () {
  window.NumConvert = {
    name: 'NumConvert',
    data() { return { decInput: '', results: {}, error: '' }; },
    methods: {
      convert() {
        this.error = '';
        const val = this.decInput.trim();
        if (!val) { this.results = {}; return; }
        let num;
        if (val.startsWith('0x') || val.startsWith('0X')) num = parseInt(val, 16);
        else if (val.startsWith('0b') || val.startsWith('0B')) num = parseInt(val.slice(2), 2);
        else if (/^[0-9]+$/.test(val)) num = parseInt(val, 10);
        else { this.error = '请输入有效数字'; return; }
        if (isNaN(num)) { this.error = '无法解析'; return; }
        this.results = {
          bin: num.toString(2),
          oct: num.toString(8),
          dec: num.toString(10),
          hex: num.toString(16).toUpperCase(),
        };
      },
      copyVal(v) { Toolbox.copy(v); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.convert(); }, 300); this.$watch('decInput', () => d.call(this)); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <label>输入数字 (支持 0x / 0b 前缀)</label>
          <input type="text" v-model="decInput" placeholder="例如 255 或 0xFF 或 0b11111111" style="width:100%;padding:12px;font-size:1rem;border:1px solid #e0e0e0;border-radius:8px;">
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="grid-2">
          <div class="result-card" v-for="(v,k) in results" :key="k">
            <h4>{{ {bin:'二进制',oct:'八进制',dec:'十进制',hex:'十六进制'}[k] }}</h4>
            <div class="val">{{ v }}</div>
            <button style="margin-top:8px;" @click="copyVal(v)">复制</button>
          </div>
        </div>
      </div>
    `
  };
})();
