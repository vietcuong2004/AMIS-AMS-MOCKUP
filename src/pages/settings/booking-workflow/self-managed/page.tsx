import { WorkflowSettingsEditor, type WorkflowSettingsEditorProps } from '../WorkflowSettingsEditor'

export function SelfManagedWorkflowPage(props: WorkflowSettingsEditorProps) {
  return <WorkflowSettingsEditor {...props} process="selfManaged" />
}
