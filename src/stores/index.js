import { createStore } from 'vuex'
import app from './modules/module-app'
import car from './modules/module-car'

const store = createStore({
  modules: {
    app,
    car,
  },
})

export default store
