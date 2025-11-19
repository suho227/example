
declare module 'bootstrap-vue-3' {
  import type { Plugin } from 'vue';
  // プラグインとしての型だけは厳密にして、各コンポーネントは any で受ける
  export const BootstrapVue3: Plugin;
}
