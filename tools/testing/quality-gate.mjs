import { readFileSync } from 'node:fs'

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'))
if (
  report.schema !== 2 ||
  !report.summary.complete ||
  report.summary.failed ||
  report.summary.issues ||
  report.issues.length
) {
  console.error(
    'Quality gate failed',
    report.issues,
    report.summary.failed,
    'failed records',
  )
  process.exitCode = 1
}
