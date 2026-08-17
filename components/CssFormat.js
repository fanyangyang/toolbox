/**
 * CssFormat.js - CSS 格式化 / 压缩
 */
(function () {
  window.CssFormat = {
    name: 'CssFormat',
    data() { return { input: '', output: '', error: '' }; },
    methods: {
      format() { this.error = ''; try { this.output = Toolbox.formatCss(this.input); } catch (e) { this.error = e.message; } },
      minify() {
        this.error = '';
        this.output = this.input.replace(/\s+/g, ' ').replace(/\s*{\s*/g, '{').replace(/\s*}\s*/g, '}').replace(/\s*;\s*/g, ';').replace(/\s*:\s*/g, ':').trim();
      },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.format(); }, 400); this.$watch('input', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>CSS 输入</label>
          <textarea v-model="input" placeholder="body{margin:0;padding:0}"></textarea>
          <div class="btns"><button @click="format">格式化</button><button @click="minify" class="secondary">压缩</button><button @click="clear" class="secondary">清空</button></div>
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
