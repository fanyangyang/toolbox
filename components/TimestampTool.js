/**
 * TimestampTool.js - 时间戳转换，支持完整时区列表 + 快速搜索
 */
(function () {
  // 完整常用时区列表 (IANA timezone names)
  const ALL_TIMEZONES = [
    'UTC',
    'GMT',
    // Asia
    'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Taipei', 'Asia/Tokyo', 'Asia/Seoul',
    'Asia/Singapore', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Kuala_Lumpur',
    'Asia/Manila', 'Asia/Ho_Chi_Minh', 'Asia/Kolkata', 'Asia/Dubai',
    'Asia/Riyadh', 'Asia/Tehran', 'Asia/Karachi', 'Asia/Dhaka',
    'Asia/Chongqing', 'Asia/Urumqi', 'Asia/Irkutsk', 'Asia/Yakutsk',
    'Asia/Vladivostok', 'Asia/Magadan', 'Asia/Kamchatka',
    // Europe
    'Europe/London', 'Europe/Dublin', 'Europe/Paris', 'Europe/Berlin',
    'Europe/Madrid', 'Europe/Rome', 'Europe/Amsterdam', 'Europe/Brussels',
    'Europe/Vienna', 'Europe/Zurich', 'Europe/Stockholm', 'Europe/Oslo',
    'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Warsaw', 'Europe/Prague',
    'Europe/Budapest', 'Europe/Athens', 'Europe/Istanbul', 'Europe/Moscow',
    'Europe/Lisbon', 'Europe/Bratislava', 'Europe/Bucharest', 'Europe/Sofia',
    // America
    'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
    'America/Phoenix', 'America/Anchorage', 'America/Honolulu',
    'America/Toronto', 'America/Vancouver', 'America/Montreal',
    'America/Mexico_City', 'America/Sao_Paulo', 'America/Argentina/Buenos_Aires',
    'America/Bogota', 'America/Lima', 'America/Santiago',
    // Pacific
    'Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane',
    'Australia/Perth', 'Australia/Adelaide',
    'Pacific/Auckland', 'Pacific/Fiji', 'Pacific/Honolulu',
    'Pacific/Guam', 'Pacific/Tahiti',
    // Africa
    'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Lagos', 'Africa/Nairobi',
    'Africa/Casablanca', 'Africa/Algiers', 'Africa/Accra',
  ];

  window.TimestampTool = {
    name: 'TimestampTool',
    data() {
      return {
        tsInput: String(Math.floor(Date.now() / 1000)),
        dateInput: new Date().toISOString().slice(0, 19),
        tz: 'UTC',
        allTimezones: ALL_TIMEZONES,
        tzSearch: '',
        tzFilterOpen: false,
        tsToDate: '',
        tsToDateLocal: '',
        dateToTs: '',
        dateToTsMs: '',
        error: '',
      };
    },
    computed: {
      filteredTimezones() {
        if (!this.tzSearch) return this.allTimezones;
        const q = this.tzSearch.toLowerCase();
        return this.allTimezones.filter(t => t.toLowerCase().includes(q));
      },
    },
    methods: {
      fmtInTz(ms, tz) {
        try {
          return new Intl.DateTimeFormat('zh-CN', {
            timeZone: tz,
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false,
          }).format(new Date(ms));
        } catch (e) {
          return 'Invalid timezone';
        }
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
      selectTz(tz) { this.tz = tz; this.tzFilterOpen = false; this.tzSearch = ''; },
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
        <!-- Timezone selector with search -->
        <div class="info-row" style="margin-bottom:16px;position:relative;">
          <span class="info-label">时区:</span>
          <div style="position:relative;display:inline-block;">
            <input type="text" v-model="tz" style="width:220px;font-family:monospace;"
                   @focus="tzFilterOpen = true" @click="tzFilterOpen = true" readonly>
            <input type="text" v-model="tzSearch" placeholder="输入搜索时区..."
                   style="width:220px;margin-top:4px;display:block;"
                   @focus="tzFilterOpen = true">
            <div v-if="tzFilterOpen" style="position:absolute;top:68px;left:0;z-index:100;background:#fff;border:1px solid #e0e0e0;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,0.1);max-height:280px;overflow-y:auto;width:260px;">
              <div v-for="z in filteredTimezones" :key="z"
                   @mousedown.prevent="selectTz(z)"
                   style="padding:6px 12px;cursor:pointer;font-size:0.85rem;font-family:monospace;"
                   :style="{ background: z === tz ? '#e8f3ff' : '#fff', color: z === tz ? '#409eff' : '#444' }"
                   @mouseover="$event.target.style.background='#f5f9ff'"
                   @mouseout="$event.target.style.background = z === tz ? '#e8f3ff' : '#fff'">
                {{ z }}
              </div>
              <div v-if="!filteredTimezones.length" style="padding:8px 12px;color:#888;font-size:0.85rem;">无匹配时区</div>
            </div>
          </div>
          <button class="secondary" @click="tzFilterOpen = !tzFilterOpen">▾</button>
        </div>
        <div @click="tzFilterOpen = false" style="position:fixed;top:0;left:0;right:0;bottom:0;z-index:-1;display:block;" v-if="tzFilterOpen"></div>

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
