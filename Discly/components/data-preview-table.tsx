'use client'

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

interface DataPreviewTableProps {
  headers: string[]
  data: (string | number)[][]
  selectedColumns: Set<number>
  processedData?: (string | number)[][] | null
  maxRows?: number
}

export function DataPreviewTable({
  headers,
  data,
  selectedColumns,
  processedData,
  maxRows = 10,
}: DataPreviewTableProps) {
  const displayData = processedData || data
  const rowsToShow = displayData.slice(0, maxRows)
  const hasMoreRows = displayData.length > maxRows

  return (
    <div className="overflow-hidden rounded-2xl shadow-xl">
      <ScrollArea className="w-full">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {headers.map((header, index) => {
                const isSelected = selectedColumns.has(index)

                return (
                  <TableHead
                    key={index}
                    className={cn(
                      'whitespace-nowrap px-4 py-3 text-white font-semibold',
                      isSelected
                        ? 'bg-gradient-to-r from-teal-500 to-emerald-500'
                        : 'bg-gradient-to-r from-violet-600 to-violet-500'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span>{header}</span>
                      {isSelected && processedData && (
                        <Badge 
                          variant="secondary" 
                          className="bg-white/20 text-white text-[10px] px-1.5 py-0"
                        >
                          arredondado
                        </Badge>
                      )}
                    </div>
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rowsToShow.map((row, rowIndex) => (
              <TableRow 
                key={rowIndex} 
                className="bg-white hover:bg-gray-50"
              >
                {row.map((cell, cellIndex) => {
                  const isSelected = selectedColumns.has(cellIndex)
                  const isEmpty = cell === '' || cell === null || cell === undefined
                  const isZero = cell === 0 || cell === '0'
                  const isNumeric = !isEmpty && (typeof cell === 'number' || !isNaN(Number(cell)))
                  const originalValue = data[rowIndex]?.[cellIndex]
                  const hasChanged =
                    processedData &&
                    isNumeric &&
                    cell !== originalValue

                  // Se for vazio ou zero em coluna não selecionada, exibe vazio
                  const shouldShowEmpty = isEmpty || (isZero && !isSelected)

                  return (
                    <TableCell
                      key={cellIndex}
                      className={cn(
                        'whitespace-nowrap px-4 py-3',
                        hasChanged && 'font-semibold text-teal-600'
                      )}
                    >
                      {shouldShowEmpty 
                        ? '' 
                        : isNumeric 
                          ? Number(cell).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
                          : String(cell)}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      {hasMoreRows && (
        <div className="bg-gradient-to-r from-violet-100 to-teal-100 px-4 py-3 text-center text-sm text-muted-foreground">
          Mostrando as primeiras {maxRows} linhas de {displayData.length} linhas totais
        </div>
      )}
    </div>
  )
}
