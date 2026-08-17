/**
 * JsonFormat.js - JSON 格式化 / 压缩 / 转义
 */
(function () {
  window.JsonFormat = {
    name: 'JsonFormat',
    components: { JsonEditorView: window.JsonEditorView },
    data() {
      return { input: '', output: '', jsonObj: null, error: '' };
    },
    methods: {
      format() {
        this.error = '';
        try {
          const obj = JSON.parse(this.input);
          this.output = JSON.stringify(obj, null, 2);
          this.jsonObj = obj;
        } catch (e) {
          this.error = e.message;
          this.output = '';
          this.jsonObj = null;
        }
      },
      minify() {
        this.error = '';
        try {
          const obj = JSON.parse(this.input);
          this.output = JSON.stringify(obj);
          this.jsonObj = obj;
        } catch (e) {
          this.error = e.message;
        }
      },
      escape() {
        this.output = JSON.stringify(this.input);
      },
      unescape() {
        try {
          this.output = JSON.parse(this.input);
        } catch (e) {
          this.error = e.message;
        }
      },
      clear() { this.input = ''; this.output = ''; this.jsonObj = null; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() {
      const debounced = Toolbox.debounce(function () { this.format(); }, 400);
      this.$watch('input', () => debounced.call(this));
    },
    template: `
      <div class="main">
        <div class="block">
          <label>JSON 输入</label>
          <textarea v-model="input" placeholder='{"key":"value","num":123}'></textarea>
          <div class="btns">
            <button @click="format">格式化</button>
            <button @click="minify" class="secondary">压缩</button>
            <button @click="escape" class="secondary">转义</button>
            <button @click="unescape" class="secondary">去转义</button>
            <button @click="clear" class="secondary">清空</button>
          </div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block">
          <label>输出</label>
          <div class="output">
            <JsonEditorView v-if="jsonObj !== null" :json="jsonObj" />
            <div v-else>{{ output }}</div>
          </div>
          <div class="btns">
            <button @click="copy" :disabled="!output">复制</button>
          </div>
        </div>
      </div>
    `
  };
})();
