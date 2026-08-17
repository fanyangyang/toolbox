/**
 * ColorTool.js - 颜色转换 RGB / HEX / HSL
 */
(function () {
  window.ColorTool = {
    name: 'ColorTool',
    data() { return { hex: '#409eff', rgb: '', hsl: '', error: '' }; },
    methods: {
      hexToRgb(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return { r, g, b };
      },
      rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
      },
      rgbToHsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0, l = (max + min) / 2;
        if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)); break;
            case g: h = ((b - r) / d + 2); break;
            case b: h = ((r - g) / d + 4); break;
          }
          h *= 60;
        }
        return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
      },
      update() {
        this.error = '';
        try {
          const { r, g, b } = this.hexToRgb(this.hex);
          this.rgb = `rgb(${r}, ${g}, ${b})`;
          const hsl = this.rgbToHsl(r, g, b);
          this.hsl = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        } catch (e) { this.error = e.message; }
      },
      copy(v) { Toolbox.copy(v); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.update(); }, 400); this.$watch('hex', () => d.call(this)); this.update(); },
    template: `
      <div>
        <div class="info-row" style="margin-bottom:16px;align-items:center;">
          <span class="info-label">颜色:</span>
          <input type="color" v-model="hex" style="width:60px;height:40px;border:none;border-radius:8px;cursor:pointer;">
          <input type="text" v-model="hex" style="width:120px;font-family:monospace;">
          <div class="color-preview" :style="{ background: hex }"></div>
        </div>
        <div v-if="error" class="error" style="margin-bottom:12px;">⚠ {{ error }}</div>
        <div class="grid-3">
          <div class="result-card">
            <h4>HEX</h4>
            <div class="val">{{ hex.toUpperCase() }}</div>
            <button style="margin-top:8px;" @click="copy(hex.toUpperCase())">复制</button>
          </div>
          <div class="result-card">
            <h4>RGB</h4>
            <div class="val">{{ rgb }}</div>
            <button style="margin-top:8px;" @click="copy(rgb)">复制</button>
          </div>
          <div class="result-card">
            <h4>HSL</h4>
            <div class="val">{{ hsl }}</div>
            <button style="margin-top:8px;" @click="copy(hsl)">复制</button>
          </div>
        </div>
      </div>
    `
  };
})();
