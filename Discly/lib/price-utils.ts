/**
 * Regras de arredondamento de preços
 *
 * Para números menores que 1.000:
 * - Arredondar para o valor mais próximo terminado em 2, 4, 7 ou 9
 * - Adicionar .90 ao final
 *
 * Para números maiores ou iguais a 1.000:
 * - Arredondar para o valor mais próximo terminado em 9
 */

const VALID_ENDINGS_BELOW_1000 = [2, 4, 7, 9]

export function roundPrice(value: number): number {
  if (typeof value !== 'number' || isNaN(value)) {
    return value
  }

  const originalValue = value

  if (value < 1000) {
    // Para valores menores que 1.000
    // Encontrar o número inteiro mais próximo terminado em 2, 4, 7 ou 9
    const baseValue = Math.floor(value)
    const lastDigit = baseValue % 10
    const baseWithoutLastDigit = baseValue - lastDigit

    // Encontrar o dígito válido mais próximo
    let closestEnding = VALID_ENDINGS_BELOW_1000[0]
    let minDiff = Math.abs(value - (baseWithoutLastDigit + closestEnding))

    for (const ending of VALID_ENDINGS_BELOW_1000) {
      // Verificar o dígito na mesma dezena
      const candidate1 = baseWithoutLastDigit + ending
      const diff1 = Math.abs(value - candidate1)

      // Verificar o dígito na dezena anterior (se aplicável)
      const candidate2 = baseWithoutLastDigit - 10 + ending
      const diff2 = candidate2 >= 0 ? Math.abs(value - candidate2) : Infinity

      // Verificar o dígito na próxima dezena
      const candidate3 = baseWithoutLastDigit + 10 + ending
      const diff3 = Math.abs(value - candidate3)

      if (diff1 < minDiff) {
        minDiff = diff1
        closestEnding = candidate1
      }
      if (diff2 < minDiff) {
        minDiff = diff2
        closestEnding = candidate2
      }
      if (diff3 < minDiff) {
        minDiff = diff3
        closestEnding = candidate3
      }
    }

    // Adicionar .90
    return closestEnding + 0.9
  } else {
    // Para valores maiores ou iguais a 1.000
    // Arredondar para o valor mais próximo terminado em 9
    const baseValue = Math.floor(value)
    const lastDigit = baseValue % 10
    const baseWithoutLastDigit = baseValue - lastDigit

    // Candidatos: dígito 9 na mesma dezena, na anterior e na próxima
    const candidate1 = baseWithoutLastDigit + 9
    const candidate2 = baseWithoutLastDigit - 10 + 9
    const candidate3 = baseWithoutLastDigit + 10 + 9

    const candidates = [candidate1]
    if (candidate2 >= 1000) candidates.push(candidate2)
    candidates.push(candidate3)

    // Encontrar o mais próximo
    let closest = candidates[0]
    let minDiff = Math.abs(value - closest)

    for (const candidate of candidates) {
      const diff = Math.abs(value - candidate)
      if (diff < minDiff) {
        minDiff = diff
        closest = candidate
      }
    }

    return closest
  }
}

export function applyPercentageChange(
  value: number,
  percentage: number
): number {
  if (typeof value !== 'number' || isNaN(value)) {
    return value
  }
  return value * (1 + percentage / 100)
}

export function formatCurrency(value: number): string {
  if (typeof value !== 'number' || isNaN(value)) {
    return String(value)
  }
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function isNumericValue(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value)
}
