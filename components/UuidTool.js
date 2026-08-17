/**
 * UuidTool.js - UUID 生成与解析
 */
(function () {
  window.UuidTool = {
    name: 'UuidTool',
    data() { return { count: 5, version: 'v4', results: [], namespace: '6ba7b810-9dad-11d1-80b4-00c04fd430c8', name: 'example', error: '' }; },
    methods: {
      uuidv4() {
        if (crypto.randomUUID) return crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
      },
      uuidv3or5(version, namespace, name) {
        const nsBytes = this.uuidToBytes(namespace);
        const nameBytes = new TextEncoder().encode(name);
        const data = new Uint8Array(nsBytes.length + nameBytes.length);
        data.set(nsBytes); data.set(nameBytes, nsBytes.length);
        const wordArray = CryptoJS.lib.WordArray.create(data);
        const hash = version === 5 ? CryptoJS.SHA1(wordArray) : CryptoJS.MD5(wordArray);
        const bytes = this.wordArrayToBytes(hash);
        bytes[6] = (bytes[6] & 0x0f) | (version === 5 ? 0x50 : 0x30);
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        return this.bytesToUuid(bytes);
      },
      uuidToBytes(uuid) {
        const hex = uuid.replace(/-/g, '');
        const bytes = new Uint8Array(16);
        for (let i = 0; i < 16; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
        return bytes;
      },
      wordArrayToBytes(wa) {
        const bytes = new Uint8Array(wa.sigBytes);
        for (let i = 0; i < wa.sigBytes; i++) bytes[i] = (wa.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
        return bytes;
      },
      bytesToUuid(bytes) {
        const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
        return hex.slice(0,8) + '-' + hex.slice(8,12) + '-' + hex.slice(12,16) + '-' + hex.slice(16,20) + '-' + hex.slice(20,32);
      },
      generate() {
        this.error = '';
        this.results = [];
        for (let i = 0; i < this.count; i++) {
          if (this.version === 'v4') {
            this.results.push(this.uuidv4());
          } else {
            this.results.push(this.uuidv3or5(parseInt(this.version[1]), this.namespace, this.name));
          }
        }
      },
      copy(uuid) { Toolbox.copy(uuid); },
      copyAll() { Toolbox.copy(this.results.join('\n')); },
    },
    mounted() { this.generate(); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <div class="info-row">
            <label style="margin:0;cursor:pointer"><input type="radio" value="v4" v-model="version"> UUID v4 (随机)</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="v3" v-model="version"> UUID v3 (MD5)</label>
            <label style="margin:0;cursor:pointer"><input type="radio" value="v5" v-model="version"> UUID v5 (SHA-1)</label>
          </div>
          <div class="info-row" v-if="version !== 'v4'">
            <span class="info-label">Namespace:</span>
            <input type="text" v-model="namespace" style="flex:1;">
            <span class="info-label">Name:</span>
            <input type="text" v-model="name" style="flex:1;">
          </div>
          <div class="info-row">
            <span class="info-label">数量:</span>
            <input type="number" v-model.number="count" min="1" max="100" style="width:80px;">
            <button @click="generate">生成</button>
            <button @click="copyAll" class="secondary">全部复制</button>
          </div>
        </div>
        <div class="block">
          <label>结果</label>
          <div class="output">
            <div v-for="(uuid, i) in results" :key="i" style="margin-bottom:6px;display:flex;align-items:center;gap:8px;">
              <code style="flex:1;">{{ uuid }}</code>
              <button class="secondary" style="padding:3px 10px;font-size:0.85rem;" @click="copy(uuid)">复制</button>
            </div>
          </div>
        </div>
      </div>
    `
  };
})();
