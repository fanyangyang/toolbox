/**
 * TimestampTool.js - 时间戳转换
 */
(function () {
  window.TimestampTool = {
    name: 'TimestampTool',
    data() {
      return {
        tsInput: String(Math.floor(Date.now() / 1000)),
        dateInput: '',
        tsToDate: '',
        dateToTs: '',
        tsMs: '',
        error: '',
      };
    },
    methods: {
      tsToDateStr() {
        this.error = '';
        try {
          let ts = parseInt(this.tsInput);
          if (this.tsInput.length === 13) ts = ts; // ms
          else ts = ts * 1000;
          const d = new Date(ts);
          this.tsToDate = d.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });
          this.tsMs = d.toISOString();
        } catch (e) { this.error = e.message; }
      },
      dateToTsStr() {
        this.error = '';
        try {
          if (!this.dateInput) { this.dateToTs = ''; return; }
          const d = new Date(this.dateInput);
          if (isNaN(d.getTime())) { this.error = '无效日期'; return; }
          this.dateToTs = String(Math.floor(d.getTime() / 1000));
        } catch (e) { this.error = e.message; }
      },
      now() { this.tsInput = String(Math.floor(Date.now() / 1000)); this.tsToDateStr(); },
      copy(v) { Toolbox.copy(v); },
    },
    mounted() {
      this.tsToDateStr();
      const d = new Date();
      this.dateInput = d.toISOString().slice(0, 19);
      this.dateToTsStr();
      const d1 = Toolbox.debounce(function () { this.tsToDateStr(); }, 400);
      const d2 = Toolbox.debounce(function () { this.dateToTsStr(); }, 400);
      this.$watch('tsInput', () => d1.call(this));
      this.$watch('dateInput', () => d2.call(this));
    },
    template: `
      <div>
        <div class="grid-2">
          <div class="result-card">
            <h4>时间戳 → 日期</h4>
            <input type="text" v-model="tsInput" placeholder="1700000000" style="width:100%;margin-bottom:8px;">
            <div class="info-row"><span class="info-label">本地时间:</span><span class="info-value">{{ tsToDate }}</span></div>
            <div class="info-row"><span class="info-label">UTC:</span><span class="info-value">{{ tsMs }}</span></div>
            <div class="btns"><button @click="now">当前时间戳</button><button @click="copy(tsInput)">复制</button></div>
          </div>
          <div class="result-card">
            <h4>日期 → 时间戳</h4>
            <input type="datetime-local" v-model="dateInput" style="width:100%;margin-bottom:8px;">
            <div class="info-row"><span class="info-label">时间戳 (秒):</span><span class="info-value">{{ dateToTs }}</span></div>
            <div class="btns"><button @click="copy(dateToTs)">复制</button></div>
          </div>
        </div>
        <div v-if="error" class="error" style="margin-top:12px;">⚠ {{ error }}</div>
      </div>
    `
  };
})();
