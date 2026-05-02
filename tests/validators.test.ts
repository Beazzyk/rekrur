import { describe, it, expect } from 'vitest'
import { isValidVin, isValidDot, isValidTyreSize, getTreadStatus } from '../src/lib/validators'

describe('isValidVin', () => {
  it('accepts valid 17-char VIN', () => {
    expect(isValidVin('1HGBH41JXMN109186')).toBe(true)
  })
  it('rejects VIN shorter than 17', () => {
    expect(isValidVin('1HGBH41JX')).toBe(false)
  })
  it('rejects VIN longer than 17', () => {
    expect(isValidVin('1HGBH41JXMN1091860')).toBe(false)
  })
  it('rejects VIN with forbidden letter I', () => {
    expect(isValidVin('1HGBH41JXIN109186')).toBe(false)
  })
  it('rejects VIN with forbidden letter O', () => {
    expect(isValidVin('1HGBH41JXON109186')).toBe(false)
  })
  it('rejects VIN with forbidden letter Q', () => {
    expect(isValidVin('1HGBH41JXQN109186')).toBe(false)
  })
  it('rejects lowercase chars', () => {
    expect(isValidVin('1hgbh41jxmn109186')).toBe(false)
  })
})

describe('isValidDot', () => {
  it('accepts valid DOT (week 23, year 24)', () => {
    expect(isValidDot('2324')).toBe(true)
  })
  it('accepts week 01 year 99', () => {
    expect(isValidDot('0199')).toBe(true)
  })
  it('accepts week 53', () => {
    expect(isValidDot('5399')).toBe(true)
  })
  it('rejects week 54', () => {
    expect(isValidDot('5424')).toBe(false)
  })
  it('rejects week 00', () => {
    expect(isValidDot('0024')).toBe(false)
  })
  it('rejects non-digits', () => {
    expect(isValidDot('AB24')).toBe(false)
  })
  it('rejects fewer than 4 chars', () => {
    expect(isValidDot('232')).toBe(false)
  })
  it('rejects more than 4 chars', () => {
    expect(isValidDot('23241')).toBe(false)
  })
})

describe('isValidTyreSize', () => {
  it('accepts 205/55 R16', () => {
    expect(isValidTyreSize('205/55 R16')).toBe(true)
  })
  it('accepts 235/40 R18', () => {
    expect(isValidTyreSize('235/40 R18')).toBe(true)
  })
  it('rejects missing space before R', () => {
    expect(isValidTyreSize('205/55R16')).toBe(false)
  })
  it('rejects wrong separator', () => {
    expect(isValidTyreSize('205-55 R16')).toBe(false)
  })
  // IN-04: cases the old test suite missed
  it('rejects lowercase r', () => {
    expect(isValidTyreSize('205/55 r16')).toBe(false)
  })
  it('rejects 2-digit width', () => {
    expect(isValidTyreSize('05/55 R16')).toBe(false)
  })
  it('rejects single-digit rim', () => {
    expect(isValidTyreSize('205/55 R6')).toBe(false)
  })
  it('rejects 3-digit profile', () => {
    expect(isValidTyreSize('205/555 R16')).toBe(false)
  })
})

describe('getTreadStatus', () => {
  it('returns ok for 5mm', () => {
    expect(getTreadStatus(5)).toBe('ok')
  })
  it('returns ok for 3.1mm (just above warn threshold)', () => {
    expect(getTreadStatus(3.1)).toBe('ok')
  })
  it('returns warn for exactly 3mm', () => {
    expect(getTreadStatus(3)).toBe('warn')
  })
  it('returns warn for 2mm', () => {
    expect(getTreadStatus(2)).toBe('warn')
  })
  // IN-05: boundary cases
  it('returns warn for 2.9mm (near boundary)', () => {
    expect(getTreadStatus(2.9)).toBe('warn')
  })
  it('returns warn for 1.7mm (just inside warn zone)', () => {
    expect(getTreadStatus(1.7)).toBe('warn')
  })
  it('returns danger for exactly 1.6mm', () => {
    expect(getTreadStatus(1.6)).toBe('danger')
  })
  it('returns danger for 0mm', () => {
    expect(getTreadStatus(0)).toBe('danger')
  })
  it('returns danger for negative depth', () => {
    expect(getTreadStatus(-1)).toBe('danger')
  })
})
