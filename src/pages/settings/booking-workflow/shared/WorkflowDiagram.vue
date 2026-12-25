<script>
import { ArrowDown, ArrowRight, CheckCircle2, ChevronDown, CornerUpLeft } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { phaseNames, stepActions } from './workflow-actions.js'
import { actionsForProcess, processDetails, processForStep, processes } from './workflow-processes.js'
import { steps } from './workflow-demo.js'

export default {
  name: 'WorkflowDiagram',
  components: {
    ArrowDown,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    CornerUpLeft,
    Dialog,
  },
  props: {
    activeStep: {
      type: String,
      required: true,
    },
    preferences: {
      type: Object,
      required: true,
    },
    process: {
      type: String,
      required: true,
    },
    details: {
      type: Object,
      required: true,
    },
  },
  emits: ['close', 'step'],
  data() {
    return {
      phaseNames,
      stepActions,
      steps,
    }
  },
  computed: {
    definition() {
      return processes[this.process]
    },
    title() {
      return processDetails(this.process, this.details).title
    },
    backtracks() {
      return this.definition.steps.flatMap(step =>
        actionsForProcess(step.id, this.process)
          .filter(action => action.outcome.returns || action.kind === 'Hủy')
          .map(action => ({ step, action })),
      )
    },
  },
  methods: {
    actionsForProcess,
    processDetails,
    processForStep,
    label(action) {
      return (
        this.preferences[action.id]?.label ||
        (action.variants
          ? [...new Set(action.variants.map(variant => variant.button || action.label))].join(' / ')
          : action.label)
      )
    },
    nextActionsFor(stepId, nextStepId) {
      const match = actionsForProcess(stepId, this.process)
        .filter(a => !a.outcome.returns && a.kind !== 'Hủy')
        .find(a => a.outcome.step === nextStepId)
      return match ? [match] : []
    },
    stepById(id) {
      return steps.find(item => item.id === id)
    },
  },
}
</script>

<template>
  <Dialog title="Sơ đồ luồng đặt xe" :subtitle="title" class-name="wf-diagram" @close="$emit('close')">
    <div class="wf-diagram-content">
      <ol class="wf-diagram-flow" :aria-label="title">
        <li v-for="(step, index) in definition.steps" :key="step.id">
          <button
            type="button"
            class="wf-diagram-node"
            :aria-current="step.id === activeStep ? 'step' : undefined"
            @click="$emit('step', step.id)"
          >
            <strong>{{ step.title }}</strong>
            <span>{{ step.actor }}</span>
          </button>

          <p
            v-if="step.id === 'dispatch'"
            class="wf-diagram-outcome"
          >
            <ArrowRight :size="16" aria-hidden="true" />
            <span>
              {{
                label(
                  stepActions.dispatch.find(action =>
                    process === 'company' ? action.id === 'selfManaged' : action.id === 'company',
                  ),
                )
              }}
              <small>{{ processDetails(process === 'company' ? 'selfManaged' : 'company', details).title }}</small>
            </span>
          </p>

          <div
            v-for="action in actionsForProcess(step.id, process).filter(a => !a.outcome.returns && a.kind !== 'Hủy' && !a.outcome.step)"
            :key="action.id"
            class="wf-diagram-outcome"
          >
            <CheckCircle2 :size="16" aria-hidden="true" />
            <div>
              <strong>{{ phaseNames[action.outcome.status] }}</strong>
              <small v-if="label(action) !== phaseNames[action.outcome.status]">{{ label(action) }}</small>
            </div>
          </div>

          <template v-if="definition.steps[index + 1]">
            <div
              v-for="nextAction in nextActionsFor(step.id, definition.steps[index + 1].id)"
              :key="nextAction.id"
              class="wf-diagram-connection"
            >
              <ArrowDown :size="15" aria-hidden="true" />
              <span>
                {{ step.id === 'dispatch' && process === 'company' ? label(stepActions.dispatch[0]) + ' · ' : '' }}
                {{ label(nextAction) }}
              </span>
            </div>
          </template>
        </li>
      </ol>

      <details class="wf-diagram-exceptions">
        <summary>
          <CornerUpLeft :size="16" aria-hidden="true" /> Từ chối, thu hồi, gửi lại và hủy chuyến
          <ChevronDown :size="15" aria-hidden="true" />
        </summary>
        <ul>
          <li v-for="{ step, action } in backtracks" :key="action.id">
            <span>{{ step.title }}<small>{{ label(action) }}</small></span>
            <ArrowRight :size="15" aria-hidden="true" />
            <span>
              {{ stepById(action.outcome.step)?.title ?? 'Kết thúc' }}
              <small>
                <template
                  v-if="
                    stepById(action.outcome.step) &&
                    processForStep(stepById(action.outcome.step).id) &&
                    processForStep(stepById(action.outcome.step).id) !== process
                  "
                >
                  {{
                    processDetails(processForStep(stepById(action.outcome.step).id), details).title + ' · '
                  }}
                </template>
                {{ phaseNames[action.outcome.status] }}
              </small>
            </span>
          </li>
        </ul>
      </details>
    </div>
  </Dialog>
</template>
