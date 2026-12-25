import mitt from 'mitt';
const bus = mitt();
export const EventBusGlobal = { $emit: (name, payload) => bus.emit(name, payload), $on: (name, handler) => bus.on(name, handler), $off: (name, handler) => bus.off(name, handler) };
export default EventBusGlobal;
