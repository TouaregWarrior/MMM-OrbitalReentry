function parse(body) {
  if (!Array.isArray(body?.data)) throw Error("Unexpected feed format")
  const latest = new Map()
  for (const item of body.data) {
    if (!item?.norad_id || !item.predicted_decay) continue
    const date = String(item.predicted_decay).replace(" ", "T")
    const time = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(date) ? date : date + "Z")
    if (!Number.isFinite(time)) continue
    const updated = Date.parse(item.updated_at) || 0
    const id = String(item.norad_id)
    if (latest.get(id)?.updated > updated) continue
    const hours = Number(item.confidence_window_hours)
    latest.set(id, { id, updated, time, type: item.object_type, name: item.name || "NORAD " + id,
      window: Number.isFinite(hours) && hours > 0 ? hours : null })
  }
  if (body.data.length && !latest.size) throw Error("No valid predictions")
  return [...latest.values()].sort((a, b) => a.time - b.time)
}
module.exports = parse
