/**
 * JwtDecoder.js - JWT 解码
 */
(function () {
  window.JwtDecoder = {
    name: 'JwtDecoder',
    data() { return { input: '', header: '', payload: '', error: '' }; },
    methods: {
      decode() {
        this.error = '';
        const token = this.input.trim();
        if (!token) { this.header = ''; this.payload = ''; return; }
        const parts = token.split('.');
        if (parts.length < 2) { this.error = 'JWT 至少需要 2 段 (header.payload)'; return; }
        try {
          const decode = (s) => {
            s = s.replace(/-/g, '+').replace(/_/g, '/');
            while (s.length % 4) s += '=';
            return JSON.parse(atob(s));
          };
          this.header = JSON.stringify(decode(parts[0]), null, 2);
          this.payload = JSON.stringify(decode(parts[1]), null, 2);
        } catch (e) { this.error = '解码失败: ' + e.message; }
      },
      clear() { this.input = ''; this.header = ''; this.payload = ''; this.error = ''; },
      copyHeader() { Toolbox.copy(this.header); },
      copyPayload() { Toolbox.copy(this.payload); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.decode(); }, 400); this.$watch('input', () => d.call(this)); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <label>JWT Token</label>
          <textarea v-model="input" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIx..." style="min-height:120px;"></textarea>
          <div class="btns"><button @click="decode">解码</button><button @click="clear" class="secondary">清空</button></div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="grid-2">
          <div class="result-card">
            <h4>Header</h4>
            <div class="val" style="white-space:pre-wrap;">{{ header }}</div>
            <button style="margin-top:8px;" @click="copyHeader" :disabled="!header">复制</button>
          </div>
          <div class="result-card">
            <h4>Payload</h4>
            <div class="val" style="white-space:pre-wrap;">{{ payload }}</div>
            <button style="margin-top:8px;" @click="copyPayload" :disabled="!payload">复制</button>
          </div>
        </div>
      </div>
    `
  };
})();
