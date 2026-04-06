'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sparkles } from 'lucide-react'
import { isNumericValue } from '@/lib/price-utils'
import { cn } from '@/lib/utils'

interface PriceAdjustmentControlsProps {
  headers: string[]
  data: (string | number)[][]
  selectedColumns: Set<number>
  onColumnSelect: (columnIndex: number) => void
  selectedColumnsCount: number
  onApplyRounding: () => void
  onApplyPercentage: (percentage: number) => void
  onReset: () => void
  hasProcessedData: boolean
}

export function PriceAdjustmentControls({
  headers,
  data,
  selectedColumns,
  onColumnSelect,
  selectedColumnsCount,
  onApplyRounding,
  onApplyPercentage,
  onReset,
  hasProcessedData,
}: PriceAdjustmentControlsProps) {
  const [percentageValue, setPercentageValue] = useState('0')

  const handleApplyPercentage = () => {
    const value = parseFloat(percentageValue)
    if (!isNaN(value) && value !== 0) {
      onApplyPercentage(value)
    }
  }

  const quickPercentages = [
    { label: '+10%', value: 10 },
    { label: '+5%', value: 5 },
    { label: '0%', value: 0 },
    { label: '-5%', value: -5 },
    { label: '-10%', value: -10 },
  ]

  const isDisabled = selectedColumnsCount === 0

  return (
    <div className="space-y-6">
      {/* Column Selection */}
      <div>
        <p className="mb-3 font-semibold text-foreground">
          Selecione as colunas para aplicar arredondamento
        </p>
        <div className="flex flex-wrap gap-3">
          {headers.map((header, index) => {
            const hasNumericData = data.some((row) => isNumericValue(row[index]))
            const isSelected = selectedColumns.has(index)

            return (
              <button
                key={index}
                onClick={() => hasNumericData && onColumnSelect(index)}
                disabled={!hasNumericData}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-all',
                  hasNumericData
                    ? isSelected
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-muted/50 text-foreground hover:border-primary/50'
                    : 'cursor-not-allowed border-border bg-muted/30 text-muted-foreground'
                )}
              >
                <span
                  className={cn(
                    'flex h-4 w-4 items-center justify-center rounded-full border-2',
                    isSelected
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground/50'
                  )}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                {header}
              </button>
            )
          })}
        </div>
      </div>

      {/* Price Adjustment */}
      <div>
        <p className="mb-2 font-semibold text-foreground">
          Ajuste de Preço (Opcional)
        </p>
        <div className="flex items-center gap-2">
          <div className="relative max-w-xs">
            <Input
              type="number"
              placeholder="0"
              value={percentageValue}
              onChange={(e) => setPercentageValue(e.target.value)}
              className="pr-8 border-primary/30 bg-card text-foreground"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-primary font-medium">
              %
            </span>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          <span className="text-foreground">Positivo:</span> aumenta o preço |{' '}
          <span className="text-foreground">Negativo:</span> aplica desconto
        </p>
        
        {/* Quick Percentage Buttons */}
        <div className="mt-3 flex flex-wrap gap-2">
          {quickPercentages.map((item) => (
            <Button
              key={item.value}
              variant="outline"
              size="sm"
              onClick={() => {
                setPercentageValue(item.value.toString())
                if (item.value !== 0 && !isDisabled) {
                  onApplyPercentage(item.value)
                }
              }}
              disabled={isDisabled && item.value !== 0}
              className={cn(
                'text-xs btn-animate',
                item.value > 0
                  ? 'border-primary/30 text-primary hover:bg-primary/10'
                  : item.value < 0
                    ? 'border-destructive/30 text-destructive hover:bg-destructive/10'
                    : 'border-border text-muted-foreground'
              )}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Apply Button */}
      <Button
        onClick={onApplyRounding}
        disabled={isDisabled}
        className="btn-animate w-full bg-gradient-to-r from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600 font-semibold py-6"
        size="lg"
      >
        <Sparkles className="mr-2 h-5 w-5" />
        Aplicar Arredondamento
      </Button>

      {/* Reset Button */}
      {hasProcessedData && (
        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          className="btn-animate w-full text-muted-foreground hover:text-foreground"
        >
          Resetar alterações
        </Button>
      )}
    </div>
  )
}
