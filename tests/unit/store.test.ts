import { describe, it, expect, beforeEach } from 'vitest'
import { useConvertStore } from '@/store/convert-store'
import { MOCK_EXPENSE_EXTRACTION } from '../fixtures/mock-claude-response'

describe('ConvertStore', () => {
  beforeEach(() => {
    useConvertStore.getState().reset()
  })

  it('starts in upload step with null files', () => {
    const state = useConvertStore.getState()
    expect(state.step).toBe('upload')
    expect(state.sourceFile).toBeNull()
    expect(state.exampleFile).toBeNull()
    expect(state.result).toBeNull()
  })

  it('sets source file', () => {
    const file = new File(['test'], 'source.csv')
    useConvertStore.getState().setSourceFile(file)

    expect(useConvertStore.getState().sourceFile).toBe(file)
    expect(useConvertStore.getState().error).toBeNull()
  })

  it('sets example file', () => {
    const file = new File(['test'], 'example.csv')
    useConvertStore.getState().setExampleFile(file)

    expect(useConvertStore.getState().exampleFile).toBe(file)
  })

  it('transitions to processing step', () => {
    useConvertStore.getState().startProcessing('job-123')

    const state = useConvertStore.getState()
    expect(state.step).toBe('processing')
    expect(state.jobId).toBe('job-123')
  })

  it('sets result and transitions to confirm', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)

    const state = useConvertStore.getState()
    expect(state.step).toBe('confirm')
    expect(state.result).toBe(MOCK_EXPENSE_EXTRACTION)
    expect(state.editedCells).toEqual({})
  })

  it('edits a cell', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)
    useConvertStore.getState().editCell(0, 'Category', 'Business Meals')

    expect(useConvertStore.getState().editedCells).toEqual({
      '0:Category': 'Business Meals',
    })
  })

  it('edits multiple cells', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)
    useConvertStore.getState().editCell(0, 'Category', 'Business Meals')
    useConvertStore.getState().editCell(2, 'Category', 'Marketing')

    expect(useConvertStore.getState().editedCells).toEqual({
      '0:Category': 'Business Meals',
      '2:Category': 'Marketing',
    })
  })

  it('undoes a cell edit', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)
    useConvertStore.getState().editCell(0, 'Category', 'Business Meals')
    useConvertStore.getState().editCell(1, 'Category', 'Transport')

    useConvertStore.getState().undoEdit(0, 'Category')

    expect(useConvertStore.getState().editedCells).toEqual({
      '1:Category': 'Transport',
    })
  })

  it('getEffectiveValue returns edited value when edited', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)
    useConvertStore.getState().editCell(0, 'Category', 'Business Meals')

    expect(useConvertStore.getState().getEffectiveValue(0, 'Category')).toBe('Business Meals')
  })

  it('getEffectiveValue returns AI value when not edited', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)

    expect(useConvertStore.getState().getEffectiveValue(0, 'Date')).toBe('2024-03-14')
  })

  it('getEffectiveValue returns empty string for missing cells', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)

    expect(useConvertStore.getState().getEffectiveValue(99, 'NonExistent')).toBe('')
  })

  it('reset clears all state', () => {
    useConvertStore.getState().setSourceFile(new File(['test'], 'source.csv'))
    useConvertStore.getState().setExampleFile(new File(['test'], 'example.csv'))
    useConvertStore.getState().startProcessing('job-123')
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)
    useConvertStore.getState().editCell(0, 'Category', 'Test')

    useConvertStore.getState().reset()

    const state = useConvertStore.getState()
    expect(state.step).toBe('upload')
    expect(state.sourceFile).toBeNull()
    expect(state.exampleFile).toBeNull()
    expect(state.result).toBeNull()
    expect(state.editedCells).toEqual({})
    expect(state.jobId).toBeNull()
  })

  it('setError in processing step returns to upload', () => {
    useConvertStore.getState().startProcessing('job-123')
    useConvertStore.getState().setError('Something went wrong')

    const state = useConvertStore.getState()
    expect(state.step).toBe('upload')
    expect(state.error).toBe('Something went wrong')
  })

  it('setError in confirm step stays in confirm', () => {
    useConvertStore.getState().setResult(MOCK_EXPENSE_EXTRACTION)
    useConvertStore.getState().setError('Minor issue')

    expect(useConvertStore.getState().step).toBe('confirm')
  })
})
