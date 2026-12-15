Module.register("MMM-OrbitalReentry", {
  defaults: {
    width: "450px", maxEntries: 5, updateInterval: 3600000,
    amberHours: 24, redHours: 6,
    showFlags: true, showType: true, useColour: true, useUTC: false, hideStarlink: false
  },
  getStyles() { return ["MMM-OrbitalReentry.css"] },
  getHeader() { return this.data.header ?? "Orbital Re-entry" },
  start() {
    this.data.header ??= "Orbital Re-entry"
    this.resume()
  },
  suspend() { clearInterval(this.poll); clearInterval(this.tick) },
  resume() {
    this.suspend()
    const request = () => this.sendSocketNotification("SR_REQUEST", {})
    request()
    this.poll = setInterval(request, Math.max(900000, Number(this.config.updateInterval) || 3600000))
    this.tick = setInterval(() => this.updateDom(0), 60000)
  },
  socketNotificationReceived(type, data) {
    if (type !== "SR_DATA") return
    this.result = data
    this.updateDom(0)
  },
  countdownClass(minutes) {
    const { useColour, redHours, amberHours } = this.config
    if (!useColour) return ""
    const limit = (hours, fallback) =>
      60 * (Number.isFinite(hours) && hours >= 0 ? hours : fallback)
    if (minutes <= limit(redHours, 6)) return " sr-urgent"
    if (minutes <= limit(amberHours, 24)) return " sr-soon"
    return ""
  },
  getDom() {
    const c = this.config
    const box = document.createElement("div")
    box.className = "sr"
    box.style.width = c.width
    const line = (values, cls = "") => {
      const row = document.createElement("div")
      row.className = cls
      for (const value of values) {
        const cell = document.createElement("span")
        cell.textContent = value
        row.appendChild(cell)
      }
      box.appendChild(row)
      return row.firstChild
    }
    const now = Date.now()
    const data = this.result
    if (!data) line(["Loading forecasts…"])
    else if (!data.rows || now - data.fetched > 86400000) line(["Forecast unavailable · retry pending"])
    else {
      const rows = data.rows.filter(r => r.time > now
        && !(c.hideStarlink && /^starlink/i.test(r.name))).slice(0, Math.max(1, Math.floor(c.maxEntries) || 5))
      const zone = c.useUTC ? "UTC" : undefined
      const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: zone, day: "2-digit",
        month: "short", hour: "2-digit", minute: "2-digit" })
      if (!rows.length) line(["No matching upcoming forecasts"])
      else line(["Object", c.useUTC ? "Re-entry (UTC)" : "Predicted Re-entry", "Window", "Remaining"], "sr-row sr-head")
      for (const r of rows) {
        const minutes = Math.ceil((r.time - now) / 60000)
        const days = Math.floor(minutes / 1440)
        const hours = Math.floor(minutes / 60) % 24
        const left = days ? days + "d " + hours + "h" : hours ? hours + "h " + minutes % 60 + "m" : minutes + "m"
        const cell = line([r.name, fmt.format(r.time).replace(",", ""), r.window ? r.window + "h" : "—", left],
          "sr-row" + this.countdownClass(minutes))
        const icon = (path, label, cls) => {
          const img = document.createElement("img")
          img.src = this.file(path)
          img.alt = img.title = label
          img.className = cls
          cell.prepend(img)
        }
        if (c.showType) {
          const kind = { "PAYLOAD": "Satellite", "ROCKET BODY": "Rocket", "R/B": "Rocket", "DEBRIS": "Debris" }[String(r.type).replaceAll("_", " ").toUpperCase()]
          if (kind) icon(kind + ".svg", kind, "sr-type")
        }
        if (c.showFlags) {
          if (r.flag) icon("flags/" + r.flag + ".svg", r.flag.toUpperCase(), "sr-flag")
          else cell.classList.add("sr-unflagged")
        }
      }
      if (data.failed) line(["Offline · saved forecasts from " + fmt.format(data.fetched)], "sr-note")
    }
    return box
  }
})
