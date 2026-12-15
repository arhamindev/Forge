export async function getDemoParts() {
  const response = await fetch('/src/data/parts.json')
  if (!response.ok) throw new Error('Could not load demo parts')
  return response.json()
}
