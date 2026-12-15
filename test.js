const test = require("node:test")
const assert = require("node:assert/strict")
const parse = require("./forecast")
const a = { norad_id: 1, predicted_decay: "2026-12-16 12:00:00", updated_at: "2026-12-14T08:00:00Z" }
test("UTC parsing, ordering and missing window", () => {
  const rows = parse({ data: [a, { ...a, norad_id: 2, predicted_decay: "2026-12-15T12:00:00Z" }] })
  assert.equal(rows[0].id, "2")
  assert.equal(rows[1].time, Date.UTC(2026, 11, 16, 12))
  assert.equal(rows[1].window, null)
})
test("latest revision wins", () => {
  const rows = parse({ data: [{ ...a, updated_at: "2026-12-15T00:00:00Z", confidence_window_hours: 6 }, a] })
  assert.equal(rows.length, 1)
  assert.equal(rows[0].window, 6)
})
test("invalid feed differs from empty feed", () => {
  assert.throws(() => parse({ data: [{}] }))
  assert.throws(() => parse({}))
  assert.deepEqual(parse({ data: [] }), [])
})

test("countdown boundaries, custom hours and disabled colours", () => {
  let mirror
  require("node:vm").runInNewContext(
    require("node:fs").readFileSync(__dirname + "/MMM-OrbitalReentry.js", "utf8"),
    { Module: { register(name, mod) { mirror = mod } } }
  )
  mirror.config = { ...mirror.defaults }
  const check = (minutes, cls) => assert.equal(mirror.countdownClass(minutes), cls)
  check(1441, "")
  check(1440, " sr-soon")
  check(361, " sr-soon")
  check(360, " sr-urgent")
  Object.assign(mirror.config, { amberHours: 12, redHours: 0.5 })
  check(721, "")
  check(720, " sr-soon")
  check(31, " sr-soon")
  check(30, " sr-urgent")
  mirror.config.redHours = 0
  check(1, " sr-soon")
  mirror.config.amberHours = 0
  check(1, "")
  mirror.config = { ...mirror.defaults, useColour: false }
  check(1, "")
})
