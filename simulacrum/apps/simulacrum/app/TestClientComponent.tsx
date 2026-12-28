'use client'

import { ContentElement } from '@bessemer/framework-next/codex/component/ContentElement'

export const TestClientComponent = () => {
  return (
    <div>
      <ContentElement
        contentKey="test-content-client"
        sector="test"
      />
    </div>
  )
}
