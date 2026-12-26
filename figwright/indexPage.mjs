export function indexPage(hits, offset, compact) {
  const page = hits.slice(offset, offset + 12)
  if (!compact) return { total: hits.length, offset, items: page }

  const items = page.map(({ kind, id, name, pageId, set, isSet, componentSetError, collectionId, resolvedType, group }) =>
    ({ kind, id, name, pageId, set, isSet, componentSetError, collectionId, resolvedType, group }))
  return { total: hits.length, offset, compact: true, items }
}
