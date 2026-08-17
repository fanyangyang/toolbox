/**
 * SqlFormat.js - SQL 格式化 + 树形折叠
 */
(function () {
  window.SqlFormat = {
    name: 'SqlFormat',
    components: { CodeTreeView: window.CodeTreeView },
    data() { return { input: '', tree: null, error: '' }; },
    methods: {
      format() {
        this.error = '';
        try { this.tree = Toolbox.sqlToTree(this.input); }
        catch (e) { this.error = e.message; this.tree = null; }
      },
      clear() { this.input = ''; this.tree = null; this.error = ''; },
    },
    mounted() { const d = Toolbox.debounce(function () { this.format(); }, 400); this.$watch('input', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>SQL 输入</label>
          <textarea v-model="input" placeholder="SELECT * FROM users WHERE id = 1"></textarea>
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
