import test from 'node:test'
import assert from 'node:assert/strict'
import { getTashkentTime, getWatchAngles } from '../../src/lib/tashkentTime.js'

test('Toshkent yarim tuni, hafta kuni va o‘zbekcha oy nomi UTC+5 bo‘yicha chiqadi', () => {
  const clock = getTashkentTime(new Date('2026-11-30T19:00:00.000Z'))

  assert.deepEqual(clock, {
    hour: 0,
    minute: 0,
    second: 0,
    weekday: 'SESHANBA',
    day: '01',
    month: 'DEKABR',
    year: '2026',
    isDay: false,
  })
})

test('quyosh indikatori 06:00 da yoqilib, 18:00 da oyga almashadi', () => {
  const sunrise = getTashkentTime(new Date('2026-12-01T01:00:00.000Z'))
  const sunset = getTashkentTime(new Date('2026-12-01T13:00:00.000Z'))

  assert.equal(sunrise.hour, 6)
  assert.equal(sunrise.isDay, true)
  assert.equal(sunset.hour, 18)
  assert.equal(sunset.isDay, false)
})

test('yil almashishi Toshkent mahalliy sanasi bo‘yicha hisoblanadi', () => {
  const clock = getTashkentTime(new Date('2026-12-31T19:00:00.000Z'))

  assert.equal(clock.weekday, 'JUMA')
  assert.equal(clock.day, '01')
  assert.equal(clock.month, 'YANVAR')
  assert.equal(clock.year, '2027')
})

test('millar Toshkent vaqtining aniq burchaklari bilan ko‘rsatiladi', () => {
  const angles = getWatchAngles({ hour: 15, minute: 38, second: 44 }, 500)

  assert.equal(angles.hour, 3 * 30 + 38 * 0.5 + 44.5 / 120)
  assert.equal(angles.minute, 38 * 6 + 44 * 0.1 + 500 / 1000 * 0.1)
  assert.equal(angles.second, 44.5 * 6)
})
