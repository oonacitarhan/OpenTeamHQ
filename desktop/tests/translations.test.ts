import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import tr from '../src/ui/tr.json' with { type: 'json' }
import { byName, grantStates, kinds, levelNames, stages, states } from '../src/shared/model'
import { appActions } from '../src/shared/handoff'

// These labels are built from stored values, so a search for uiText('…') cannot find a missing one.
test('labels built from stored values have a Turkish translation', () => {
  const stored = [
    ...stages,
    ...grantStates,
    'cash',
    'grant',
    'in_kind_fmv',
    'unassisted',
    'direct_assist',
    'workflow_assisted',
  ]
  const labels = [
    ...stored.map(byName),
    ...Object.values(levelNames),
    ...Object.values(states),
    ...Object.values(kinds),
    ...appActions,
  ]
  assert.deepEqual(
    labels.filter((label) => !(label in tr)),
    [],
  )
})
