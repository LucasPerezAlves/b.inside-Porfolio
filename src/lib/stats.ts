export interface ParsedStat {
  prefix: string
  value: number
  suffix: string
}

const STAT_PATTERN = /^([^\d]*)(\d+)(.*)$/

export function parseStatValue(raw: string): ParsedStat {
  const match = STAT_PATTERN.exec(raw.trim())
  if (!match) {
    return { prefix: '', value: 0, suffix: raw }
  }
  const [, prefix, digits, suffix] = match
  return { prefix, value: Number(digits), suffix }
}
