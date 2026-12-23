'use client'

import { createContext, useContext, useMemo } from 'react'
import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { EvaluateExpression, ExpressionContext, Expressions } from '@bessemer/cornerstone/expression'
import { Objects } from '@bessemer/cornerstone'

export type CharacterSheetContextValue = {
  character: CharacterSheet
  expressionContext: ExpressionContext
}

export const CharacterSheetContext = createContext<CharacterSheetContextValue | null>(null)

export const useCharacterEvaluator = (): EvaluateExpression | null => {
  const context = useContext(CharacterSheetContext)
  return useMemo(() => (Objects.isNil(context) ? null : Expressions.evaluator(context.expressionContext)), [context])
}
