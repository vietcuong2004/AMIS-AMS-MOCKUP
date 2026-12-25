import EventBusGlobal from './EventBusGlobal'

function openMessageBox(options) {
  return new Promise(resolve => {
    EventBusGlobal.$emit('messagebox:open', {
      ...options,
      resolve,
    })
  })
}

const messageBox = {
  showDelete({ title = 'Xác nhận xóa', message, confirmText = 'Có', cancelText = 'Không' }) {
    return openMessageBox({
      type: 'delete',
      title,
      message,
      confirmText,
      cancelText,
      danger: true,
    })
  },
  showQuestion({ title = 'Xác nhận', message, confirmText = 'Đồng ý', cancelText = 'Hủy' }) {
    return openMessageBox({
      type: 'question',
      title,
      message,
      confirmText,
      cancelText,
      danger: false,
    })
  },
  showError({ title = 'Thông báo lỗi', message, confirmText = 'Đóng' }) {
    return openMessageBox({
      type: 'error',
      title,
      message,
      confirmText,
      hideCancel: true,
    })
  },
  showInfo({ title = 'Thông báo', message, confirmText = 'Đóng' }) {
    return openMessageBox({
      type: 'info',
      title,
      message,
      confirmText,
      hideCancel: true,
    })
  },
}

export default messageBox
