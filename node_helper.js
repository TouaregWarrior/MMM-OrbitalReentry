const NodeHelper = require("node_helper")
const parse = require("./forecast")
const url = "https://sat.trackr.live/api/v1/reentries/upcoming"

const countries = require("./countries.json")
const cache = new Map()
async function flag(row) {
  if (!/^[0-9]+$/.test(row.id)) return
  if (!cache.has(row.id)) {
    try {
      const response = await fetch("https://sat.trackr.live/api/v1/satellites/" + row.id,
        { signal: AbortSignal.timeout(7000) })
      if (!response.ok) return
      const { data } = await response.json()
      if (String(data?.norad_id) !== row.id) return
      const code = String(data.country).trim().toUpperCase()
      if (cache.size >= 512) cache.delete(cache.keys().next().value)
      cache.set(row.id, countries[code] || null)
    } catch { return }
  }
  row.flag = cache.get(row.id)
}

module.exports = NodeHelper.create({
  async socketNotificationReceived(type) {
    if (type !== "SR_REQUEST" || this.busy) return
    if (Date.now() < this.nextFetch) return this.publish()
    this.busy = true
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000) })
      if (!response.ok) throw Error("HTTP " + response.status)
      this.rows = parse(await response.json())
      this.lastGood = Date.now()
      this.failed = false
      this.publish()
      for (let i = 0; i < this.rows.length; i += 3) {
        await Promise.all(this.rows.slice(i, i + 3).map(flag))
      }
    } catch (error) {
      console.warn("[MMM-OrbitalReentry]", error.message)
      this.failed = true
    } finally {
      this.busy = false
      this.nextFetch = Date.now() + (this.failed ? 300000 : 900000)
      this.publish()
    }
  },
  publish() {
    this.sendSocketNotification("SR_DATA", {
      rows: this.rows, failed: this.failed, fetched: this.lastGood
    })
  }
})
