<script>
import { ArrowDown, ArrowUp, ChevronRight, LockKeyhole, X } from 'lucide-vue-next'
import { actionRole, eligibleActor, phaseNames } from './workflow-actions.js'
import { fieldAt, steps } from './workflow-demo.js'
import { processDetails, processForStep } from './workflow-processes.js'

export default {
  name: 'FunctionProperties',
  components: {
    ArrowDown,
    ArrowUp,
    ChevronRight,
    LockKeyhole,
    X,
  },
  props: {
    actions: {
      type: Array,
      required: true,
    },
    action: {
      type: Object,
      required: true,
    },
    settings: {
      type: Object,
      required: true,
    },
    draft: {
      type: Object,
      required: true,
    },
    canMoveUp: {
      type: Boolean,
      required: true,
    },
    canMoveDown: {
      type: Boolean,
      required: true,
    },
    currentProcess: {
      type: String,
      required: true,
    },
    details: {
      type: Object,
      required: true,
    },
    mainFormId: {
      type: String,
      required: true,
    },
  },
  emits: ['update', 'move', 'changeAction', 'editForm', 'close'],
  data() {
    return {
      phaseNames,
    }
  },
  computed: {
    position() {
      return this.actions.findIndex(item => item.id === this.action.id)
    },
    outcomes() {
      return this.action.variants || [this.action.outcome]
    },
    usesMainForm() {
      return this.action.formId === this.mainFormId
    },
    condition() {
      return this.action.availableWhen
        ?.map(group =>
          group
            .map(clause => {
              const field = this.fieldFor(clause.fieldId)
              return (field?.label || clause.fieldId) + ' = ' + (field?.options?.[clause.value] || clause.value)
            })
            .join(' và '),
        )
        .join(' hoặc ')
    },
  },
  methods: {
    actionRole,
    eligibleActor,
    fieldFor(fieldId) {
      return fieldAt(this.draft, { formId: this.action.formId || this.mainFormId, fieldId })
    },
    stepLabel(id) {
      return steps.find(step => step.id === id)?.title || id
    },
    targetLabel(id) {
      const process = this.action.id === 'company' ? 'company' : processForStep(id)
      return this.stepLabel(id) + (process && process !== this.currentProcess ? ' · ' + processDetails(process, this.details).title : '')
    },
  },
}
</script>

<template>
  <div class="wf-function-properties">
    <div class="wf-pane-head">
      <h3>Thiết lập chức năng</h3>
      <button type="button" class="icon-button" aria-label="Về thư viện trường" @click="$emit('close')">
        <X :size="17" />
      </button>
    </div>

    <div class="wf-props">
      <label class="wf-control">
        Chức năng
        <select aria-label="Chức năng" :value="action.id" @change="$emit('changeAction', $event.target.value)">
          <option v-for="item in actions" :key="item.id" :value="item.id">{{ item.label }}</option>
        </select>
      </label>

      <p class="wf-system"><LockKeyhole :size="14" /> Chức năng hệ thống</p>

      <label class="wf-control">
        Tên chức năng
        <input
          :value="settings.name ?? action.label"
          :maxlength="100"
          @input="$emit('update', { name: $event.target.value })"
        />
      </label>

      <label class="wf-control">
        Tên hiển thị trên nút
        <input
          :value="settings.label ?? action.label"
          :maxlength="100"
          @input="$emit('update', { label: $event.target.value })"
        />
      </label>

      <div class="wf-tools">
        <span>Thứ tự {{ position + 1 }}/{{ actions.length }}</span>
        <button type="button" class="icon-button" :disabled="!canMoveUp" aria-label="Đưa chức năng lên" @click="$emit('move', -1)">
          <ArrowUp :size="15" />
        </button>
        <button type="button" class="icon-button" :disabled="!canMoveDown" aria-label="Đưa chức năng xuống" @click="$emit('move', 1)">
          <ArrowDown :size="15" />
        </button>
      </div>

      <label class="wf-check">
        <input
          type="checkbox"
          :checked="!!settings.confirm"
          @change="$emit('update', { confirm: $event.target.checked })"
        />
        Xác nhận trước khi thực hiện
      </label>

      <dl class="wf-action-info">
        <div><dt>Loại chức năng</dt><dd>{{ action.kind }}</dd></div>
        <div><dt>Vai trò thực hiện</dt><dd>{{ actionRole(action) }} · {{ eligibleActor(action.role) }}</dd></div>
        <div>
          <dt>Điều kiện hiển thị nút</dt>
          <dd>{{ action.phases.map(phase => phaseNames[phase]).join(' hoặc ') }}{{ condition ? ' · ' + condition : '' }}</dd>
        </div>
        <div>
          <dt>Điều kiện được phép thực hiện</dt>
          <dd>
            {{ eligibleActor(action.role) }}. {{ condition ? condition + '. ' : '' }}
            {{ action.requirements?.join(' ') || 'Đơn ở trạng thái phù hợp và chưa được người khác cập nhật.' }}
          </dd>
        </div>
        <div>
          <dt>Nhập thêm thông tin</dt>
          <dd>{{ usesMainForm ? 'Dùng biểu mẫu chính' : action.formId ? 'Có biểu mẫu bổ sung' : 'Không có popup nhập bổ sung trong nghiệp vụ' }}</dd>
        </div>
      </dl>

      <button v-if="action.formId && !usesMainForm" type="button" class="button" @click="$emit('editForm', action.formId)">
        Thiết lập biểu mẫu <ChevronRight :size="16" />
      </button>

      <section v-if="outcomes.length > 0" class="wf-outcomes">
        <h4><LockKeyhole :size="14" /> Điều kiện xử lý và kết quả</h4>
        <section v-for="(outcome, index) in outcomes" :key="index" class="wf-outcome">
          <template v-if="outcome.when?.length">
            <strong>Nếu</strong>
            <div v-for="(group, groupIndex) in outcome.when" :key="groupIndex" class="wf-clause-group">
              <small v-if="groupIndex > 0">HOẶC</small>
              <div v-for="(clause, clauseIndex) in group" :key="clause.fieldId" class="wf-clause">
                <small v-if="clauseIndex > 0">VÀ</small>
                <span>{{ fieldFor(clause.fieldId)?.label || clause.fieldId }}</span>
                <span>Bằng</span>
                <span>{{ fieldFor(clause.fieldId)?.options?.[clause.value] || clause.value }}</span>
              </div>
            </div>
          </template>
          <p v-else>
            {{
              action.id === 'company' || action.id === 'selfManaged'
                ? 'HCTH chọn “' + action.label + '” khi đơn chưa phân xe.'
                : 'Khi thực hiện chức năng ở trạng thái phù hợp'
            }}
          </p>
          <strong>Thì</strong>
          <dl class="wf-action-info">
            <div>
              <dt>Kết quả</dt>
              <dd>
                {{ outcome.button ? 'Nút “' + outcome.button + '” · ' : '' }}
                {{
                  outcome.step
                    ? outcome.step === 'dispatch' && outcome.status === 'companyReview'
                      ? 'Tiếp tục xử lý tại bước hiện tại'
                      : outcome.returns
                      ? 'Chuyển đơn về bước xử lý'
                      : 'Chuyển đơn sang bước tiếp theo'
                    : 'Kết thúc xử lý'
                }}
              </dd>
            </div>
            <div><dt>Bước tiếp theo</dt><dd>{{ outcome.step ? targetLabel(outcome.step) : 'Kết thúc' }}</dd></div>
            <div>
              <dt>Trạng thái đơn</dt>
              <dd>{{ phaseNames[outcome.status] }}{{ outcome.status === 'returnPending' ? ' / Lái xe đã hoàn tất thông tin' : '' }}</dd>
            </div>
          </dl>
        </section>
      </section>
    </div>
  </div>
</template>
