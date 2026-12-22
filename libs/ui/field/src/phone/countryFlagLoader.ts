// Each module contains its own data URL. Looking up a loader starts no requests.
const flags = import.meta.glob<string>(
  [
    '/node_modules/country-flag-icons/3x2/??.svg',
    // Exclude non-phone regions. The build compares the result with getCountries().
    '!/node_modules/country-flag-icons/3x2/{AQ,BV,EU,GS,HM,IC,PN,TF,UM,XA,XC,XO}.svg',
  ],
  { import: 'default', query: '?inline' },
)

export function countryFlagLoader(
  iso?: string,
): (() => Promise<string>) | undefined {
  if (!iso || !/^[a-z]{2}$/i.test(iso)) return undefined
  return flags[
    '/node_modules/country-flag-icons/3x2/' + iso.toUpperCase() + '.svg'
  ]
}
