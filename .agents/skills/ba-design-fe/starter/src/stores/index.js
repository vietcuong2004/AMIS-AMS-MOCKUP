import { createStore } from 'vuex';
import auth from './modules/module-auth';
export default createStore({ modules: { auth } });
