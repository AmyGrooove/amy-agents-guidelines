export const checkTool = {
  name: 'amy_figma_check',
  description: 'Read-only Figwright connection and file check. Supply a component, set, frame or instance nodeId to inspect Auto Layout bounds, rounded clipping risks, text limits and nested instances. Optional 1× screenshot. Findings need visual confirmation.',
  annotations: { readOnlyHint: true },
  inputSchema: {
    type: 'object', additionalProperties: false,
    properties: {
      nodeId: { type: 'string', minLength: 1 },
      screenshot: { type: 'boolean' }
    }
  }
}

function risk(parent, child) {
  const { x, y, width, height } = child
  const dx = Math.min(x, parent.width - x - width)
  const dy = Math.min(y, parent.height - y - height)
  if (Math.min(dx, dy) < -0.5) return parent.clipsContent ? 'clipped bounds' : 'overflow'
  if (!parent.clipsContent || !Number.isFinite(parent.cornerRadius)) return
  const r = Math.min(parent.cornerRadius, parent.width / 2, parent.height / 2)
  if (r > 0 && Math.hypot(Math.max(0, r - dx), Math.max(0, r - dy)) > r + 0.5) return 'rounded clip risk'
}

export function inspectLayout(root) {
  const result = {
    id: root.id, name: root.name, type: root.type, nodes: 0, instances: 0,
    checkedBounds: 0, findings: 0, risks: [], textLimits: []
  }
  function visit(node) {
    if (node.visible === false || node.opacity === 0) return
    result.nodes++
    if (node.type === 'INSTANCE') result.instances++
    if (node.type === 'TEXT' && (node.maxLines || node.textTruncation === 'ENDING') && result.textLimits.length < 12)
      result.textLimits.push({ id: node.id, name: node.name, maxLines: node.maxLines })
    for (const child of node.children || []) {
      if (child.visible === false || child.opacity === 0) continue
      if (node.layout?.mode && node.layout.mode !== 'NONE' && child.layoutPositioning !== 'ABSOLUTE' &&
          !child.rotation && [child.x, child.y, child.width, child.height, node.width, node.height].every(Number.isFinite)) {
        result.checkedBounds++
        const reason = risk(node, child)
        if (reason) {
          result.findings++
          if (result.risks.length < 20) result.risks.push({ parent: node.id, id: child.id, name: child.name, reason })
        }
      }
      visit(child)
    }
  }
  visit(root)
  return result
}

export async function check(args, call, target, render) {
  if (!args || typeof args !== 'object' || Array.isArray(args) ||
      Object.keys(args).some(key => !['nodeId', 'screenshot'].includes(key)) ||
      ('nodeId' in args && (typeof args.nodeId !== 'string' || !args.nodeId.trim())) ||
      ('screenshot' in args && typeof args.screenshot !== 'boolean') || (args.screenshot && !args.nodeId))
    throw Error('Expected optional nodeId and a boolean screenshot flag for that node.')
  const text = value => ({ type: 'text', text: JSON.stringify(value) })
  if (!args.nodeId) return [text({ connection: await call('ping'), ...await call('list_files') })]
  const file = await target()
  const { node } = await call('get_node', { nodeId: args.nodeId })
  if (!node || node.id !== args.nodeId) throw Error('Verify the target node and file.')
  const content = [text({ file: file.fileName, currentPage: file.currentPage, ...inspectLayout(node) })]
  if (args.screenshot) content.push(await render(node.id))
  const after = await target()
  if (after.sessionId !== file.sessionId || after.currentPage.id !== file.currentPage.id)
    throw Error('File or page changed during inspection. Recheck the target.')
  return content
}
