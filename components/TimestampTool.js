/**
 * TimestampTool.js - 时间戳转换，支持时区选择，默认 UTC
 */
(function () {
  const TIMEZONES = [
    'UTC',
    'Asia/Shanghai',
    'Asia/Tokyo',
    'Asia/Singapore',
    'Asia/Seoul',
    'America/New_York',
    'America/Los_Angeles',
    'America/Chicago',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Australia/Sydney',
  ];

  window.TimestampTool = {
    name: 'TimestampTool',
    data() {
      return {
        tsInput: String(Math.floor(Date.now() / 1000)),
        dateInput: new Date().toISOString().slice(0, 19),
        tz: 'UTC',
        timezones: TIMEZONES,
        tsToDate: '',
        tsToDateLocal: '',
        dateToTs: '',
        dateToTsMs: '',
        error: '',
      };
    },
    methods: {
      fmtInTz(ms, tz) {
        return new Intl.DateTimeFormat('zh-CN', {
          timeZone: tz,
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          hour12: false,
        }).format(new Date(ms));
      },
      tsConvert() {
        this.error = '';
        try {
          let ts = parseInt(this.tsInput);
          if (isNaN(ts)) { this.tsToDate = ''; return; }
          const ms = this.tsInput.trim().length === 13 ? ts : ts * 1000;
          this.tsToDate = this.fmtInTz(ms, this.tz);
          this.tsToDateLocal = new Date(ms).toISOString();
        } catch (e) { this.error = e.message; }
      },
      dateConvert() {
        this.error = '';
        try {
          if (!this.dateInput) { this.dateToTs = ''; return; }
          const d = new Date(this.dateInput + (this.tz === 'UTC' ? 'Z' : ''));
          if (isNaN(d.getTime())) { this.error = '无效日期'; return; }
          this.dateToTs = String(Math.floor(d.getTime() / 1000));
          this.dateToTsMs = String(d.getTime());
        } catch (e) { this.error = e.message; }
      },
      nowTs() { this.tsInput = String(Math.floor(Date.now() / 1000)); this.tsConvert(); },
      copy(v) { Toolbox.copy(v); },
    },
    mounted() {
      this.tsConvert();
      this.dateConvert();
      const d1 = Toolbox.debounce(function () { this.tsConvert(); }, 400);
      const d2 = Toolbox.debounce(function () { this.dateConvert(); }, 400);
      this.$watch('tsInput', () => d1.call(this));
      this.$watch('tz', () => { d1.call(this); d2.call(this); });
      this.$watch('dateInput', () => d2.call(this));
    },
    template: `
      <div>
        <div class="info-row" style="margin-bottom:16px;">
          <span class="info-label">时区:</span>
          <select v-model="tz">
            <option v-for="z in timezones" :key="z" :value="z">{{ z }}</option>
          </select>
        </div>
        <div class="grid-2">
          <div class="result-card">
            <h4>时间戳 → 日期</h4>
            <input type="text" v-model="tsInput" placeholder="1700000000 (秒) 或 1700000000000 (毫秒)" style="width:100%;margin-bottom:8px;">
            <div class="info-row"><span class="info-label">{{ tz }}:</span><span class="info-value">{{ tsToDate }}</span></div>
            <div class="info-row"><span class="info-label">ISO 8601:</span><span class="info-value">{{ tsToDateLocal }}</span></div>
            <div class="btns" style="margin-top:8px;">
              <button @click="nowTs">当前时间戳</button>
              <button class="secondary" @click="copy(tsInput)">复制时间戳</button>
              <button class="secondary" @click="copy(tsToDate)">复制日期</button>
            </div>
          </div>
          <div class="result-card">
            <h4>日期 → 时间戳</h4>
            <input type="datetime-local" v-model="dateInput" style="width:100%;margin-bottom:8px;">
            <div class="info-row"><span class="info-label">秒 (Unix):</span><span class="info-value">{{ dateToTs }}</span></div>
            <div class="info-row"><span class="info-label">毫秒:</span><span class="info-value">{{ dateToTsMs }}</span></div>
            <div class="btns" style="margin-top:8px;">
              <button @click="copy(dateToTs)">复制(秒)</button>
              <button class="secondary" @click="copy(dateToTsMs)">复制(毫秒)</button>
            </div>
          </div>
        </div>
        <div v-if="error" class="error" style="margin-top:12px;">⚠ {{ error }}</div>
      </div>
    `
  };
})();
