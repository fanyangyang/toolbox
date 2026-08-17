/**
 * XmlFormat.js - XML 格式化
 */
(function () {
  window.XmlFormat = {
    name: 'XmlFormat',
    data() { return { input: '', output: '', error: '' }; },
    methods: {
      format() {
        this.error = '';
        try { this.output = Toolbox.formatXml(this.input); }
        catch (e) { this.error = e.message; }
      },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() {
      const d = Toolbox.debounce(function () { this.format(); }, 400);
      this.$watch('input', () => d.call(this));
    },
    template: `
      <div class="main">
        <div class="block">
          <label>XML 输入</label>
          <textarea v-model="input" placeholder="<root><item>value</item></root>"></textarea>
          <div class="btns">
            <button @click="format">格式化</button>
            <button @click="clear" class="secondary">清空</button>
          </div>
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
