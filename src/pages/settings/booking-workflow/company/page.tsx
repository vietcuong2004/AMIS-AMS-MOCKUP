import { WorkflowSettingsEditor, type WorkflowSettingsEditorProps } from '../WorkflowSettingsEditor'

export function CompanyWorkflowPage(props: WorkflowSettingsEditorProps) {
  return <WorkflowSettingsEditor {...props} process="company" />
}
