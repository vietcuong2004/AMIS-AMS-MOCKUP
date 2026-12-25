<template><label><input type="checkbox" :checked="modelValue" :disabled="disabled" @change="$emit('update:modelValue', $event.target.checked)"/> <slot>{{ label }}</slot></label></template>
<script>export default { name: 'MsCheckbox', props: { modelValue: Boolean, label: { type: String, default: '' }, disabled: Boolean }, emits: ['update:modelValue'] };</script>
