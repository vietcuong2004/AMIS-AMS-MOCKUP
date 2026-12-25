import { changeBooking, createBooking, readAttachments } from '../../../../../server/booking.mjs';
import { currentRequester, people } from '../../../../../server/directory.mjs';
import { createExamples, vehicles } from '../../../../../server/seed.mjs';
import { presentBooking } from '../../../../../server/workflow.mjs';
let connection;
function openStore() {
    connection ??= new Promise((resolve, reject)=>{
        const request = indexedDB.open('amis-booking-demo', 1);
        request.onupgradeneeded = ()=>{
            const store = request.result.createObjectStore('bookings', {
                keyPath: 'booking.id'
            });
            const today = new Intl.DateTimeFormat('sv-SE', {
                timeZone: 'Asia/Ho_Chi_Minh'
            }).format(new Date());
            for (const booking of createExamples(today))store.add({
                booking
            });
        };
        request.onsuccess = ()=>{
            const db = request.result;
            db.onversionchange = ()=>{
                db.close();
                connection = undefined;
            };
            resolve(db);
        };
        request.onerror = ()=>reject(request.error);
    }).catch((error)=>{
        connection = undefined;
        throw error;
    });
    return connection;
}
async function withRecords(run, mode = 'readonly') {
    const db = await openStore();
    return new Promise((resolve, reject)=>{
        const transaction = db.transaction('bookings', mode);
        const store = transaction.objectStore('bookings');
        const request = store.getAll();
        let result;
        transaction.oncomplete = ()=>resolve(result);
        transaction.onabort = ()=>reject(transaction.error || new Error('Không thể lưu dữ liệu demo.'));
        request.onsuccess = ()=>{
            try {
                result = run(request.result, store);
            } catch (error) {
                reject(error);
                transaction.abort();
            }
        };
    });
}
export async function demoRequest(path, method, payload) {
    if (path === 'state' && method === 'GET') {
        return withRecords((items)=>({
                vehicles,
                people,
                currentRequester,
                bookings: items.map((item)=>presentBooking(item.booking))
            }));
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Dữ liệu gửi lên không hợp lệ.');
    const body = payload;
    if (path === 'bookings' && method === 'POST') {
        const attachments = readAttachments(body.attachments);
        const booking = createBooking(body, attachments);
        const images = Object.fromEntries(attachments.map(({ metadata, bytes })=>[
                metadata.id,
                new Blob([
                    bytes
                ], {
                    type: metadata.type
                })
            ]));
        return withRecords((_items, store)=>{
            store.add({
                booking,
                images
            });
            return presentBooking(booking);
        }, 'readwrite');
    }
    const id = /^bookings\/([\w-]+)$/.exec(path)?.[1];
    if (id && method === 'PATCH') {
        return withRecords((items, store)=>{
            const booking = changeBooking(items.map((item)=>item.booking), id, body);
            store.put({
                ...items.find((item)=>item.booking.id === id),
                booking
            });
            return presentBooking(booking);
        }, 'readwrite');
    }
    throw new Error('Không tìm thấy thao tác đặt xe.');
}
export async function downloadDemoAttachment(bookingId, imageId, name) {
    const blob = await withRecords((items)=>items.find((item)=>item.booking.id === bookingId)?.images?.[imageId]);
    if (!blob) throw new Error('Không tìm thấy ảnh đính kèm.');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
