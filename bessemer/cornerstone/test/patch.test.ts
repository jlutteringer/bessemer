import { Patch } from '@bessemer/cornerstone/patch'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'

test('Patch Numbers', () => {
  {
    const value = Patches.resolve(5, [Patches.sum(1), Patches.sum(2), Patches.sum(3)], Expressions.createEvaluator(Expressions.defaultContext()))
    expect(value).toEqual(11)
  }

  {
    const value = Patches.resolve(
      5,
      [Patches.multiply(2), Patches.sum(2), Patches.multiply(2)],
      Expressions.createEvaluator(Expressions.defaultContext())
    )
    expect(value).toEqual(24)
  }

  {
    const value = Patches.resolve(5, [Patches.set(2), Patches.sum(2), Patches.set(5)], Expressions.createEvaluator(Expressions.defaultContext()))
    expect(value).toEqual(5)
  }
})

test('Patch Objects', () => {
  type Address = {
    addressLine1: string
    addressLine2: string | null
    postcode?: number
  }

  type Location = {
    name: string
    address: Address
  }

  type Person = {
    id: number
    name: string
    age: number
    pets: Array<string>
    primaryAddress: Address
    residences: Array<Location>
  }

  const originalPerson: Person = {
    id: 1234,
    name: 'Bob Bobson',
    age: 30,
    pets: ['Fishy Fish', 'Yogi', 'General Bismark'],
    primaryAddress: {
      addressLine1: '123 Fake Street.',
      addressLine2: 'Apt 6',
      postcode: 77586,
    },
    residences: [
      {
        name: 'Winter Estate',
        address: {
          addressLine1: 'Siberia',
          addressLine2: null,
          postcode: 34534,
        },
      },
      {
        name: 'Summer Palace',
        address: {
          addressLine1: '456 Palace Avenue',
          addressLine2: null,
        },
      },
    ],
  }

  {
    const updatedPerson = Patches.resolve(
      originalPerson,
      [
        Patches.patch({
          name: 'Bobby',
          age: Patches.multiply(2),
          pets: Patches.set(['Burly Bear']),
          primaryAddress: {
            addressLine2: 'New Apartment',
          },
        }),
      ],
      Expressions.createEvaluator(Expressions.defaultContext())
    )

    expect(originalPerson.name).toEqual('Bob Bobson')
    expect(updatedPerson.id).toEqual(originalPerson.id)
    expect(updatedPerson.primaryAddress.addressLine1).toEqual(originalPerson.primaryAddress.addressLine1)

    expect(updatedPerson.name).toEqual('Bobby')
    expect(updatedPerson.age).toEqual(60)
    expect(updatedPerson.primaryAddress.addressLine2).toEqual('New Apartment')
    expect(updatedPerson.pets).toEqual(['Burly Bear'])
  }

  {
    const updatedPerson = Patches.resolve(
      originalPerson,
      [
        Patches.patch({
          pets: Patches.concatenate(['Burly Bear']),
          primaryAddress: Patches.set({
            addressLine1: 'Another Street',
            addressLine2: 'Apt 7',
          }),
        }),
      ],
      Expressions.createEvaluator(Expressions.defaultContext())
    )

    expect(updatedPerson.pets).toEqual([...originalPerson.pets, 'Burly Bear'])
    expect(updatedPerson.primaryAddress).toEqual({
      addressLine1: 'Another Street',
      addressLine2: 'Apt 7',
    })
  }

  {
    const updatedPerson = Patches.resolve(
      originalPerson,
      [
        Patches.patch({
          residences: [
            {
              name: 'Winter Chalet',
            },
            {
              address: {
                addressLine1: 'Address Line 1 Changed!',
              },
            },
          ],
        }),
      ],
      Expressions.createEvaluator(Expressions.defaultContext())
    )

    expect(updatedPerson.residences.length).toEqual(2)
    expect(updatedPerson.residences[0]!.name).toEqual('Winter Chalet')
    expect(updatedPerson.residences[0]!.address.addressLine1).toEqual('Siberia')
    expect(updatedPerson.residences[1]!.name).toEqual('Summer Palace')
    expect(updatedPerson.residences[1]!.address.addressLine1).toEqual('Address Line 1 Changed!')
  }

  {
    const updatedPerson = Patches.resolve(
      originalPerson,
      [
        Patches.patch({
          residences: [
            {},
            {
              address: Patches.set({
                addressLine1: 'Liberia',
                addressLine2: null,
              }),
            },
          ],
        }),
      ],
      Expressions.createEvaluator(Expressions.defaultContext())
    )

    expect(updatedPerson.residences[1]!.address).toEqual({
      addressLine1: 'Liberia',
      addressLine2: null,
    })
  }
})

test('Patch at a path', () => {
  type Spell = { name: string; range: number | null; effects: Array<{ amount: Expression<number>; tags: Array<string> }> }
  const spell: Spell = {
    name: 'Bolt',
    range: 5,
    effects: [
      { amount: 1, tags: ['fire'] },
      { amount: 2, tags: [] },
      { amount: 3, tags: [] },
    ],
  }
  const resolve = (patch: Patch<Spell>) => Patches.resolve(spell, [patch], Expressions.createEvaluator(Expressions.defaultContext()))
  const amounts = (patch: Patch<Spell>) => resolve(patch).effects.map((it) => it.amount)

  expect(amounts(Patches.at('effects[1].amount', Patches.sum(5)))).toEqual([1, 7, 3])
  expect(amounts(Patches.at('effects[0].amount', Patches.set(RandomExpressions.dice(1, 10))))).toEqual([RandomExpressions.dice(1, 10), 2, 3])
  expect(resolve(Patches.at('effects[0].tags', Patches.concatenate(['cold']))).effects[0]!.tags).toEqual(['fire', 'cold'])
  expect(resolve(Patches.at('range', Patches.set(null))).range).toBeNull()
  expect(resolve(Patches.at('range', Patches.sum(1))).range).toEqual(6)
  expect(spell.effects[0]).toEqual({ amount: 1, tags: ['fire'] })
  expect(Object.isFrozen(spell.effects[0]!.tags)).toBe(false)

  // Each patch applies to the result of the one before
  const improve = Patches.all<Spell>([
    Patches.at('effects[0].amount', Patches.set(4)),
    Patches.at('effects', Patches.concatenate([{ amount: 5, tags: [] }])),
    Patches.at('effects[3].amount', Patches.sum(1)),
  ])
  expect(amounts(improve)).toEqual([4, 2, 3, 6])
  expect(Patches.isApplicable(spell, improve)).toBe(true)
  expect(Patches.isApplicable<Spell | null>(null, improve as Patch<Spell | null>)).toBe(false)

  expect(() => amounts(Patches.at('effects[3].amount', Patches.set(9)))).toThrow()
  // @ts-expect-error there is no such property
  expect(() => amounts(Patches.at('effects[0].amuont', Patches.set(9)))).toThrow()
  // @ts-expect-error an amount isn't text
  Patches.at<Spell, 'effects[0].amount'>('effects[0].amount', Patches.set('nine'))
})
