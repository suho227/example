import { createApp } from 'vue';
import App from './App.vue';

import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap-vue-3/dist/bootstrap-vue-3.css';
// 日本語コメントのみ
import '@/styles/app.scss'; 

import { BootstrapVue3 } from 'bootstrap-vue-3';
import router from './router';

const app = createApp(App);
app.use(router)
app.use(BootstrapVue3);
app.mount('#app');
