import mitt from 'mitt'

const emitter = mitt()

const EventBusGlobal = {
  $emit(event, payload) {
    emitter.emit(event, payload)
  },
  $on(event, handler) {
    emitter.on(event, handler)
  },
  $off(event, handler) {
    emitter.off(event, handler)
  },
}

export default EventBusGlobal
