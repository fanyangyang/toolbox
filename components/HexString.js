/**
 * HexString.js - Hex ↔ String 互转
 */
(function () {
  window.HexString = {
    name: 'HexString',
    data() { return { input: '', output: '', mode: 'encode', sep: ' ', error: '' }; },
    methods: {
      encode(str, sep) {
        const bytes = new TextEncoder().encode(str);
        return Array.from(bytes).map(b => b.toString(16).padStart(2,'0')).join(sep === 'none' ? '' : sep);
      },
      decode(hex, sep) {
        const clean = hex.replace(/[^0-9a-fA-F]/g,'');
        if (clean.length % 2 !== 0) throw new Error('Hex 长度必须是偶数');
        const bytes = new Uint8Array(clean.length/2);
        for (let i=0; i<clean.length; i+=2) bytes[i/2] = parseInt(clean.substr(i,2),16);
        return new TextDecoder().decode(bytes);
      },
      run() {
        this.error = '';
        try { this.output = this.mode === 'encode' ? this.encode(this.input, this.sep) : this.decode(this.input); }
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
            <label style="margin:0;cursor:pointer"><input type="radio" value="encode" v-model="mode"> String → Hex</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="decode" v-model="mode"> Hex → String</label>
          </div>
          <div class="info-row" v-if="mode==='encode'">
            <span class="info-label">分隔符:</span>
            <select v-model="sep"><option value=" ">空格</option><option value="none">无</option><option value="\\x">\\x</option></select>
          </div>
          <textarea v-model="input" :placeholder="mode === 'encode' ? '输入文本...' : '输入 Hex...'"></textarea>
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
