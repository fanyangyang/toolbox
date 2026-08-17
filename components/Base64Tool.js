/**
 * Base64Tool.js - Base64 编解码 (支持 UTF-8)
 */
(function () {
  window.Base64Tool = {
    name: 'Base64Tool',
    data() { return { input: '', output: '', mode: 'encode', error: '' }; },
    methods: {
      encode(str) {
        const bytes = new TextEncoder().encode(str);
        let binary = '';
        bytes.forEach(b => binary += String.fromCharCode(b));
        return btoa(binary);
      },
      decode(b64) {
        const binary = atob(b64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new TextDecoder().decode(bytes);
      },
      run() {
        this.error = '';
        try {
          this.output = this.mode === 'encode' ? this.encode(this.input) : this.decode(this.input.trim());
        } catch (e) { this.error = e.message; this.output = ''; }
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
          <textarea v-model="input" :placeholder="mode === 'encode' ? '输入文本...' : '输入 Base64...'"></textarea>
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
