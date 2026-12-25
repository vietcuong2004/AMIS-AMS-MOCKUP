<script>
import { BadgeCheck } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import StatusBadge from '../booking/StatusBadge.vue'
import { roleLabels, statusLabel } from '../booking/model.js'
import './dispatch-panel.css'

const historyTime = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
})

export default {
  name: 'ApprovalHistoryDialog',
  components: {
    BadgeCheck,
    Dialog,
    StatusBadge,
  },
  props: {
    booking: {
      type: Object,
      required: true,
    },
  },
  emits: ['close'],
  data() {
    return {
      historyTime,
      roleLabels,
    }
  },
  methods: {
    statusLabel,
  },
}
</script>

<template>
  <Dialog title="Quá trình phê duyệt" :subtitle="booking.title" class-name="dispatch-history-dialog" @close="$emit('close')">
    <div class="dialog-body dispatch-history-body">
      <div class="dispatch-history-current">
        <strong>Trạng thái hiện tại</strong>
        <StatusBadge :status="booking.status" />
      </div>
      <p v-if="booking.approver">Người phê duyệt được chỉ định: {{ booking.approver }}</p>
      <ol v-if="booking.history?.length" class="dispatch-history-steps">
        <li v-for="(entry, index) in booking.history" :key="index">
          <BadgeCheck :size="17" />
          <div>
            <strong>
              {{
                entry.label ??
                (entry.previous === 'approvalPending' && (entry.status === 'pending' || entry.status === 'self')
                  ? 'Đã phê duyệt'
                  : !entry.previous && entry.status === 'approvalPending'
                  ? 'Đã gửi phê duyệt'
                  : statusLabel(entry.status))
              }}
            </strong>
            <small v-if="(entry.previous === 'approvalPending' && (entry.status === 'pending' || entry.status === 'self')) || entry.role">
              {{ (entry.actor || (entry.role ? roleLabels[entry.role] : '')) ? (entry.actor || (entry.role ? roleLabels[entry.role] : '')) + ' · ' : '' }}{{ statusLabel(entry.status) }}
            </small>
            <small v-if="entry.reason">{{ entry.reason }}</small>
            <time :dateTime="entry.at">{{ historyTime.format(new Date(entry.at)) }}</time>
          </div>
        </li>
      </ol>
      <p v-else>Chưa có lịch sử thay đổi được lưu.</p>
    </div>
    <footer class="dialog-actions">
      <button type="button" class="button" @click="$emit('close')">Đóng</button>
    </footer>
  </Dialog>
</template>
