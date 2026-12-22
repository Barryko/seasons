import test from 'node:test'
import assert from 'node:assert/strict'
import {month,phase,wrap,dateAt,year,declination,sunlight,duration} from '../src/solar.ts'

test('calendar and drag around the orbit',()=>{
  for(let d=0;d<year;d++) assert.ok(Math.abs(dateAt(phase(d))-d)<1e-8)
  assert.equal(month(0),1)
  assert.equal(month(wrap(-1)),12)
  assert.equal(month(171),6)
  assert.equal(month(59),3)
  assert.equal(duration(13.9999),'14 小時 0 分')
})
test('solstices, equinoxes and opposite hemispheres',()=>{
  assert.ok(Math.abs(declination(171,23.5)-23.5)<1e-8)
  assert.ok(Math.abs(declination(171+year/4,23.5))<1e-8)
  assert.ok(sunlight(25,171,23.5).hours>13)
  assert.ok(sunlight(-34,171,23.5).hours<11)
  assert.ok(sunlight(25,171+year/2,23.5).hours<11)
  assert.equal(sunlight(25,171,90).hours,24)
  assert.equal(sunlight(-34,171,90).hours,0)
})
test('no tilt gives equal daylight all year',()=>{
  for(let day=0;day<year;day++) assert.equal(sunlight(25,day,0).hours,12)
})
