export const roleLabels = {
    requester: 'Người đặt',
    coordinator: 'HCTH',
    approver: 'Người phê duyệt',
    handover: 'Người đặt',
    driver: 'Tài xế'
};
export const dispatchMethods = {
    company: 'Đi xe công ty',
    selfManaged: 'Bộ phận tự túc phương tiện'
};
export const transportTypes = {
    rental: 'Thuê xe dịch vụ',
    public: 'Đi xe công cộng'
};
export const statuses = {
    pending: 'Chưa phân xe',
    companyReview: 'Đang điều phối xe công ty',
    dispatchRejected: 'HCTH từ chối điều phối',
    approvalPending: 'Chờ phê duyệt',
    companyApproved: 'Đã phê duyệt đi xe công ty',
    approvalRejected: 'Từ chối duyệt đi xe công ty',
    assigned: 'Đã phân xe',
    driverConfirmed: 'Chờ lái xe nhập km đầu',
    ready: 'Chờ khởi hành',
    active: 'Đang khởi hành',
    returnPending: 'Chờ trả xe',
    done: 'Đã trả',
    cancelled: 'Đã hủy',
    self: 'Chờ người đặt chọn phương tiện',
    public: 'Đi xe công cộng',
    rentalPending: 'Chờ phê duyệt thuê xe',
    rentalApproved: 'Đã phê duyệt thuê xe',
    rental: 'Thuê xe dịch vụ',
    rentalRejected: 'Từ chối duyệt thuê xe'
};
export function statusLabel(status, role) {
    if (role === 'driver' && status === 'assigned') return 'Chờ lái xe xác nhận';
    if (role === 'driver' && status === 'returnPending') return 'Lái xe đã hoàn tất thông tin';
    return statuses[status];
}
export const calendarStatuses = [
    'assigned',
    'driverConfirmed',
    'ready',
    'active',
    'returnPending',
    'done'
];
const fold = (value)=>value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd');
export const matches = (query, ...values)=>fold(values.join(' ')).includes(fold(query.trim()));
export function dateKey(date) {
    const two = (value)=>String(value).padStart(2, '0');
    return date.getFullYear() + '-' + two(date.getMonth() + 1) + '-' + two(date.getDate());
}
export function dateOf(key) {
    return new Date(key + 'T12:00:00');
}
export function addDays(key, count) {
    const date = dateOf(key);
    date.setDate(date.getDate() + count);
    return dateKey(date);
}
export function monday(key) {
    return addDays(key, -((dateOf(key).getDay() + 6) % 7));
}
export function shiftDate(key, view, direction) {
    if (view !== 'month') return addDays(key, direction * (view === 'day' ? 1 : 7));
    const date = dateOf(key);
    date.setDate(1);
    date.setMonth(date.getMonth() + direction);
    return dateKey(date);
}
export function todayKey() {
    return new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Ho_Chi_Minh'
    }).format();
}
export function formatDate(key, options) {
    return new Intl.DateTimeFormat('vi-VN', options).format(dateOf(key));
}
export function formatMonth(key) {
    return formatDate(key, {
        month: 'long'
    }).toLocaleLowerCase('vi-VN') + ', ' + key.slice(0, 4);
}
export function formatWeek(date) {
    const start = monday(date);
    const end = addDays(start, 6);
    if (start.slice(0, 4) !== end.slice(0, 4)) {
        return formatDate(start, {
            dateStyle: 'short'
        }) + ' - ' + formatDate(end, {
            dateStyle: 'short'
        });
    }
    return Number(start.slice(8)) + ' - ' + Number(end.slice(8)) + ' ' + formatMonth(end);
}
export function onDay(item, date) {
    return item.start < addDays(date, 1) + 'T00:00' && item.end > date + 'T00:00';
}
export function timeRange(item, date) {
    const start = date && date !== item.start.slice(0, 10) ? '00:00' : item.start.slice(11);
    const end = date && date !== item.end.slice(0, 10) ? '24:00' : item.end.slice(11);
    return start + ' – ' + end;
}
export function timestamp(value) {
    return value.slice(11) + ' · ' + formatDate(value.slice(0, 10), {
        dateStyle: 'short'
    });
}
export function tripDuration(start, end) {
    return (Date.parse(end + 'Z') - Date.parse(start + 'Z')) / 60_000;
}
export function formatDuration(minutes) {
    if (!(minutes >= 0)) return '—';
    const hours = Math.floor(minutes / 60);
    return [
        hours > 0 && hours + ' giờ',
        (minutes % 60 > 0 || hours === 0) && minutes % 60 + ' phút'
    ].filter(Boolean).join(' ');
}
export const browserDemo = import.meta.env.MODE === 'demo';
export async function api(path, method = 'GET', body) {
    if (browserDemo) {
        const { demoRequest } = await import('./demo-bookings');
        return await demoRequest(path, method, body);
    }
    const response = await fetch('/api/' + path, body === undefined ? {
        method
    } : {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
    const contentType = response.headers.get('Content-Type') || '';
    if (!/[/+]json(?:;|$)/i.test(contentType)) {
        throw new Error('Máy chủ không trả dữ liệu JSON tại /api/' + path + ' (HTTP ' + response.status + ').');
    }
    let data;
    try {
        data = await response.json();
    } catch  {
        throw new Error('Dữ liệu JSON từ máy chủ không hợp lệ.');
    }
    if (!response.ok) throw new Error(data?.message || 'Không thể tải dữ liệu.');
    return data;
}
export function message(error) {
    return error instanceof Error ? error.message : 'Có lỗi khi kết nối máy chủ.';
}
