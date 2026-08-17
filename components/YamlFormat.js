/**
 * YamlFormat.js - YAML 格式化 + 树形折叠
 */
(function () {
  window.YamlFormat = {
    name: 'YamlFormat',
    components: { CodeTreeView: window.CodeTreeView },
    data() { return { input: '', tree: null, error: '' }; },
    methods: {
      format() {
        this.error = '';
        try {
          // Validate by parsing, then build tree from raw text
          jsyaml.load(this.input);
          this.tree = Toolbox.yamlToTree(this.input);
        } catch (e) { this.error = e.message; this.tree = null; }
      },
      clear() { this.input = ''; this.tree = null; this.error = ''; },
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
          <div class="output" style="min-height:360px;overflow:auto;">
            <CodeTreeView v-if="tree" :tree="tree" />
          </div>
        </div>
      </div>
    `
  };
})();
