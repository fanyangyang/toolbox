/**
 * HtmlEntity.js - HTML 实体编解码
 */
(function () {
  window.HtmlEntity = {
    name: 'HtmlEntity',
    data() { return { input: '', output: '', mode: 'encode', error: '' }; },
    methods: {
      encode(str) {
        return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
      },
      decode(str) {
        const div = document.createElement('div');
        div.innerHTML = str;
        return div.textContent || div.innerText || '';
      },
      run() {
        this.error = '';
        try { this.output = this.mode === 'encode' ? this.encode(this.input) : this.decode(this.input); }
        catch (e) { this.error = e.message; this.output = ''; }
      },
      swap() { this.input = this.output; this.mode = this.mode === 'encode' ? 'decode' : 'encode'; this.run(); },
      clear() { this.input = ''; this.output = ''; this.error = ''; },
      copy() { Toolbox.copy(this.output); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.run(); }, 400); this.$watch('input', () => d.call(this)); this.$watch('mode', () => d.call(this)); },
    template: `
      <div class="main">
        <div class="block">
          <label>输入</label>
          <div class="info-row">
            <label style="margin:0;cursor:pointer"><input type="radio" value="encode" v-model="mode"> 编码</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="decode" v-model="mode"> 解码</label>
          </div>
          <textarea v-model="input" :placeholder="mode === 'encode' ? '输入 HTML...' : '输入实体编码...'"></textarea>
          <div class="btns"><button @click="run">执行</button><button @click="swap" class="secondary">⇄ 互换</button><button @click="clear" class="secondary">清空</button></div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block">
          <label>输出</label>
          <div class="output"><pre style="margin:0;white-space:pre-wrap;word-break:break-all;">{{ output }}</pre></div>
          <div class="btns"><button @click="copy" :disabled="!output">复制</button></div>
        </div>
      </div>
    `
  };
})();
