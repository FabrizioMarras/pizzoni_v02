export function normalizeKey(value: string) {
  return value.trim().toLocaleLowerCase('it-IT').replace(/\s+/g, ' ')
}

// When the place picked on Google is a plain address, Google returns the street
// as its name ("Via Roma 12"). That is not a pizzeria name, so leave it empty
// and let the user type it.
export function suggestPizzeriaName(name: string, address: string) {
  const normalizedName = normalizeKey(name)
  const normalizedAddress = normalizeKey(address)
  const isAddress =
    normalizedName !== '' && (normalizedAddress === normalizedName || normalizedAddress.startsWith(`${normalizedName},`))
  return isAddress ? '' : name.trim()
}
