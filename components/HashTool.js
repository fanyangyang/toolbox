/**
 * HashTool.js - MD5 / SHA1 / SHA256 / SHA512 Hash 计算
 */
(function () {
  window.HashTool = {
    name: 'HashTool',
    data() { return { input: 'Hello, Toolbox!', results: {}, error: '' }; },
    methods: {
      compute() {
        this.error = '';
        if (!this.input) { this.results = {}; return; }
        try {
          const wordArray = CryptoJS.lib.WordArray.create(new TextEncoder().encode(this.input));
          this.results = {
            MD5: CryptoJS.MD5(wordArray).toString(),
            SHA1: CryptoJS.SHA1(wordArray).toString(),
            'SHA-256': CryptoJS.SHA256(wordArray).toString(),
            'SHA-512': CryptoJS.SHA512(wordArray).toString(),
          };
        } catch (e) { this.error = e.message; }
      },
      copy(v) { Toolbox.copy(v); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.compute(); }, 400); this.$watch('input', () => d.call(this)); this.compute(); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <label>输入文本</label>
          <textarea v-model="input" placeholder="输入要计算 hash 的文本..." style="min-height:120px;"></textarea>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="grid-2">
          <div class="result-card" v-for="(v, k) in results" :key="k">
            <h4>{{ k }}</h4>
            <div class="val" style="word-break:break-all;">{{ v }}</div>
            <button style="margin-top:8px;" @click="copy(v)">复制</button>
          </div>
        </div>
      </div>
    `
  };
})();
