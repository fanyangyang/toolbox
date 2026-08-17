/**
 * JsonYaml.js - JSON ↔ YAML 互转
 */
(function () {
  window.JsonYaml = {
    name: 'JsonYaml',
    data() { return { input: '', output: '', mode: 'json2yaml', error: '' }; },
    methods: {
      run() {
        this.error = '';
        try {
          if (this.mode === 'json2yaml') {
            const obj = JSON.parse(this.input);
            this.output = jsyaml.dump(obj, { indent: 2, lineWidth: 120 });
          } else {
            const obj = jsyaml.load(this.input);
            this.output = JSON.stringify(obj, null, 2);
          }
        } catch (e) { this.error = e.message; this.output = ''; }
      },
      swap() { this.input = this.output; this.mode = this.mode === 'json2yaml' ? 'yaml2json' : 'json2yaml'; this.run(); },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.run(); }, 400); this.$watch('input', () => d.call(this)); this.$watch('mode', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>输入</label>
          <div class="info-row">
            <label style="margin:0;cursor:pointer"><input type="radio" value="json2yaml" v-model="mode"> JSON → YAML</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="yaml2json" v-model="mode"> YAML → JSON</label>
          </div>
          <textarea v-model="input" :placeholder="mode === 'json2yaml' ? '输入 JSON...' : '输入 YAML...'"></textarea>
          <div class="btns"><button @click="run">转换</button><button @click="swap" class="secondary">⇄ 互换</button><button @click="clear" class="secondary">清空</button></div>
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
