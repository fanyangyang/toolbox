/**
 * BarcodeGen.js - 条形码生成
 * Fix: use SVG element + JsBarcode directly; avoid canvas issues
 */
(function () {
  window.BarcodeGen = {
    name: 'BarcodeGen',
    data() { return { input: '123456789012', format: 'CODE128', error: '' }; },
    methods: {
      generate() {
        this.error = '';
        const val = this.input.trim();
        if (!val) { this.error = '请输入内容'; return; }
        try {
          const svg = this.$refs.svg;
          JsBarcode(svg, val, {
            format: this.format,
            width: 2,
            height: 80,
            displayValue: true,
            margin: 10,
            lineColor: '#000',
          });
        } catch (e) {
          this.error = '生成失败: ' + e.message;
        }
      },
      download() {
        const svg = this.$refs.svg;
        if (!svg || !svg.innerHTML) return;
        const data = new XMLSerializer().serializeToString(svg);
        const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'barcode.svg';
        document.body.appendChild(a); a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
    },
    mounted() {
      const d = Toolbox.debounce(function () { this.generate(); }, 400);
      this.$watch('input', () => d.call(this));
      this.$watch('format', () => d.call(this));
      this.$nextTick(() => this.generate());
    },
    template: `
      <div class="main">
        <div class="block">
          <label>输入内容</label>
          <input type="text" v-model="input" placeholder="输入条形码内容..."
            style="width:100%;padding:12px;font-size:1rem;border:1px solid #e0e0e0;border-radius:8px;margin-bottom:10px;">
          <div class="info-row">
            <span class="info-label">格式:</span>
            <select v-model="format">
              <option>CODE128</option>
              <option>CODE39</option>
              <option>EAN13</option>
              <option>EAN8</option>
              <option>UPC</option>
              <option>ITF14</option>
            </select>
          </div>
          <div class="btns">
            <button @click="generate">生成</button>
            <button @click="download" class="secondary">下载 SVG</button>
          </div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block" style="align-items:center;">
          <label>条形码预览</label>
          <div style="background:#fff;border:1px solid #e0e0e0;border-radius:8px;padding:12px;overflow:auto;">
            <svg ref="svg"></svg>
          </div>
        </div>
      </div>
    `
  };
})();
