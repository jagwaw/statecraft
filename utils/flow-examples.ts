import checkoutExample from '~/content/flows/checkout.json'
import fileUploadExample from '~/content/flows/file-upload.json'
import verificationExample from '~/content/flows/verification.json'
import type { ExampleFlowId } from '~/constants/examples'
import type { FlowDefinition } from '~/types/flow'
import { parseFlowDocument } from '~/utils/flow-parse'

const EXAMPLES: Record<ExampleFlowId, unknown> = {
  checkout: checkoutExample,
  file_upload: fileUploadExample,
  verification: verificationExample,
}

export function loadExampleFlow(id: ExampleFlowId): FlowDefinition {
  const raw = EXAMPLES[id]
  const result = parseFlowDocument(raw)
  if (!result.ok) {
    throw new Error(`Example "${id}" is invalid: ${result.errors.join(' ')}`)
  }
  return result.flow
}

export function isExampleFlowId(id: string): id is ExampleFlowId {
  return id in EXAMPLES
}
