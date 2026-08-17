/**
 * PasswordGen.js - 密码生成
 */
(function () {
  window.PasswordGen = {
    name: 'PasswordGen',
    data() {
      return {
        length: 16,
        upper: true, lower: true, numbers: true, symbols: false,
        count: 5, results: [], error: '',
      };
    },
    methods: {
      generate() {
        this.error = '';
        let chars = '';
        if (this.upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (this.lower) chars += 'abcdefghijklmnopqrstuvwxyz';
        if (this.numbers) chars += '0123456789';
        if (this.symbols) chars += '!@#$%^&*()-_=+[]{}|;:,.<>?';
        if (!chars) { this.error = '至少选择一种字符类型'; this.results = []; return; }
        const arr = new Uint32Array(this.length);
        this.results = [];
        for (let c = 0; c < this.count; c++) {
          crypto.getRandomValues(arr);
          let pwd = '';
          for (let i = 0; i < this.length; i++) pwd += chars[arr[i] % chars.length];
          this.results.push(pwd);
        }
      },
      copy(p) { Toolbox.copy(p); },
    },
    mounted() { this.generate(); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <div class="info-row">
            <span class="info-label">长度:</span>
            <input type="range" v-model.number="length" min="4" max="64" style="flex:1;max-width:200px;">
            <span class="info-value">{{ length }}</span>
          </div>
          <div class="checkbox-row">
            <label><input type="checkbox" v-model="upper"> 大写 A-Z</label>
            <label><input type="checkbox" v-model="lower"> 小写 a-z</label>
            <label><input type="checkbox" v-model="numbers"> 数字 0-9</label>
            <label><input type="checkbox" v-model="symbols"> 符号 !@#$</label>
          </div>
          <div class="info-row">
            <span class="info-label">数量:</span>
            <input type="number" v-model.number="count" min="1" max="20" style="width:80px;">
            <button @click="generate">生成</button>
          </div>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block">
          <label>结果</label>
          <div class="output">
            <div v-for="(pwd, i) in results" :key="i" style="margin-bottom:6px;display:flex;align-items:center;gap:8px;">
              <code style="flex:1;word-break:break-all;">{{ pwd }}</code>
              <button class="secondary" style="padding:3px 10px;font-size:0.85rem;" @click="copy(pwd)">复制</button>
            </div>
          </div>
        </div>
      </div>
    `
  };
})();
