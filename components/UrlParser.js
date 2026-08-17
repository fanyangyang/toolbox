/**
 * UrlParser.js - URL 解析
 */
(function () {
  window.UrlParser = {
    name: 'UrlParser',
    data() { return { input: 'https://user:pass@example.com:8080/path/to/page?key1=val1&key2=val2#anchor', parsed: null, error: '' }; },
    methods: {
      parse() {
        this.error = '';
        if (!this.input.trim()) { this.parsed = null; return; }
        try {
          const url = new URL(this.input);
          const params = {};
          url.searchParams.forEach((v, k) => { params[k] = v; });
          this.parsed = {
            protocol: url.protocol,
            hostname: url.hostname,
            port: url.port,
            pathname: url.pathname,
            hash: url.hash,
            search: url.search,
            username: url.username,
            password: url.password,
            origin: url.origin,
            params,
          };
        } catch (e) { this.error = e.message; this.parsed = null; }
      },
      copy(v) { Toolbox.copy(v); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.parse(); }, 400); this.$watch('input', () => d.call(this)); this.parse(); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <label>URL 输入</label>
          <textarea v-model="input" placeholder="输入 URL..." style="min-height:80px;"></textarea>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div v-if="parsed" class="grid-2">
          <div class="result-card" v-for="(v, k) in parsed" :key="k" v-if="v !== '' && !(k==='params' && !Object.keys(v).length)">
            <h4>{{ {protocol:'协议',hostname:'主机名',port:'端口',pathname:'路径',hash:'锚点',search:'查询字符串',username:'用户名',password:'密码',origin:'Origin',params:'参数'}[k] || k }}</h4>
            <div v-if="k === 'params' && typeof v === 'object'" class="val" style="white-space:pre-wrap;">{{ JSON.stringify(v, null, 2) }}</div>
            <div v-else class="val">{{ v }}</div>
            <button style="margin-top:8px;" @click="copy(typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v))">复制</button>
          </div>
        </div>
      </div>
    `
  };
})();
