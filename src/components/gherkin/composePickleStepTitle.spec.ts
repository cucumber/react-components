import type { StepMatchArgumentsList } from '@cucumber/messages'
import { expect } from 'chai'

import { composePickleStepTitle } from './composePickleStepTitle.js'

function listOf(...groups: Array<{ start?: number; value?: string }>): StepMatchArgumentsList[] {
  return [{ stepMatchArguments: groups.map((group) => ({ group })) }]
}

// Builds the argument list from a real match, so that groups which did not
// participate in the match have no start or value, as in a real message
function matchOf(pattern: RegExp, text: string): StepMatchArgumentsList[] {
  const match = new RegExp(pattern, 'd').exec(text)
  if (!match?.indices) {
    throw new Error(`${pattern} does not match "${text}"`)
  }
  return listOf(
    ...match.slice(1).map((value, index) => ({
      start: match.indices?.[index + 1]?.[0],
      value,
    }))
  )
}

describe('composePickleStepTitle', () => {
  const joined = (fragments: ReadonlyArray<{ value: string }>) =>
    fragments.map((f) => f.value).join('')

  it('returns the text as-is when there is no argument matching', () => {
    expect(composePickleStepTitle('I search', undefined)).to.deep.eq([{ value: 'I search' }])
  })

  it('splits plain text and arguments', () => {
    const text = 'I search for "shoes" today'
    const pattern = /^I search for "([^"]+)" today$/
    const fragments = composePickleStepTitle(text, matchOf(pattern, text))
    expect(fragments).to.deep.eq([
      { value: 'I search for "' },
      { value: 'shoes', parameterTypeName: 'anonymous' },
      { value: '" today' },
    ])
  })

  it('does not duplicate text when groups before a matched one are unmatched', () => {
    const text = 'I search for "shoes"'
    const pattern = /^(?:in the "([^"]+)" (?:(featured) )?category, )?I search for "([^"]+)"$/
    const fragments = composePickleStepTitle(text, matchOf(pattern, text))
    expect(joined(fragments)).to.eq(text)
    expect(fragments).to.deep.eq([
      { value: 'I search for "' },
      { value: 'shoes', parameterTypeName: 'anonymous' },
      { value: '"' },
    ])
  })

  it('does not duplicate text when a trailing group is unmatched', () => {
    const text = 'I search for "shoes"'
    const pattern = /^I search for "([^"]+)"(?: in the "([^"]+)" category)?$/
    const fragments = composePickleStepTitle(text, matchOf(pattern, text))
    expect(joined(fragments)).to.eq(text)
    expect(fragments).to.deep.eq([
      { value: 'I search for "' },
      { value: 'shoes', parameterTypeName: 'anonymous' },
      { value: '"' },
    ])
  })

  it('does not duplicate text when all groups are unmatched', () => {
    const text = 'I search'
    const pattern = /^I search(?: for "([^"]+)")?(?: in the "([^"]+)" category)?$/
    const fragments = composePickleStepTitle(text, matchOf(pattern, text))
    expect(joined(fragments)).to.eq(text)
    expect(fragments).to.deep.eq([{ value: text }])
  })

  it('does not duplicate text when a group matches an empty string', () => {
    const text = 'I search for ""'
    const pattern = /^I search for "([^"]*)"$/
    const fragments = composePickleStepTitle(text, matchOf(pattern, text))
    expect(joined(fragments)).to.eq(text)
  })

  it('does not duplicate text when an empty match is followed by another match', () => {
    const text = 'I search for "" in the "shoes" category'
    const pattern = /^I search for "([^"]*)"(?: in the "([^"]+)" category)?$/
    const fragments = composePickleStepTitle(text, matchOf(pattern, text))
    expect(joined(fragments)).to.eq(text)
    expect(fragments.filter((f) => f.parameterTypeName).map((f) => f.value)).to.deep.eq(['shoes'])
  })
})
