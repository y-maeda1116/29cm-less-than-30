import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import type { Product, SizeBand } from '@/types/product'
import { SIZE_BANDS } from '@/types/product'
import { filterProducts, getSizeBand } from '@/lib/filters'

// 別途の検証で確かめた性質を、実装そのものに当てるプロパティベーステスト。
// サイズは 0.1 cm 刻みのデータなので、mm の整数で生成して cm に直す。

const toCm = (mm: number) => mm / 10

// モデル: mm の整数で判定する素朴な版
const modelBand = (mm: number): SizeBand => (mm <= 150 ? 'under15' : mm <= 250 ? 'under25' : 'limit')
const rank = (band: SizeBand) => SIZE_BANDS.indexOf(band)

// 境界（15.0 / 15.1 / 25.0 / 25.1 / 29.9）を多めに混ぜる
const mmArb = fc.oneof(
  { weight: 3, arbitrary: fc.constantFrom(0, 1, 149, 150, 151, 249, 250, 251, 298, 299, 300) },
  { weight: 2, arbitrary: fc.integer({ min: 0, max: 299 }) },
  { weight: 1, arbitrary: fc.integer({ min: 0, max: 1000 }) },
)

const productArb = (index: number) =>
  fc
    .record({
      mm: mmArb,
      category: fc.constantFrom('desk', 'kitchen', 'living'),
      name: fc.constantFrom('スツール', 'ラック', 'box', 'A'),
    })
    .map(
      ({ mm, category, name }) =>
        ({
          id: `p-${index}`,
          name,
          category,
          price: 1000,
          maxSize: toCm(mm),
          wasteType: 'burnable',
          description: '説明',
          imageUrl: 'https://example.com/x.jpg',
          dimensions: { width: 1, depth: 1, height: 1 },
          assemblyRequired: false,
          recommendedBagSize: '45L',
        }) as unknown as Product,
    )

const productsArb = fc
  .array(fc.constant(null), { maxLength: 30 })
  .chain((slots) => fc.tuple(...slots.map((_, i) => productArb(i))).map((ps) => ps as Product[]))

const emptyFilter = { query: '', category: 'all', sizeBand: 'all' } as const

describe('サイズ帯のプロパティ', () => {
  it('モデル（mm 整数での判定）と一致する', () => {
    fc.assert(
      fc.property(mmArb, (mm) => {
        expect(getSizeBand(toCm(mm))).toBe(modelBand(mm))
      }),
      { numRuns: 1000 },
    )
  })

  it('境界の具体例', () => {
    expect(getSizeBand(15)).toBe('under15')
    expect(getSizeBand(15.1)).toBe('under25')
    expect(getSizeBand(25)).toBe('under25')
    expect(getSizeBand(25.1)).toBe('limit')
    expect(getSizeBand(29.9)).toBe('limit')
  })

  it('単調: 大きい商品ほど帯は小さくならない', () => {
    fc.assert(
      fc.property(mmArb, mmArb, (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a]
        expect(rank(getSizeBand(toCm(lo)))).toBeLessThanOrEqual(rank(getSizeBand(toCm(hi))))
      }),
      { numRuns: 1000 },
    )
  })

  it('分割: 3 つの帯で絞り込むと件数の合計が全件になり、重複もない', () => {
    fc.assert(
      fc.property(productsArb, (products) => {
        const parts = SIZE_BANDS.map((sizeBand) =>
          filterProducts(products, { ...emptyFilter, sizeBand }),
        )
        expect(parts.reduce((n, p) => n + p.length, 0)).toBe(products.length)
        const ids = parts.flat().map((p) => p.id)
        expect(new Set(ids).size).toBe(products.length)
        parts.forEach((part, i) => {
          for (const p of part) expect(getSizeBand(p.maxSize)).toBe(SIZE_BANDS[i])
        })
      }),
      { numRuns: 300 },
    )
  })

  it('部分列: 絞り込みは順番を変えず、増やさない', () => {
    const filterArb = fc.record({
      query: fc.constantFrom('', 'ラック', ' BOX ', '説明', 'zzz'),
      category: fc.constantFrom('all', 'desk', 'kitchen', 'living'),
      sizeBand: fc.constantFrom('all', ...SIZE_BANDS),
    })
    fc.assert(
      fc.property(productsArb, filterArb, (products, filter) => {
        const result = filterProducts(products, filter as never)
        let i = 0
        for (const p of result) {
          while (i < products.length && products[i] !== p) i++
          expect(i).toBeLessThan(products.length)
          i++
        }
      }),
      { numRuns: 300 },
    )
  })
})
