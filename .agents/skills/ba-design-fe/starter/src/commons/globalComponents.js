import MsButton from '@/components/ui/MsButton.vue';
import MsInput from '@/components/ui/MsInput.vue';
import MsCheckbox from '@/components/ui/MsCheckbox.vue';
import MsSelect from '@/components/ui/MsSelect.vue';
import MsDialog from '@/components/ui/MsDialog.vue';
export function registerGlobalComponents(app) {
  Object.entries({ MsButton, MsInput, MsCheckbox, MsSelect, MsDialog }).forEach(([name, component]) => app.component(name, component));
}
// These are LOCAL controls, not the private @misa/ui-control package.
