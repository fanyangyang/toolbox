/**
 * QrGenerator.js - 二维码生成
 */
(function () {
  window.QrGenerator = {
    name: 'QrGenerator',
    data() { return { input: 'https://github.com/fanyangyang/toolbox', size: 256, error: '' }; },
    methods: {
      generate() {
        this.error = '';
        if (!this.input.trim()) { this.error = '请输入内容'; return; }
        const container = this.$refs.canvas;
        container.innerHTML = '';
        try {
          new QRCode(container, {
            text: this.input,
            width: this.size,
            height: this.size,
            colorDark: '#000000',
            colorLight: '#ffffff',
          });
        } catch (e) { this.error = e.message; }
      },
      download() {
        const canvas = this.$refs.canvas.querySelector('canvas') || this.$refs.canvas.querySelector('img');
        if (!canvas) return;
        const url = canvas.tagName === 'CANVAS' ? canvas.toDataURL('image/png') : canvas.src;
        const a = document.createElement('a');
        a.href = url; a.download = 'qrcode.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      },
    },
    mounted() { const d = Toolbox.debounce(function () { this.generate(); }, 400); this.$watch('input', () => d.call(this)); this.$watch('size', () => d.call(this)); this.$nextTick(() => this.generate()); },
    template: `
      <div class="main">
        <div class="block">
          <label>输入内容</label>
          <textarea v-model="input" placeholder="输入文本或 URL..." style="min-height:120px;"></textarea>
          <div class="info-row">
            <span class="info-label">尺寸:</span>
            <input type="range" v-model.number="size" min="64" max="512" step="32">
            <span class="info-value">{{ size }}px</span>
          </div>
          <div class="btns"><button @click="generate">生成</button><button @click="download" class="secondary">下载 PNG</button></div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block" style="align-items:center;">
          <label>二维码预览</label>
          <div ref="canvas" style="display:inline-block;border:1px solid #e0e0e0;border-radius:8px;padding:16px;background:#fff;min-height:200px;display:flex;align-items:center;justify-content:center;"></div>
        </div>
      </div>
    `
  };
})();
