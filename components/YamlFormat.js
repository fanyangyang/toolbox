/**
 * YamlFormat.js - YAML 格式化
 */
(function () {
  window.YamlFormat = {
    name: 'YamlFormat',
    data() { return { input: '', output: '', error: '' }; },
    methods: {
      format() {
        this.error = '';
        try {
          const obj = jsyaml.load(this.input);
          this.output = jsyaml.dump(obj, { indent: 2, lineWidth: 120 });
        } catch (e) { this.error = e.message; this.output = ''; }
      },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.format(); }, 400); this.$watch('input', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>YAML 输入</label>
          <textarea v-model="input" placeholder="key: value&#10;list:&#10;  - item1"></textarea>
          <div class="btns"><button @click="format">格式化</button><button @click="clear" class="secondary">清空</button></div>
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
