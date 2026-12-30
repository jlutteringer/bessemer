import { notFound } from 'next/navigation'
import { Objects } from '@bessemer/cornerstone'
import { RulesetReference } from '@simulacrum/common/engine/ruleset'
import { getApiContext } from '@simulacrum/application/api'
import { RulebookReader } from '@simulacrum/ui/rulebook/Rulebook'
import { RulesetApi } from '@simulacrum/common'

type RulebookRulesetPageProps = {
  params: Promise<{ rulesetId: string }>
  searchParams: Promise<{ extensions?: string | Array<string> }>
}

// Includes every extension unless the extensions parameter lists the ones to show
const RulebookRulesetPage = async ({ params, searchParams }: RulebookRulesetPageProps) => {
  const { rulesetId } = await params
  const { extensions } = await searchParams
  const context = await getApiContext()
  const summary = (await RulesetApi.listRulesets(context)).find((it) => it.id === rulesetId)
  if (Objects.isNil(summary)) {
    notFound()
  }

  const available = summary.extensions.map((it) => it.id)
  const requested = [extensions ?? available].flat().flatMap((it) => it.split(','))
  const selected = available.filter((it) => requested.includes(it))
  const ruleset = await RulesetApi.fetchRuleset(rulesetId as RulesetReference, context, selected)
  if (Objects.isNil(ruleset)) {
    notFound()
  }

  return (
    <RulebookReader
      ruleset={ruleset}
      extensions={summary.extensions}
      selectedExtensions={selected}
    />
  )
}

export default RulebookRulesetPage
